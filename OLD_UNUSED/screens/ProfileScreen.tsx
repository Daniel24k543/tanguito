/**
 * 👤 PROFILE SCREEN CON MODERACIÓN
 * ==================================
 * Pantalla de perfil del usuario mostrando:
 * - Información personal
 * - Llamadas de voz
 * - Historial de moderación
 * - Código de referido
 * - Tokens de voz
 * - Estado premium
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  FlatList,
  Modal,
  ActivityIndicator
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getAuth } from 'firebase/auth';
import { ref, get, getDatabase } from 'firebase/database';
import { textModerationService } from '../services/textModerationService';
import { voiceCallService } from '../services/voiceCallService';
import { referralService } from '../services/referralService';

interface ModerationStrike {
  id: string;
  messageText: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  action: string;
  timestamp: number;
  flaggedWords: string[];
}

interface CallHistory {
  duration: number;
  otherUserId: string;
  timestamp: number;
  status: string;
}

export default function ProfileScreen() {
  const auth = getAuth();
  const db = getDatabase();
  const navigation = useNavigation();
  const route = useRoute();

  // Estados
  const [user, setUser] = useState<any>(null);
  const [moderationStrikes, setModerationStrikes] = useState<ModerationStrike[]>([]);
  const [callHistory, setCallHistory] = useState<CallHistory[]>([]);
  const [referralStats, setReferralStats] = useState<any>(null);
  const [voiceTokens, setVoiceTokens] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'info' | 'moderation' | 'calls' | 'referral'>('info');
  const [showReferralModal, setShowReferralModal] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, []);

  /**
   * 📊 Cargar datos del perfil
   */
  const loadProfileData = async () => {
    try {
      setLoading(true);
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      // 1. Cargar datos del usuario
      const userRef = ref(db, `users/${currentUser.uid}`);
      const userData = (await get(userRef)).val();
      setUser({ id: currentUser.uid, ...userData });

      // 2. Cargar moderación strikes
      const strikes = await textModerationService.getModerationStats(currentUser.uid);
      if (strikes) {
        setModerationStrikes(strikes);
      }

      // 3. Cargar historial de llamadas
      const history = await voiceCallService.getCallHistory(currentUser.uid, 10);
      setCallHistory(history as any);

      // 4. Cargar tokens de voz
      const tokens = await voiceCallService.getAvailableVoiceTokens(currentUser.uid);
      setVoiceTokens(tokens);

      // 5. Cargar stats de referido
      const refStats = await referralService.getReferralStats(currentUser.uid);
      setReferralStats(refStats);
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'No se pudo cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 📋 Sección de información general
   */
  const renderInfoTab = () => (
    <View style={styles.tabContent}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        {user?.photoURL ? (
          <Image source={{ uri: user.photoURL }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.placeholderAvatar]}>
            <Text style={styles.placeholderText}>{user?.displayName?.[0]}</Text>
          </View>
        )}
      </View>

      {/* Nombre y info básica */}
      <Text style={styles.userName}>{user?.displayName || 'Sin nombre'}</Text>
      <Text style={styles.userEmail}>{user?.email}</Text>

      {/* Badges */}
      <View style={styles.badgesSection}>
        {user?.isPremium && (
          <View style={[styles.badge, styles.premiumBadge]}>
            <Text style={styles.badgeText}>👑 Premium</Text>
          </View>
        )}
        {user?.isVerified && (
          <View style={[styles.badge, styles.verifiedBadge]}>
            <Text style={styles.badgeText}>✓ Verificado</Text>
          </View>
        )}
      </View>

      {/* Stats principales */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{voiceTokens}</Text>
          <Text style={styles.statLabel}>Tokens</Text>
          <Text style={styles.statIcon}>🎫</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{callHistory.length}</Text>
          <Text style={styles.statLabel}>Llamadas</Text>
          <Text style={styles.statIcon}>📞</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{referralStats?.usersReferred || 0}</Text>
          <Text style={styles.statLabel}>Referidos</Text>
          <Text style={styles.statIcon}>🎁</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{user?.coinsBalance || 0}</Text>
          <Text style={styles.statLabel}>Monedas</Text>
          <Text style={styles.statIcon}>💰</Text>
        </View>
      </View>

      {/* Botones de acción */}
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => setShowReferralModal(true)}
      >
        <Text style={styles.actionButtonText}>📤 Compartir código</Text>
      </TouchableOpacity>

      {!user?.isPremium && (
        <TouchableOpacity
          style={[styles.actionButton, styles.premiumButton]}
          onPress={() => navigation.navigate('Premium' as never)}
        >
          <Text style={styles.actionButtonText}>👑 Obtener Premium</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  /**
   * 🚨 Sección de moderación
   */
  const renderModerationTab = () => (
    <View style={styles.tabContent}>
      {/* Strikes summary */}
      <View style={styles.strikesSummary}>
        <Text style={styles.sectionTitle}>Advertencias de Moderación</Text>

        <View style={styles.strikeProgress}>
          <Text style={styles.strikeCount}>
            {moderationStrikes.length} / 3 advertencias
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(moderationStrikes.length / 3) * 100}%`,
                  backgroundColor: moderationStrikes.length >= 3 ? '#FF6B6B' : '#FFD93D'
                }
              ]}
            />
          </View>
          {moderationStrikes.length >= 3 && (
            <Text style={styles.banWarning}>⚠️ Estás temporalmente bloqueado por 24 horas</Text>
          )}
        </View>
      </View>

      {/* Historial de strikes */}
      {moderationStrikes.length > 0 ? (
        <FlatList
          data={moderationStrikes}
          scrollEnabled={false}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.strikeItem}>
              <View style={styles.strikeHeader}>
                <Text style={styles.strikeAction}>{item.action}</Text>
                <Text
                  style={[
                    styles.strikeSeverity,
                    {
                      color:
                        item.severity === 'critical'
                          ? '#FF6B6B'
                          : item.severity === 'high'
                          ? '#FFA500'
                          : '#FFD93D'
                    }
                  ]}
                >
                  {item.severity}
                </Text>
              </View>
              <Text style={styles.strikeText}>«{item.messageText}»</Text>
              <View style={styles.strikeWordsContainer}>
                {item.flaggedWords.map((word, idx) => (
                  <View key={idx} style={styles.flaggedWordBadge}>
                    <Text style={styles.flaggedWord}>{word}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.strikeTime}>
                {new Date(item.timestamp).toLocaleDateString()}
              </Text>
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>✅</Text>
          <Text style={styles.emptyText}>Sin advertencias - ¡Sigue siendo respetuoso!</Text>
        </View>
      )}
    </View>
  );

  /**
   * 📞 Sección de llamadas
   */
  const renderCallsTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Historial de Llamadas</Text>

      <View style={styles.callStats}>
        <View style={styles.callStatItem}>
          <Text style={styles.callStatLabel}>Total:</Text>
          <Text style={styles.callStatValue}>{callHistory.length} llamadas</Text>
        </View>
        <View style={styles.callStatItem}>
          <Text style={styles.callStatLabel}>Duración total:</Text>
          <Text style={styles.callStatValue}>
            {Math.floor(
              callHistory.reduce((acc, call) => acc + (call.duration || 0), 0) / 60
            )}{' '}
            min
          </Text>
        </View>
      </View>

      {callHistory.length > 0 ? (
        <FlatList
          data={callHistory}
          scrollEnabled={false}
          keyExtractor={(item, idx) => idx.toString()}
          renderItem={({ item }) => (
            <View style={styles.callItem}>
              <View style={styles.callInfo}>
                <Text style={styles.callDuration}>
                  ⏱️ {Math.floor(item.duration / 60)}:{(item.duration % 60)
                    .toString()
                    .padStart(2, '0')}
                </Text>
                <Text style={styles.callTime}>
                  {new Date(item.timestamp).toLocaleDateString()}
                </Text>
              </View>
              <View
                style={[
                  styles.callStatus,
                  {
                    backgroundColor:
                      item.status === 'completed' ? '#4CAF50' : '#FF6B6B'
                  }
                ]}
              >
                <Text style={styles.callStatusText}>{item.status}</Text>
              </View>
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📞</Text>
          <Text style={styles.emptyText}>Aún no has hecho llamadas</Text>
        </View>
      )}
    </View>
  );

  /**
   * 🎁 Sección de referido
   */
  const renderReferralTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.referralCard}>
        <Text style={styles.sectionTitle}>Programa de Referidos</Text>

        <View style={styles.referralInfo}>
          <Text style={styles.referralCode}>
            Código: <Text style={styles.codeHighlight}>{referralStats?.code}</Text>
          </Text>
          <Text style={styles.referralReward}>
            💰 {referralStats?.coinsEarned || 0} monedas ganadas
          </Text>
          <Text style={styles.referralCount}>
            📊 {referralStats?.usersReferred || 0} amigos invitados
          </Text>
        </View>

        <TouchableOpacity
          style={styles.shareButton}
          onPress={() => setShowReferralModal(true)}
        >
          <Text style={styles.shareButtonText}>📤 Compartir</Text>
        </TouchableOpacity>
      </View>

      {/* Descripción de recompensas */}
      <View style={styles.rewardsDescription}>
        <Text style={styles.rewardTitle}>📋 Cómo funciona:</Text>
        <Text style={styles.rewardText}>
          • Comparte tu código con amigos
        </Text>
        <Text style={styles.rewardText}>
          • Ellos se registran usando tu código
        </Text>
        <Text style={styles.rewardText}>
          • 🎁 ¡Ambos ganan monedas!
        </Text>
        <Text style={styles.rewardAmount}>
          Tú: +250 monedas | Ellos: +100 monedas
        </Text>
      </View>
    </View>
  );

  /**
   * 📱 Tabs de navegación
   */
  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      {['info', 'moderation', 'calls', 'referral'].map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[
            styles.tab,
            selectedTab === tab && styles.activeTab
          ]}
          onPress={() => setSelectedTab(tab as any)}
        >
          <Text style={styles.tabLabel}>
            {tab === 'info'
              ? '👤'
              : tab === 'moderation'
              ? '🚨'
              : tab === 'calls'
              ? '📞'
              : '🎁'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  /**
   * 🔗 Modal de compartir código
   */
  const renderShareModal = () => (
    <Modal
      visible={showReferralModal}
      transparent
      animationType="fade"
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Compartir Código de Referido</Text>
          <Text style={styles.modalCode}>{referralStats?.code}</Text>

          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => {
              // TODO: Copiar al portapapeles
              Alert.alert('✓', 'Código copiado');
            }}
          >
            <Text style={styles.modalButtonText}>📋 Copiar Código</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setShowReferralModal(false)}
          >
            <Text style={styles.modalCloseText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {renderTabs()}

      {selectedTab === 'info' && renderInfoTab()}
      {selectedTab === 'moderation' && renderModerationTab()}
      {selectedTab === 'calls' && renderCallsTab()}
      {selectedTab === 'referral' && renderReferralTab()}

      {renderShareModal()}
    </ScrollView>
  );
}

// ESTILOS
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE'
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent'
  },
  activeTab: {
    borderBottomColor: '#FF6B6B'
  },
  tabLabel: {
    fontSize: 20
  },
  tabContent: {
    padding: 20
  },

  // Info Tab
  avatarSection: {
    alignItems: 'center',
    marginBottom: 20
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#FF6B6B'
  },
  placeholderAvatar: {
    backgroundColor: '#FFE5E5',
    justifyContent: 'center',
    alignItems: 'center'
  },
  placeholderText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FF6B6B'
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5
  },
  userEmail: {
    color: '#666',
    textAlign: 'center',
    marginBottom: 15
  },
  badgesSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20
  },
  premiumBadge: {
    backgroundColor: '#FFD93D'
  },
  verifiedBadge: {
    backgroundColor: '#4CAF50'
  },
  badgeText: {
    fontSize: 14,
    fontWeight: 'bold'
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    borderLeftWidth: 5,
    borderLeftColor: '#FF6B6B'
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B'
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5
  },
  statIcon: {
    fontSize: 20,
    marginTop: 5
  },
  actionButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 15,
    marginBottom: 10,
    alignItems: 'center'
  },
  premiumButton: {
    backgroundColor: '#FFD93D'
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold'
  },

  // Moderation Tab
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15
  },
  strikesSummary: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 20
  },
  strikeProgress: {
    marginTop: 10
  },
  strikeCount: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10
  },
  progressBar: {
    height: 10,
    backgroundColor: '#EEE',
    borderRadius: 5,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%'
  },
  banWarning: {
    color: '#FF6B6B',
    fontWeight: 'bold',
    marginTop: 10
  },
  strikeItem: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 5,
    borderLeftColor: '#FFA500'
  },
  strikeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  strikeAction: {
    fontWeight: 'bold'
  },
  strikeSeverity: {
    fontWeight: 'bold',
    fontSize: 12
  },
  strikeText: {
    color: '#333',
    marginBottom: 8,
    fontStyle: 'italic'
  },
  strikeWordsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 8
  },
  flaggedWordBadge: {
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 15
  },
  flaggedWord: {
    color: '#FF6B6B',
    fontSize: 12,
    fontWeight: 'bold'
  },
  strikeTime: {
    color: '#999',
    fontSize: 12
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 10
  },
  emptyText: {
    color: '#666',
    fontSize: 14
  },

  // Calls Tab
  callStats: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  callStatItem: {
    alignItems: 'center'
  },
  callStatLabel: {
    color: '#666',
    fontSize: 12
  },
  callStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B6B'
  },
  callItem: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  callInfo: {
    flex: 1
  },
  callDuration: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 5
  },
  callTime: {
    color: '#999',
    fontSize: 12
  },
  callStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10
  },
  callStatusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold'
  },

  // Referral Tab
  referralCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50'
  },
  referralInfo: {
    marginVertical: 15
  },
  referralCode: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10
  },
  codeHighlight: {
    fontWeight: 'bold',
    color: '#FF6B6B',
    fontSize: 18,
    fontFamily: 'monospace'
  },
  referralReward: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8
  },
  referralCount: {
    fontSize: 14,
    color: '#666'
  },
  shareButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10
  },
  shareButtonText: {
    color: '#FFF',
    fontWeight: 'bold'
  },
  rewardsDescription: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 15
  },
  rewardTitle: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 10
  },
  rewardText: {
    color: '#666',
    marginBottom: 8,
    fontSize: 13
  },
  rewardAmount: {
    backgroundColor: '#FFE5E5',
    color: '#FF6B6B',
    fontWeight: 'bold',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginTop: 10,
    textAlign: 'center'
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 25,
    width: '85%',
    alignItems: 'center'
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20
  },
  modalCode: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6B6B',
    fontFamily: 'monospace',
    marginBottom: 20,
    letterSpacing: 2
  },
  modalButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10
  },
  modalButtonText: {
    color: '#FFF',
    fontWeight: 'bold'
  },
  modalCloseButton: {
    paddingVertical: 10
  },
  modalCloseText: {
    color: '#FF6B6B',
    fontWeight: 'bold'
  }
});
