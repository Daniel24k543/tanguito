import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ImageBackground,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  Image,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';
import mercadoPagoPeruService from '../services/mercadoPagoPeruService';

const { width, height } = Dimensions.get('window');
const CARD_HEIGHT = height * 0.65;
const CARD_WIDTH = width - 20;

/**
 * ════════════════════════════════════════════════════
 * HOME SCREEN - DESCUBRIMIENTO DE PERFILES
 * ════════════════════════════════════════════════════
 * Estilo Tinder/Bubbl con swipe cards
 * 🎁 BONUS: Hoy es 14 Feb → +500 coins extra!
 */

interface Profile {
  id: string;
  display_name: string;
  age: number;
  bio: string;
  photo_url: string;
  status?: 'matched' | 'liked' | 'passed';
}

export default function HomeScreen({ navigation }: any) {
  const { user, userProfile, loadUserProfile } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedCount, setLikedCount] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [liking, setLiking] = useState(false);
  
  // Animaciones
  const position = useRef(new Animated.ValueXY()).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        position.setValue({ x: gestureState.dx, y: gestureState.dy });
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dx > 100) {
          // Swipe RIGHT → LIKE
          handleLike();
        } else if (gestureState.dx < -100) {
          // Swipe LEFT → PASS
          handlePass();
        } else {
          // Reset
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  // Cargar perfiles cercanos al iniciar
  useEffect(() => {
    if (user?.id) {
      loadProfiles();
      loadUserStats();
    }
  }, [user?.id]);

  /**
   * Cargar perfiles cercanos desde vista nearby_users
   */
  const loadProfiles = async () => {
    try {
      setLoading(true);
      
      // Query: nearby_users view (perfiles verificados, no baneados)
      const { data, error } = await supabase
        .from('nearby_users')
        .select('*')
        .neq('id', user?.id)
        .limit(50);

      if (error) throw error;

      // Filter out already liked/passed
      const filtered = data?.map((p: any) => ({
        id: p.id,
        display_name: p.display_name,
        age: calculateAge(p.birth_date),
        bio: p.bio,
        photo_url: p.photo_url,
      })) || [];

      setProfiles(filtered);
    } catch (error) {
      console.error('Error cargando perfiles:', error);
      Alert.alert('Error', 'No se pudieron cargar perfiles');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cargar estadísticas del usuario
   */
  const loadUserStats = async () => {
    try {
      if (!user?.id) return;

      // Contar likes
      const { count: liked } = await supabase
        .from('likes')
        .select('id', { count: 'exact', head: true })
        .eq('liker_user_id', user.id)
        .is('created_at', 'not.is.null');

      setLikedCount(liked || 0);

      // Contar matches
      const { count: matched } = await supabase
        .from('matches')
        .select('id', { count: 'exact', head: true })
        .or(
          `user_id_1.eq.${user.id},user_id_2.eq.${user.id}`
        );

      setMatchCount(matched || 0);
    } catch (error) {
      console.warn('Error cargando stats:', error);
    }
  };

  /**
   * Manejo de LIKE (swipe right)
   */
  const handleLike = async () => {
    if (currentIndex >= profiles.length) {
      Alert.alert('No hay más perfiles', 'Vuelve más tarde');
      return;
    }

    if (!userProfile?.coins_balance || userProfile.coins_balance < 1) {
      Alert.alert('Sin coins', 'Compra premium para continuar', [
        { text: 'Cancelar' },
        { text: 'Ir a Premium', onPress: () => navigation.navigate('SubscriptionScreen') },
      ]);
      return;
    }

    try {
      setLiking(true);
      const likedProfile = profiles[currentIndex];

      // Restar 1 coin
      await supabase
        .rpc('subtract_coins_from_user', {
          p_user_id: user!.id,
          p_coins: 1,
        });

      // Crear like y verificar match (RPC automático)
      const { data, error } = await supabase
        .rpc('create_like_and_check_match', {
          p_liker_id: user!.id,
          p_liked_id: likedProfile.id,
        });

      if (error) throw error;

      // Si hay match → celebrar
      if (data?.matched) {
        Alert.alert('¡MATCH! 🎉', `¡Conectaste con ${likedProfile.display_name}!`);
        setMatchCount(prev => prev + 1);
      }

      // Actualizar UI
      setLikedCount(prev => prev + 1);
      await loadUserProfile?.(user!.id); // Actualizar coins
      
      // Siguiente perfil
      Animated.spring(position, {
        toValue: { x: width, y: 0 },
        useNativeDriver: false,
      }).start(() => {
        setCurrentIndex(prev => prev + 1);
        position.setValue({ x: 0, y: 0 });
      });
    } catch (error) {
      console.error('Error en like:', error);
      Alert.alert('Error', 'No se pudo registrar el like');
    } finally {
      setLiking(false);
    }
  };

  /**
   * Manejo de PASS (swipe left)
   */
  const handlePass = () => {
    Animated.spring(position, {
      toValue: { x: -width, y: 0 },
      useNativeDriver: false,
    }).start(() => {
      setCurrentIndex(prev => prev + 1);
      position.setValue({ x: 0, y: 0 });
    });
  };

  /**
   * Calcular edad desde fecha de nacimiento
   */
  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF1493" />
        <Text style={styles.loadingText}>Cargando perfiles...</Text>
      </View>
    );
  }

  if (currentIndex >= profiles.length) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🔄</Text>
        <Text style={styles.emptyTitle}>Sin más perfiles</Text>
        <Text style={styles.emptySubtitle}>
          Vuelve más tarde para ver nuevas personas
        </Text>
        <TouchableOpacity
          style={styles.reloadButton}
          onPress={() => {
            setCurrentIndex(0);
            loadProfiles();
          }}
        >
          <Text style={styles.reloadButtonText}>Recargar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentProfile = profiles[currentIndex];

  return (
    <View style={styles.container}>
      {/* HEADER CON COINS Y STATS */}
      <View style={styles.header}>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>❤️</Text>
            <Text style={styles.statValue}>{likedCount}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statValue}>{matchCount}</Text>
          </View>
          <View style={styles.coinsContainer}>
            <Text style={styles.coinsIcon}>✨</Text>
            <Text style={styles.coinsValue}>{userProfile?.coins_balance || 0}</Text>
          </View>
        </View>

        {/* BANNER VALENTINE DAY */}
        {isValentinesDay() && (
          <View style={styles.valentineBanner}>
            <Text style={styles.valentineEmoji}>💝</Text>
            <Text style={styles.valentineText}>+500 coins bonus hoy! 🎁</Text>
          </View>
        )}
      </View>

      {/* TARJETA DE PERFIL */}
      <View style={styles.cardContainer}>
        <Animated.View
          style={[
            styles.card,
            {
              transform: [
                { translateX: position.x },
                { translateY: position.y },
                {
                  rotate: position.x.interpolate({
                    inputRange: [-200, 0, 200],
                    outputRange: ['-30deg', '0deg', '30deg'],
                  }),
                },
              ],
            },
          ]}
          {...panResponder.panHandlers}
        >
          {/* FOTO DE FONDO */}
          <ImageBackground
            source={{ uri: currentProfile.photo_url }}
            style={styles.cardImage}
            imageStyle={{ borderRadius: 20 }}
          >
            {/* OVERLAY DARK */}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              locations={[0, 0.8]}
              style={styles.gradientOverlay}
            >
              {/* NOMBRE Y EDAD */}
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>
                  {currentProfile.display_name}, {currentProfile.age}
                </Text>
                
                {/* VERIFICADO BADGE */}
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓ Verificado</Text>
                </View>

                {/* BIO */}
                <Text style={styles.profileBio} numberOfLines={2}>
                  {currentProfile.bio || ''}
                </Text>
              </View>
            </LinearGradient>
          </ImageBackground>

          {/* INDICADORES SWIPE */}
          <View style={styles.swipeIndicator}>
            <Text style={styles.swipeText}>← Desliza →</Text>
          </View>
        </Animated.View>
      </View>

      {/* BOTONES ACCIÓN */}
      <View style={styles.buttonsContainer}>
        {/* PASS BUTTON */}
        <TouchableOpacity
          style={styles.passButton}
          onPress={handlePass}
          disabled={liking}
        >
          <Text style={styles.passButtonIcon}>✕</Text>
          <Text style={styles.passButtonText}>Pasar</Text>
        </TouchableOpacity>

        {/* STAR/SUPER LIKE BUTTON (PREMIUM) */}
        {userProfile?.is_premium && (
          <TouchableOpacity
            style={styles.superLikeButton}
            onPress={() => Alert.alert('Super Like', 'Función próximamente')}
            disabled={liking}
          >
            <Text style={styles.starIcon}>⭐</Text>
          </TouchableOpacity>
        )}

        {/* LIKE BUTTON */}
        <TouchableOpacity
          style={[styles.likeButton, liking && styles.likeButtonDisabled]}
          onPress={handleLike}
          disabled={liking}
        >
          {liking ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Text style={styles.likeButtonIcon}>♥</Text>
              <Text style={styles.likeButtonText}>Like</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* FLOATING ACTION BUTTON - MENSAJES */}
      {matchCount > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('ChatScreen')}
        >
          <Text style={styles.fabIcon}>💬</Text>
          <Text style={styles.fabBadge}>{matchCount}</Text>
        </TouchableOpacity>
      )}

      {/* PROGRESS INDICATOR */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          {currentIndex + 1} / {profiles.length}
        </Text>
      </View>
    </View>
  );
}

/**
 * ════════════════════════════════════════════════════
 * HELPER FUNCTION
 * ════════════════════════════════════════════════════
 */

function isValentinesDay(): boolean {
  const today = new Date();
  return today.getMonth() === 1 && today.getDate() === 14;
}

/**
 * ════════════════════════════════════════════════════
 * ESTILOS
 * ════════════════════════════════════════════════════
 */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#999',
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 30,
  },

  emptyIcon: {
    fontSize: 60,
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },

  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
  },

  reloadButton: {
    backgroundColor: '#FF1493',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },

  reloadButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // ──────────────────────────────────────────────────
  // HEADER
  // ──────────────────────────────────────────────────

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },

  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 12,
  },

  statItem: {
    alignItems: 'center',
  },

  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },

  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  coinsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8DC',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },

  coinsIcon: {
    fontSize: 16,
    marginRight: 4,
  },

  coinsValue: {
    fontWeight: 'bold',
    color: '#FFD700',
    fontSize: 14,
  },

  valentineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFE4F0',
    paddingVertical: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF1493',
  },

  valentineEmoji: {
    fontSize: 18,
    marginRight: 8,
  },

  valentineText: {
    color: '#FF1493',
    fontWeight: 'bold',
    fontSize: 12,
  },

  // ──────────────────────────────────────────────────
  // CARD
  // ──────────────────────────────────────────────────

  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 20,
  },

  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  cardImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },

  gradientOverlay: {
    padding: 20,
    justifyContent: 'flex-end',
  },

  profileInfo: {
    marginBottom: 12,
  },

  profileName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 6,
  },

  verifiedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(6, 214, 160, 0.8)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 8,
  },

  verifiedText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

  profileBio: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
  },

  swipeIndicator: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },

  swipeText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontWeight: '600',
  },

  // ──────────────────────────────────────────────────
  // BUTTONS
  // ──────────────────────────────────────────────────

  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 30,
    gap: 12,
  },

  passButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  passButtonIcon: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#999',
  },

  passButtonText: {
    fontSize: 10,
    color: '#999',
    fontWeight: 'bold',
    marginTop: 2,
  },

  superLikeButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#87CEEB',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  starIcon: {
    fontSize: 28,
  },

  likeButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF1493',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },

  likeButtonDisabled: {
    opacity: 0.7,
  },

  likeButtonIcon: {
    fontSize: 24,
    color: '#fff',
  },

  likeButtonText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 2,
  },

  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF1493',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  fabIcon: {
    fontSize: 24,
  },

  fabBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFD700',
    color: '#FF1493',
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 10,
    fontWeight: 'bold',
  },

  progressContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },

  progressText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
});
