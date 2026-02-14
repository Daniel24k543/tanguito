import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
  Image,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { matchService } from '../services/matchService';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';
import { useMatchStore } from '../store/matchStore';

const { width } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

export const MatchesScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [currentUsers, setCurrentUsers] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [matched, setMatched] = useState(false);

  const position = useRef(new Animated.ValueXY()).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event(
        [null, { dx: position.x, dy: position.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (evt, { dx }) => {
        if (dx > SWIPE_THRESHOLD) {
          handleLike();
        } else if (dx < -SWIPE_THRESHOLD) {
          handlePass();
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      // Aquí cargarías usuarios filtrados (no mostrar already matched, no DNI verified si es crítico, etc)
      const mockUsers = [
        {
          id: '1',
          fullName: 'Sofia García',
          age: 24,
          location: 'Madrid',
          profileImage: 'https://i.pravatar.cc/150?img=1',
          photos: ['https://i.pravatar.cc/150?img=1'],
          bio: 'Amante de viajes y aventuras',
        },
        {
          id: '2',
          fullName: 'Martina López',
          age: 22,
          location: 'Barcelona',
          profileImage: 'https://i.pravatar.cc/150?img=2',
          photos: ['https://i.pravatar.cc/150?img=2'],
          bio: 'Yoga y naturaleza',
        },
        {
          id: '3',
          fullName: 'Alejandra Ruiz',
          age: 26,
          location: 'Valencia',
          profileImage: 'https://i.pravatar.cc/150?img=3',
          photos: ['https://i.pravatar.cc/150?img=3'],
          bio: 'Música y arte contemporáneo',
        },
      ];
      setCurrentUsers(mockUsers);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (currentIndex >= currentUsers.length) return;

    const currentUser = currentUsers[currentIndex];
    
    Animated.timing(position.x, {
      toValue: width,
      duration: 200,
      useNativeDriver: true,
    }).start();

    try {
      await matchService.createMatch(user?.id!, currentUser.id);
      setMatched(true);

      setTimeout(() => {
        position.setValue({ x: 0, y: 0 });
        setCurrentIndex(currentIndex + 1);
        setMatched(false);
      }, 500);
    } catch (error) {
      console.error('Error creating match:', error);
      position.setValue({ x: 0, y: 0 });
    }
  };

  const handlePass = () => {
    Animated.timing(position.x, {
      toValue: -width,
      duration: 200,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      position.setValue({ x: 0, y: 0 });
      setCurrentIndex(currentIndex + 1);
    }, 500);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff4458" />
      </View>
    );
  }

  if (currentIndex >= currentUsers.length) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Sin más perfiles</Text>
          <Text style={styles.emptyText}>Vuelve luego para más coincidencias</Text>
          <TouchableOpacity
            style={styles.reloadButton}
            onPress={() => {
              setCurrentIndex(0);
              loadUsers();
            }}
          >
            <Text style={styles.reloadButtonText}>Recargar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const currentUser = currentUsers[currentIndex];
  const cardRotate = position.x.interpolate({
    inputRange: [-width, 0, width],
    outputRange: ['-10deg', '0deg', '10deg'],
    extrapolate: 'clamp',
  });

  const cardOpacity = position.x.interpolate({
    inputRange: [-width, 0, width],
    outputRange: [0, 1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Descubre</Text>
      </View>

      <View style={styles.cardsContainer}>
        {matched && (
          <View style={styles.matchNotification}>
            <Text style={styles.matchText}>¡MATCH! 💫</Text>
          </View>
        )}

        <Animated.View
          style={[
            styles.card,
            {
              transform: [
                { translateX: position.x },
                { translateY: position.y },
                { rotateZ: cardRotate },
              ],
              opacity: cardOpacity,
            },
          ]}
          {...panResponder.panHandlers}
        >
          <Image
            source={{ uri: currentUser.profileImage }}
            style={styles.cardImage}
          />
          <View style={styles.cardContent}>
            <Text style={styles.cardName}>
              {currentUser.fullName}, {currentUser.age}
            </Text>
            <Text style={styles.cardLocation}>{currentUser.location}</Text>
            <Text style={styles.cardBio}>{currentUser.bio}</Text>
          </View>
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.actionButton, styles.passButton]} onPress={handlePass}>
          <Text style={styles.actionButtonText}>✕</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.infoButton} onPress={() => {
          navigation.navigate('ProfileDetail', { user: currentUser })
        }}>
          <Text style={styles.infoButtonText}>ℹ</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionButton, styles.likeButton]} onPress={handleLike}>
          <Text style={styles.actionButtonText}>❤</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.stats}>
        <Text style={styles.statsText}>
          {currentIndex + 1} de {currentUsers.length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  cardsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  matchNotification: {
    position: 'absolute',
    top: 20,
    backgroundColor: '#ff4458',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    zIndex: 1000,
  },
  matchText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  card: {
    width: width - 40,
    height: 500,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  cardImage: {
    width: '100%',
    height: '65%',
    backgroundColor: '#f5f5f5',
  },
  cardContent: {
    padding: 16,
    height: '35%',
    justifyContent: 'space-between',
  },
  cardName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  cardLocation: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  cardBio: {
    fontSize: 13,
    color: '#666',
    marginTop: 8,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  passButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  likeButton: {
    backgroundColor: '#ff4458',
  },
  infoButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  actionButtonText: {
    fontSize: 24,
  },
  infoButtonText: {
    fontSize: 20,
    color: '#666',
  },
  stats: {
    paddingBottom: 16,
    alignItems: 'center',
  },
  statsText: {
    fontSize: 12,
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 20,
  },
  reloadButton: {
    backgroundColor: '#ff4458',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  reloadButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
