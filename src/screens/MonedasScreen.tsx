import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';

const COIN_PACKAGES = [
  { id: '1', coins: 50, price: 4.99, discount: 0 },
  { id: '2', coins: 150, price: 9.99, discount: 0 },
  { id: '3', coins: 350, price: 19.99, discount: 10 },
  { id: '4', coins: 800, price: 39.99, discount: 20 },
  { id: '5', coins: 2000, price: 79.99, discount: 25 },
];

const SUBSCRIPTION_PLANS = [
  {
    id: 'basic',
    name: 'Plan Básico',
    price: 4.99,
    features: [
      '50 monedas/mes',
      'Acceso a sorteos',
      'Perfil completo',
    ],
  },
  {
    id: 'plus',
    name: 'Plan Plus',
    price: 9.99,
    features: [
      '150 monedas/mes',
      'Prioridad en matches',
      '✓ Acceso VIP a sorteos',
      '✓ Crear 5 grupos',
    ],
  },
  {
    id: 'premium',
    name: 'Plan Premium',
    price: 19.99,
    features: [
      '500 monedas/mes',
      '✓ Matches sin límite',
      '✓ 100 sorteos/mes',
      '✓ Monetizar grupos',
      '✓ Soporte prioritario',
    ],
  },
];

export const MonedasScreen = ({ navigation }: any) => {
  const { user, setUser } = useAuthStore();
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'mercado_pago' | 'card'>('mercado_pago');
  const [transactionHistory, setTransactionHistory] = useState<any[]>([]);

  useEffect(() => {
    loadTransactionHistory();
  }, []);

  const loadTransactionHistory = async () => {
    // Aquí cargarías el historial de transacciones de Supabase
  };

  const handleBuyCoins = (pkg: any) => {
    setSelectedPackage(pkg);
    setShowPaymentModal(true);
  };

  const handleSubscribe = (plan: any) => {
    setSelectedPackage(plan);
    setShowPaymentModal(true);
  };

  const processPayment = async () => {
    setProcessing(true);
    try {
      // Aquí iría la integración con Mercado Pago
      // Por ahora, simulamos el pago
      await new Promise(r => setTimeout(r, 2000));

      // Sumar monedas
      if ('coins' in selectedPackage) {
        await userService.addCoins(user?.id!, selectedPackage.coins);
        setUser({
          ...user!,
          coins: (user?.coins || 0) + selectedPackage.coins,
        });
      }

      setShowPaymentModal(false);
      alert('¡Compra exitosa!');
    } catch (error) {
      alert('Error en el pago');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Monedas</Text>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Tu saldo</Text>
          <Text style={styles.balance}>{user?.coins || 0}</Text>
          <Text style={styles.balanceCurrency}>🪙 Monedas</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Comprar monedas</Text>
        <View style={styles.packagesGrid}>
          {COIN_PACKAGES.map((pkg) => (
            <TouchableOpacity
              key={pkg.id}
              style={styles.packageCard}
              onPress={() => handleBuyCoins(pkg)}
            >
              {pkg.discount > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{pkg.discount}%</Text>
                </View>
              )}
              <Text style={styles.packageCoins}>{pkg.coins}🪙</Text>
              <Text style={styles.packagePrice}>${pkg.price}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Planes de suscripción</Text>
        {SUBSCRIPTION_PLANS.map((plan) => (
          <View key={plan.id} style={styles.planCard}>
            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planPrice}>${plan.price}/mes</Text>
              </View>
              <TouchableOpacity
                style={styles.planButton}
                onPress={() => handleSubscribe(plan)}
              >
                <Text style={styles.planButtonText}>Contratar</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.planFeatures}>
              {plan.features.map((feature, index) => (
                <Text key={index} style={styles.featureText}>
                  ✓ {feature}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cómo ganar monedas</Text>
        <View style={styles.earnMethod}>
          <Text style={styles.earnIcon}>🔗</Text>
          <View style={styles.earnInfo}>
            <Text style={styles.earnTitle}>Referir amigos</Text>
            <Text style={styles.earnDesc}>+10 monedas por cada amigo</Text>
          </View>
        </View>
        <View style={styles.earnMethod}>
          <Text style={styles.earnIcon}>⭐</Text>
          <View style={styles.earnInfo}>
            <Text style={styles.earnTitle}>Sorteos ganados</Text>
            <Text style={styles.earnDesc}>Varía según el premio</Text>
          </View>
        </View>
        <View style={styles.earnMethod}>
          <Text style={styles.earnIcon}>📱</Text>
          <View style={styles.earnInfo}>
            <Text style={styles.earnTitle}>Login diario</Text>
            <Text style={styles.earnDesc}>+2 monedas cada día</Text>
          </View>
        </View>
      </View>

      <Modal visible={showPaymentModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Confirmar pago</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedPackage && (
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentAmount}>
                  {'coins' in selectedPackage
                    ? `${selectedPackage.coins} 🪙`
                    : selectedPackage.name}
                </Text>
                <Text style={styles.paymentPrice}>
                  ${selectedPackage.price}
                </Text>
              </View>
            )}

            <View style={styles.paymentMethods}>
              <Text style={styles.paymentMethodsTitle}>Método de pago</Text>

              <TouchableOpacity
                style={[
                  styles.paymentMethod,
                  paymentMethod === 'mercado_pago' && styles.paymentMethodActive,
                ]}
                onPress={() => setPaymentMethod('mercado_pago')}
              >
                <Text style={styles.paymentMethodName}>💳 Mercado Pago</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.paymentMethod,
                  paymentMethod === 'card' && styles.paymentMethodActive,
                ]}
                onPress={() => setPaymentMethod('card')}
              >
                <Text style={styles.paymentMethodName}>💰 Tarjeta de crédito</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.payButton, processing && styles.buttonDisabled]}
              onPress={processPayment}
              disabled={processing}
            >
              {processing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.payButtonText}>Pagar ahora</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowPaymentModal(false)}
              disabled={processing}
            >
              <Text style={styles.cancelButton}>Cancelar</Text>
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
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
  },
  balanceCard: {
    backgroundColor: 'linear-gradient(135deg, #ff4458 0%, #ff6b7a 100%)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  balanceLabel: {
    color: '#fff',
    fontSize: 13,
    opacity: 0.8,
  },
  balance: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '700',
    marginVertical: 4,
  },
  balanceCurrency: {
    color: '#fff',
    fontSize: 14,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  packagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  packageCard: {
    width: '30%',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  discountBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ff4458',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  discountText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  packageCoins: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  packagePrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ff4458',
  },
  planCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  planPrice: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  planButton: {
    backgroundColor: '#ff4458',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  planButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  planFeatures: {
    gap: 8,
  },
  featureText: {
    fontSize: 12,
    color: '#666',
  },
  earnMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  earnIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  earnInfo: {
    flex: 1,
  },
  earnTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
  },
  earnDesc: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
  },
  paymentInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  paymentAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  paymentPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ff4458',
  },
  paymentMethods: {
    marginBottom: 20,
  },
  paymentMethodsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 10,
  },
  paymentMethod: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#f0f0f0',
  },
  paymentMethodActive: {
    borderColor: '#ff4458',
    backgroundColor: '#fff5f6',
  },
  paymentMethodName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  payButton: {
    backgroundColor: '#ff4458',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  payButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  cancelButton: {
    alignSelf: 'center',
    color: '#999',
    fontWeight: '500',
    fontSize: 14,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
