import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Modal,
  Animated,
} from 'react-native';
import { sorteoService } from '../services/sorteoService';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';
import { Sorteo } from '../types';

export const SorteosScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [sorteos, setSorteos] = useState<Sorteo[]>([]);
  const [userSorteos, setUserSorteos] = useState<Sorteo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSorteo, setSelectedSorteo] = useState<Sorteo | null>(null);
  const [spinAnimation] = useState(new Animated.Value(0));
  const [showDrawing, setShowDrawing] = useState(false);
  const [drawnWinners, setDrawnWinners] = useState<string[]>([]);
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    loadSorteos();
    checkVerified();
  }, []);

  const checkVerified = () => {
    setIsVerified(user?.dniVerified || false);
  };

  const loadSorteos = async () => {
    setLoading(true);
    try {
      const allSorteos = await sorteoService.getAllSorteos();
      setSorteos(allSorteos.filter(s => s.active));

      if (user?.id) {
        const userS = await sorteoService.getUserSorteos(user.id);
        setUserSorteos(userS);
      }
    } catch (error) {
      console.error('Error loading sorteos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSorteo = async (sorteo: Sorteo) => {
    if (!isVerified) {
      alert('Debes verificar tu identidad para participar en sorteos');
      return;
    }

    try {
      await sorteoService.joinSorteo(sorteo.id, user?.id!);
      await userService.deductCoins(user?.id!, 10); // Costo de entrada
      loadSorteos();
    } catch (error: any) {
      alert(error.message || 'Error al unirse al sorteo');
    }
  };

  const handleDrawWinner = async (sorteo: Sorteo) => {
    if (!sorteo.active) return;

    Animated.loop(
      Animated.timing(spinAnimation, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();

    setTimeout(async () => {
      const winners = await sorteoService.drawWinner(sorteo.id);
      setDrawnWinners(winners);
      setShowDrawing(true);
      spinAnimation.setValue(0);
    }, 2500);
  };

  const isUserParticipant = (sorteo: Sorteo) => {
    return sorteo.participants?.includes(user?.id!);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff4458" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sorteos</Text>
        <Text style={styles.subtitle}>Gana premios fantásticos</Text>
      </View>

      {!isVerified && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            ⚠️ Verifica tu identidad para participar en sorteos
          </Text>
        </View>
      )}

      <View style={styles.content}>
        {sorteos.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎁</Text>
            <Text style={styles.emptyTitle}>Sin sorteos disponibles</Text>
            <Text style={styles.emptyText}>Vuelve pronto para más oportunidades</Text>
          </View>
        ) : (
          sorteos.map((sorteo) => (
            <TouchableOpacity
              key={sorteo.id}
              style={[
                styles.sorteoCard,
                isUserParticipant(sorteo) && styles.sorteoCardParticipant,
              ]}
              onPress={() => setSelectedSorteo(sorteo)}
            >
              <View style={styles.sorteoCardHeader}>
                <View>
                  <Text style={styles.sorteoTitle}>{sorteo.title}</Text>
                  <Text style={styles.sorteoDescription}>{sorteo.description}</Text>
                </View>
                <View style={styles.sorteoParticipants}>
                  <Text style={styles.participantCount}>
                    {sorteo.participants?.length || 0}
                  </Text>
                  <Text style={styles.participantLabel}>inscritos</Text>
                </View>
              </View>

              <View style={styles.sorteoPlantilla}>
                {sorteo.prizes.map((prize, index) => (
                  <View key={index} style={styles.prizeTag}>
                    <Text style={styles.prizeText} numberOfLines={1}>
                      {prize}
                    </Text>
                  </View>
                ))}
              </View>

              {isUserParticipant(sorteo) ? (
                <TouchableOpacity
                  style={styles.buttonParticipating}
                  onPress={() => handleDrawWinner(sorteo)}
                >
                  <Text style={styles.buttonParticipatingText}>Girar rueda</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.buttonJoin}
                  onPress={() => handleJoinSorteo(sorteo)}
                  disabled={!isVerified}
                >
                  <Text style={styles.buttonJoinText}>Participar (10 🪙)</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          ))
        )}
      </View>

      <Modal visible={showDrawing} animationType="fade" transparent>
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>¡Ganadores! 🎉</Text>

            {drawnWinners.map((winner, index) => (
              <View key={index} style={styles.winnerItem}>
                <Text style={styles.winnerText}>
                  Premio {index + 1}: {winner}
                </Text>
              </View>
            ))}

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setShowDrawing(false);
                loadSorteos();
              }}
            >
              <Text style={styles.modalButtonText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#999',
  },
  warningBanner: {
    backgroundColor: '#fff3cd',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#ffc107',
  },
  warningText: {
    fontSize: 13,
    color: '#856404',
    fontWeight: '500',
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  sorteoCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  sorteoCardParticipant: {
    backgroundColor: '#fff5f6',
    borderColor: '#ff4458',
    borderWidth: 2,
  },
  sorteoCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  sorteoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  sorteoDescription: {
    fontSize: 13,
    color: '#666',
  },
  sorteoParticipants: {
    alignItems: 'center',
    backgroundColor: '#ff4458',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  participantCount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  participantLabel: {
    fontSize: 10,
    color: '#fff',
    marginTop: 2,
  },
  sorteoPlantilla: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  prizeTag: {
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ff4458',
    maxWidth: '48%',
  },
  prizeText: {
    fontSize: 11,
    color: '#ff4458',
    fontWeight: '600',
  },
  buttonJoin: {
    backgroundColor: '#ff4458',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonJoinText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonParticipating: {
    backgroundColor: '#4caf50',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonParticipatingText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
  },
  winnerItem: {
    width: '100%',
    backgroundColor: '#fff9e6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#ff4458',
  },
  winnerText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
  },
  modalButton: {
    marginTop: 16,
    backgroundColor: '#ff4458',
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
