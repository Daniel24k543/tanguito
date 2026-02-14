import { database } from '../config/firebase';
import { ref, get, set, update, onValue, off } from 'firebase/database';

export interface StreakConfig {
  id: string;
  day: number;
  minCoins: number;
  maxCoins: number;
  badge: string;
  description: string;
  action: 'match' | 'message' | 'interact'; // qué cuenta como racha
}

export interface UserStreak {
  userId: string;
  currentStreak: number;
  lastActionDate: string;
  totalCoinsEarned: number;
  badges: string[];
  history: {
    date: string;
    streak: number;
    coinsEarned: number;
  }[];
}

// Configuración por defecto de premios
const DEFAULT_STREAK_CONFIG: StreakConfig[] = [
  {
    id: '1',
    day: 1,
    minCoins: 10,
    maxCoins: 10,
    badge: '🔥',
    description: 'Primer día',
    action: 'match'
  },
  {
    id: '3',
    day: 3,
    minCoins: 50,
    maxCoins: 50,
    badge: '🔥🔥',
    description: 'Racha de 3 días',
    action: 'match'
  },
  {
    id: '7',
    day: 7,
    minCoins: 200,
    maxCoins: 200,
    badge: '🔥🔥🔥',
    description: 'Una semana 🎉',
    action: 'match'
  },
  {
    id: '14',
    day: 14,
    minCoins: 500,
    maxCoins: 500,
    badge: '⚡🔥⚡',
    description: 'Dos semanas 🚀',
    action: 'match'
  },
  {
    id: '30',
    day: 30,
    minCoins: 2000,
    maxCoins: 2000,
    badge: '👑',
    description: 'Un mes legendario 👑',
    action: 'match'
  }
];

// Obtener/crear configuración de streaks
export async function getStreakConfiguration(): Promise<StreakConfig[]> {
  try {
    const config = await get(ref(database, 'admin/streakConfig'));
    if (config.exists()) {
      return config.val();
    }
    // Si no existe, crear con defaults
    await set(ref(database, 'admin/streakConfig'), DEFAULT_STREAK_CONFIG);
    return DEFAULT_STREAK_CONFIG;
  } catch (error) {
    console.error('❌ Error getting streak config:', error);
    return DEFAULT_STREAK_CONFIG;
  }
}

// Admin: Actualizar configuración de premios
export async function updateStreakConfiguration(config: StreakConfig[]): Promise<void> {
  try {
    await set(ref(database, 'admin/streakConfig'), config);
  } catch (error) {
    console.error('❌ Error updating streak config:', error);
    throw error;
  }
}

// Admin: Agregar nuevo nivel de racha
export async function addStreakLevel(level: StreakConfig): Promise<void> {
  try {
    const config = await getStreakConfiguration();
    config.push(level);
    await set(ref(database, 'admin/streakConfig'), config);
  } catch (error) {
    console.error('❌ Error adding streak level:', error);
    throw error;
  }
}

// Admin: Editar un nivel específico
export async function editStreakLevel(dayId: string, updated: StreakConfig): Promise<void> {
  try {
    await update(ref(database, `admin/streakConfig/${dayId}`), updated);
  } catch (error) {
    console.error('❌ Error editing streak level:', error);
    throw error;
  }
}

// Obtener racha del usuario
export async function getUserStreak(userId: string): Promise<UserStreak | null> {
  try {
    const streak = await get(ref(database, `streaks/${userId}`));
    if (streak.exists()) {
      return streak.val();
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting user streak:', error);
    return null;
  }
}

// Registrar acción (match, mensaje, etc.)
export async function recordStreakAction(
  userId: string,
  action: 'match' | 'message' | 'interact'
): Promise<{ coinsEarned: number; newStreak: number; badge?: string }> {
  try {
    const today = new Date().toISOString().split('T')[0];
    const config = await getStreakConfiguration();
    
    let userStreak = await getUserStreak(userId);
    
    if (!userStreak) {
      // Primer streak
      userStreak = {
        userId,
        currentStreak: 1,
        lastActionDate: today,
        totalCoinsEarned: 0,
        badges: [],
        history: []
      };
    } else {
      // Verificar si es hoy o si pasó el día
      const lastDate = userStreak.lastActionDate;
      const dayDiff = Math.floor(
        (new Date(today).getTime() - new Date(lastDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (dayDiff === 0) {
        // Mismo día, no aumentar streak
        return { coinsEarned: 0, newStreak: userStreak.currentStreak };
      } else if (dayDiff === 1) {
        // Continuó la racha
        userStreak.currentStreak++;
        userStreak.lastActionDate = today;
      } else {
        // Racha se rompió
        userStreak.currentStreak = 1;
        userStreak.lastActionDate = today;
      }
    }
    
    // Buscar recompensa para el día actual
    const dayConfig = config.find(c => c.day === userStreak.currentStreak);
    const coinsEarned = dayConfig 
      ? Math.floor(Math.random() * (dayConfig.maxCoins - dayConfig.minCoins + 1)) + dayConfig.minCoins
      : 0;
    
    userStreak.totalCoinsEarned += coinsEarned;
    
    // Agregar a historial
    userStreak.history = userStreak.history || [];
    userStreak.history.push({
      date: today,
      streak: userStreak.currentStreak,
      coinsEarned
    });
    
    // Bloquear historial a últimas 30 acciones
    if (userStreak.history.length > 30) {
      userStreak.history = userStreak.history.slice(-30);
    }
    
    // Actualizar badge
    if (dayConfig && !userStreak.badges.includes(dayConfig.badge)) {
      userStreak.badges.push(dayConfig.badge);
    }
    
    await set(ref(database, `streaks/${userId}`), userStreak);
    
    return {
      coinsEarned,
      newStreak: userStreak.currentStreak,
      badge: dayConfig?.badge
    };
  } catch (error) {
    console.error('❌ Error recording streak action:', error);
    throw error;
  }
}

// Resetear racha (admin)
export async function resetUserStreak(userId: string): Promise<void> {
  try {
    await set(ref(database, `streaks/${userId}`), {
      userId,
      currentStreak: 0,
      lastActionDate: '',
      totalCoinsEarned: 0,
      badges: [],
      history: []
    });
  } catch (error) {
    console.error('❌ Error resetting streak:', error);
    throw error;
  }
}

// Obtener todas las rachas (para admin)
export async function getAllStreaks(): Promise<Record<string, UserStreak>> {
  try {
    const streaks = await get(ref(database, 'streaks'));
    if (streaks.exists()) {
      return streaks.val();
    }
    return {};
  } catch (error) {
    console.error('❌ Error getting all streaks:', error);
    return {};
  }
}

// Listener en tiempo real para racha del usuario
export function subscribeToUserStreak(
  userId: string,
  callback: (streak: UserStreak | null) => void
): () => void {
  const streakRef = ref(database, `streaks/${userId}`);
  onValue(streakRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    } else {
      callback(null);
    }
  });
  
  return () => off(streakRef);
}
