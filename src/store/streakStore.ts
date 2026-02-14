import { create } from 'zustand';
import { UserStreak } from '../services/streakService';

interface StreakStore {
  userStreak: UserStreak | null;
  streakConfig: any[];
  
  setUserStreak: (streak: UserStreak | null) => void;
  setStreakConfig: (config: any[]) => void;
  
  // Helpers
  getCurrentStreak: () => number;
  getTotalCoinsEarned: () => number;
  getBadges: () => string[];
  getLastActionDate: () => string;
}

export const useStreakStore = create<StreakStore>((set, get) => ({
  userStreak: null,
  streakConfig: [],
  
  setUserStreak: (streak) => set({ userStreak: streak }),
  setStreakConfig: (config) => set({ streakConfig: config }),
  
  getCurrentStreak: () => get().userStreak?.currentStreak || 0,
  getTotalCoinsEarned: () => get().userStreak?.totalCoinsEarned || 0,
  getBadges: () => get().userStreak?.badges || [],
  getLastActionDate: () => get().userStreak?.lastActionDate || ''
}));
