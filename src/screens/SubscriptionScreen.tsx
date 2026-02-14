import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  StyleSheet,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import mercadoPagoPeruService from '../services/mercadoPagoPeruService';
import Constants from 'expo-constants';

// ════════════════════════════════════════════════════
// TIPOS
// ════════════════════════════════════════════════════
interface Plan {
  id: string;
  name: string;
  price: string;
  coins: number;
  features: string[];
  disabled?: boolean;
}

// ════════════════════════════════════════════════════
// PANTALLA SUSCRIPCIÓN
// ════════════════════════════════════════════════════
export default function SubscriptionScreen({ navigation }: any) {
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);
  const [premiumStatus, setPremiumStatus] = useState<any>(null);
  
  // Planes disponibles (precios en Soles - PEN)
  const plans: Plan[] = [
    {
      id: 'tanguito-oro',
      name: 'Tanguito Oro 🌟',
      price: 'S/ 9.99',
      coins: 500,
      features: [
        '500 coins',
        'Ver quién te likea',
        'Premium 30 días',
        '+500 bonus si es 14 Feb',
      ],
    },
    {
      id: 'tanguito-pro',
      name: 'Tanguito Pro 💎',
      price: 'S/ 14.99',
      coins: 1000,
      features: [
        '1000 coins',
        'Likes ilimitados (7 días)',
        'Premium 30 días',
        '+500 bonus si es 14 Feb',
      ],
    },
    {
      id: 'tanguito-elite',
      name: 'Tanguito Elite 👑',
      price: 'S/ 24.99',
      coins: 2500,
      features: [
        '2500 coins',
        'Likes ilimitados (30 días)',
        'Reordenar perfiles',
        'Premium 30 días',
        '+500 bonus si es 14 Feb',
      ],
    },
  ];

  // Obtener estado premium al cargar
  useEffect(() => {
    if (user?.id) {
      loadPremiumStatus();
    }
  }, [user?.id]);

  // Cargar estado premium del usuario
  const loadPremiumStatus = async () => {
    try {
      if (!user?.id) return;
      const status = await mercadoPagoPeruService.getPremiumStatus(user.id);
      setPremiumStatus(status);
    } catch (error) {
      console.warn('Error loading premium status:', error);
    }
  };

  // Manejador de compra
  const handleBuyPlan = async (planId: string) => {
    if (!user?.id || !userProfile?.email) {
      Alert.alert('Error', 'Usuario no autenticado');
      return;
    }

    try {
      setProcessingPlanId(planId);
      setLoading(true);

      // 1. Crear preferencia de pago en Mercado Pago
      const preference = await mercadoPagoPeruService.createPaymentPreference(
        user.id,
        planId,
        userProfile.email,
        userProfile.display_name?.split(' ')[0],
        userProfile.display_name?.split(' ').slice(1).join(' ')
      );

      if (!preference?.initPoint) {
        throw new Error('No se pudo obtener la preferencia de pago');
      }

      // 2. Abrir checkout de Mercado Pago en navegador
      // El usuario pagará allí y será redirigido a tanguito://payment-success
      await Linking.openURL(preference.initPoint);

      // Nota: El webhook de MP activará el premium automáticamente
      // cuando el pago sea APPROVED
    } catch (error) {
      console.error('Error en compra:', error);
      Alert.alert(
        'Error',
        'No se pudo procesar el pago. Intenta de nuevo.'
      );
    } finally {
      setProcessingPlanId(null);
      setLoading(false);
    }
  };

  // Manejador de cancelación de suscripción
  const handleCancelSubscription = async () => {
    if (!user?.id) return;

    Alert.alert(
      'Cancelar Premium',
      '¿Estás seguro de que quieres cancelar tu suscripción?',
      [
        { text: 'No', onPress: () => {} },
        {
          text: 'Sí, cancelar',
          onPress: async () => {
            try {
              setLoading(true);
              await mercadoPagoPeruService.cancelSubscription(user.id);
              await loadPremiumStatus();
              Alert.alert('Cancelado', 'Tu suscripción ha sido cancelada');
            } catch (error) {
              Alert.alert('Error', 'No se pudo cancelar la suscripción');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Tanguito Premium ✨</Text>
        <Text style={styles.subtitle}>
          Desbloquea funciones exclusivas y conecta mejor
        </Text>
      </View>

      {/* ESTADO ACTUAL */}
      {premiumStatus?.isPremium && (
        <View style={styles.activePremiumCard}>
          <Text style={styles.activePremiumTitle}>👑 Premium Activo</Text>
          <Text style={styles.activePremiumText}>
            Expires: {new Date(premiumStatus.expiresAt).toLocaleDateString()}
          </Text>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancelSubscription}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancelar Suscripción</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* MONEDAS ACTUALES */}
      <View style={styles.coinsCard}>
        <Text style={styles.coinsLabel}>Tus Coins</Text>
        <Text style={styles.coinsAmount}>{userProfile?.coins_balance || 0}</Text>
      </View>

      {/* PLANES */}
      <View style={styles.plansContainer}>
        {plans.map((plan) => (
          <View key={plan.id} style={styles.planCard}>
            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.planPrice}>{plan.price}</Text>

            {/* CARACTERÍSTICAS */}
            <View style={styles.featuresContainer}>
              {plan.features.map((feature, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <Text style={styles.checkmark}>✓</Text>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            {/* BOTÓN COMPRAR */}
            <TouchableOpacity
              style={[
                styles.buyButton,
                processingPlanId === plan.id && styles.buyButtonDisabled,
              ]}
              onPress={() => handleBuyPlan(plan.id)}
              disabled={processingPlanId === plan.id || loading}
            >
              {processingPlanId === plan.id ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buyButtonText}>Comprar Ahora</Text>
              )}
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* INFORMACIÓN IMPORTANTE */}
      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>ℹ️ Información Importante</Text>
        <Text style={styles.infoText}>
          • El pago se procesa a través de Mercado Pago Perú{'\n'}
          • El premium se activa automáticamente{'\n'}
          • Puedes cancelar en cualquier momento{'\n'}
          • Las transacciones son seguras y cifradas
        </Text>
      </View>

      {/* FAQ */}
      <View style={styles.faqSection}>
        <Text style={styles.faqTitle}>❓ Preguntas Frecuentes</Text>
        
        <View style={styles.faqItem}>
          <Text style={styles.faqQuestion}>¿Cómo veo quién me likea?</Text>
          <Text style={styles.faqAnswer}>
            Con Tanguito Oro o superior, verás una notificación cuando alguien te likea.
          </Text>
        </View>

        <View style={styles.faqItem}>
          <Text style={styles.faqQuestion}>¿El premium es automático?</Text>
          <Text style={styles.faqAnswer}>
            Sí, se activa inmediatamente después de confirmar el pago en Mercado Pago.
          </Text>
        </View>

        <View style={styles.faqItem}>
          <Text style={styles.faqQuestion}>¿Qué pasa con mis coins?</Text>
          <Text style={styles.faqAnswer}>
            Se acumulan en tu cuenta. Si es 14 de Febrero, recibes 500 coins bonus extra.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

// ════════════════════════════════════════════════════
// ESTILOS
// ════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom: 40,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 20,
    backgroundColor: '#FF1493',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },

  activePremiumCard: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    backgroundColor: '#FFE4B5',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF1493',
  },

  activePremiumTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B0000',
    marginBottom: 8,
  },

  activePremiumText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },

  cancelButton: {
    backgroundColor: '#FF1493',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },

  cancelButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  coinsCard: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    backgroundColor: '#F0E68C',
    borderRadius: 12,
    alignItems: 'center',
  },

  coinsLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },

  coinsAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
  },

  plansContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 16,
  },

  planCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EEE',
  },

  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },

  planPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF1493',
    marginBottom: 12,
  },

  featuresContainer: {
    marginBottom: 12,
  },

  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  checkmark: {
    fontSize: 16,
    color: '#06D6A0',
    marginRight: 8,
    fontWeight: 'bold',
  },

  featureText: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },

  buyButton: {
    backgroundColor: '#FF1493',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buyButtonDisabled: {
    opacity: 0.6,
  },

  buyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },

  infoSection: {
    marginHorizontal: 20,
    marginTop: 24,
    padding: 12,
    backgroundColor: '#E8F4F8',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#0099CC',
  },

  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0099CC',
    marginBottom: 8,
  },

  infoText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 18,
  },

  faqSection: {
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 24,
  },

  faqTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },

  faqItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },

  faqQuestion: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FF1493',
    marginBottom: 4,
  },

  faqAnswer: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
});
