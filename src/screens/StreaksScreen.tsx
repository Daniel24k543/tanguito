import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import { useStreakStore } from '../store/streakStore';
import {
  subscribeToUserStreak,
  getStreakConfiguration,
  StreakConfig
} from '../services/streakService';

export default function StreaksScreen({ navigation }: any) {
  const user = useAuthStore(state => state.user);
  const { userStreak, setUserStreak } = useStreakStore();
  
  const [config, setConfig] = useState<StreakConfig[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadStreakData();
  }, [user]);
  
  const loadStreakData = async () => {
    try {
      setLoading(true);
      
      // Load config
      const streakConfig = await getStreakConfiguration();
      setConfig(streakConfig);
      
      // Subscribe to user streak
      if (user?.id) {
        subscribeToUserStreak(user.id, (streak) => {
          setUserStreak(streak);
        });
      }
    } catch (error) {
      console.error('Error loading streak data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ff4458" />
      </View>
    );
  }
  
  const currentDayConfig = config.find(c => c.day === userStreak?.currentStreak);
  
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🔥 Mi Racha</Text>
      </View>
      
      {/* Racha Actual */}
      <View style={styles.currentStreakCard}>
        <Text style={styles.streak}>{userStreak?.currentStreak || 0}</Text>
        <Text style={styles.streakLabel}>días de racha</Text>
        
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {userStreak?.totalCoinsEarned || 0}
            </Text>
            <Text style={styles.statLabel}>monedas ganadas</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {userStreak?.badges.length || 0}
            </Text>
            <Text style={styles.statLabel}>logros</Text>
          </View>
        </View>
        
        {currentDayConfig && (
          <View style={styles.nextReward}>
            <Text style={styles.nextRewardLabel}>Siguiente:</Text>
            <Text style={styles.nextRewardText}>
              {currentDayConfig.badge} Día {currentDayConfig.day}
            </Text>
          </View>
        )}
      </View>
      
      {/* Badges conseguidos */}
      {userStreak?.badges && userStreak.badges.length > 0 && (
        <View style={styles.badgesContainer}>
          <Text style={styles.sectionTitle}>🏆 Tus Logros</Text>
          <View style={styles.badgesGrid}>
            {userStreak.badges.map((badge, index) => (
              <View key={index} style={styles.badgeItem}>
                <Text style={styles.badgeEmoji}>{badge}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      
      {/* Premios disponibles */}
      <View style={styles.rewardsContainer}>
        <Text style={styles.sectionTitle}>📊 Premios Diarios</Text>
        
        {config.map((reward) => {
          const isCompleted = userStreak && userStreak.currentStreak >= reward.day;
          
          return (
            <View
              key={reward.id}
              style={[
                styles.rewardCard,
                isCompleted && styles.rewardCardCompleted
              ]}
            >
              <View style={styles.rewardHeader}>
                <Text style={styles.rewardBadge}>{reward.badge}</Text>
                <View>
                  <Text style={styles.rewardTitle}>
                    Día {reward.day}: {reward.description}
                  </Text>
                  <Text style={styles.rewardCoins}>
                    +{reward.minCoins}
                    {reward.maxCoins !== reward.minCoins
                      ? `-${reward.maxCoins}`
                      : ''} 🪙
                  </Text>
                </View>
              </View>
              
              {isCompleted && (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedText}>✓ Conseguido</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
      
      {/* Información */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>ℹ️ Cómo funciona</Text>
        <Text style={styles.infoText}>
          • Haz 1 match cada día para mantener tu racha
          {'\n'}
          • Pierdes la racha si no interactúas después de 24 horas
          {'\n'}
          • Gana monedas bonus conforme subes tu racha
          {'\n'}
          • Desbloquea badges exclusivos
        </Text>
      </View>
      
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000'
  },
  currentStreakCard: {
    margin: 16,
    padding: 20,
    backgroundColor: '#fff3e0',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#ff4458',
    alignItems: 'center'
  },
  streak: {
    fontSize: 60,
    fontWeight: '700',
    color: '#ff4458'
  },
  streakLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 68, 88, 0.2)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 68, 88, 0.2)'
  },
  stat: {
    flex: 1,
    alignItems: 'center'
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ff4458'
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 4
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 68, 88, 0.2)'
  },
  nextReward: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 68, 88, 0.2)'
  },
  nextRewardLabel: {
    fontSize: 12,
    color: '#666'
  },
  nextRewardText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff4458',
    marginTop: 4
  },
  badgesContainer: {
    paddingHorizontal: 16,
    marginVertical: 16
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around'
  },
  badgeItem: {
    width: '30%',
    aspectRatio: 1,
    marginVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    borderRadius: 12
  },
  badgeEmoji: {
    fontSize: 40
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12
  },
  rewardsContainer: {
    paddingHorizontal: 16,
    marginVertical: 16
  },
  rewardCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff4458'
  },
  rewardCardCompleted: {
    backgroundColor: '#e8f5e9',
    borderLeftColor: '#4caf50'
  },
  rewardHeader: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center'
  },
  rewardBadge: {
    fontSize: 28,
    marginRight: 12
  },
  rewardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000'
  },
  rewardCoins: {
    fontSize: 12,
    color: '#ff4458',
    marginTop: 4
  },
  completedBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#4caf50',
    borderRadius: 12
  },
  completedText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600'
  },
  infoContainer: {
    marginHorizontal: 16,
    padding: 12,
    backgroundColor: '#e3f2fd',
    borderRadius: 12
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1976d2',
    marginBottom: 8
  },
  infoText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20
  }
});
