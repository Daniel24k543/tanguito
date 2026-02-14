import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import mercadoPagoPeruService from '../services/mercadoPagoPeruService';

/**
 * ════════════════════════════════════════════════════
 * PANTALLA DE ÉXITO - Pago completado
 * ════════════════════════════════════════════════════
 * El usuario llegará aquí después de pagar en MP
 * El webhook ya activó el premium
 */
export function PaymentSuccessScreen({ navigation }: any) {
  const { user, userProfile, loadUserProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [premiumInfo, setPremiumInfo] = useState<any>(null);

  useEffect(() => {
    loadPaymentSuccess();
  }, []);

  const loadPaymentSuccess = async () => {
    try {
      // Recargar perfil para actualizar coins y premium status
      if (user?.id) {
        await loadUserProfile?.(user.id);
        
        // Obtener info de premium
        const premium = await mercadoPagoPeruService.getPremiumStatus(user.id);
        setPremiumInfo(premium);
      }
    } catch (error) {
      console.error('Error en PaymentSuccessScreen:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    navigation.navigate('Home');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF1493" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ÍCONO DE ÉXITO */}
      <View style={styles.successIcon}>
        <Text style={styles.iconText}>🎉</Text>
      </View>

      {/* TÍTULO */}
      <Text style={styles.title}>¡Pago Completado!</Text>

      {/* DESCRIPCIÓN */}
      <Text style={styles.subtitle}>
        Tu suscripción premium ha sido activada correctamente
      </Text>

      {/* TARJETA DE INFORMACIÓN */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Estado Premium:</Text>
          <Text style={styles.infoValue}>✅ Activo</Text>
        </View>

        {premiumInfo?.expiresAt && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Expira:</Text>
            <Text style={styles.infoValue}>
              {new Date(premiumInfo.expiresAt).toLocaleDateString('es-PE')}
            </Text>
          </View>
        )}

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Coins Totales:</Text>
          <Text style={styles.infoValue}>{userProfile?.coins_balance || 0}✨</Text>
        </View>
      </View>

      {/* BENEFICIOS DESBLOQUEADOS */}
      <View style={styles.benefitsSection}>
        <Text style={styles.benefitsTitle}>Beneficios Desbloqueados</Text>
        
        <View style={styles.benefitRow}>
          <Text style={styles.benefitIcon}>👀</Text>
          <Text style={styles.benefitText}>Ver quién te likea</Text>
        </View>

        <View style={styles.benefitRow}>
          <Text style={styles.benefitIcon}>❤️</Text>
          <Text style={styles.benefitText}>Likes sin límite (según plan)</Text>
        </View>

        <View style={styles.benefitRow}>
          <Text style={styles.benefitIcon}>💬</Text>
          <Text style={styles.benefitText}>Mensajes premium</Text>
        </View>

        <View style={styles.benefitRow}>
          <Text style={styles.benefitIcon}>🎁</Text>
          <Text style={styles.benefitText}>400 coins extras</Text>
        </View>
      </View>

      {/* PRÓXIMOS PASOS */}
      <View style={styles.nextStepsSection}>
        <Text style={styles.nextStepsTitle}>Próximos Pasos</Text>
        <Text style={styles.nextStepsText}>
          1. Regresa a la pantalla de inicio{'\n'}
          2. Comienza a conocer perfiles premium{'\n'}
          3. Disfruta de todas las funciones exclusivas
        </Text>
      </View>

      {/* BOTÓN CONTINUAR */}
      <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
        <Text style={styles.continueButtonText}>Comenzar a Usar Premium</Text>
      </TouchableOpacity>

      {/* FOOTER */}
      <Text style={styles.footer}>
        Tu transacción es segura y encriptada por Mercado Pago
      </Text>
    </ScrollView>
  );
}

/**
 * ════════════════════════════════════════════════════
 * PANTALLA DE FALLO - Pago rechazado
 * ════════════════════════════════════════════════════
 */
export function PaymentFailureScreen({ navigation }: any) {
  const handleRetry = () => {
    navigation.navigate('SubscriptionScreen');
  };

  const handleGoHome = () => {
    navigation.navigate('Home');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ÍCONO DE ERROR */}
      <View style={styles.errorIcon}>
        <Text style={styles.iconText}>❌</Text>
      </View>

      {/* TÍTULO */}
      <Text style={styles.errorTitle}>Pago Rechazado</Text>

      {/* DESCRIPCIÓN */}
      <Text style={styles.subtitle}>
        No se pudo procesar tu pago. Por favor intenta de nuevo.
      </Text>

      {/* POSIBLES RAZONES */}
      <View style={styles.reasonsSection}>
        <Text style={styles.reasonsTitle}>Posibles Razones:</Text>
        
        <View style={styles.reasonRow}>
          <Text style={styles.reasonBullet}>•</Text>
          <Text style={styles.reasonText}>Fondos insuficientes</Text>
        </View>

        <View style={styles.reasonRow}>
          <Text style={styles.reasonBullet}>•</Text>
          <Text style={styles.reasonText}>Tarjeta vencida</Text>
        </View>

        <View style={styles.reasonRow}>
          <Text style={styles.reasonBullet}>•</Text>
          <Text style={styles.reasonText}>Datos incorrectos</Text>
        </View>

        <View style={styles.reasonRow}>
          <Text style={styles.reasonBullet}>•</Text>
          <Text style={styles.reasonText}>Conexión de red inestable</Text>
        </View>
      </View>

      {/* RECOMENDACIONES */}
      <View style={styles.recommendationsSection}>
        <Text style={styles.recommendationsTitle}>Recomendaciones:</Text>
        <Text style={styles.recommendationsText}>
          ✓ Verifica la información de tu tarjeta{'\n'}
          ✓ Asegúrate de tener fondos suficientes{'\n'}
          ✓ Intenta con otro método de pago{'\n'}
          ✓ Contacta a Mercado Pago si persiste el problema
        </Text>
      </View>

      {/* BOTONES */}
      <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
        <Text style={styles.retryButtonText}>Intentar de Nuevo</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={handleGoHome}>
        <Text style={styles.secondaryButtonText}>Volver al Inicio</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/**
 * ════════════════════════════════════════════════════
 * PANTALLA DE PENDIENTE - Pago en proceso
 * ════════════════════════════════════════════════════
 */
export function PaymentPendingScreen({ navigation }: any) {
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          navigation.navigate('Home');
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigation]);

  const handleSkip = () => {
    navigation.navigate('Home');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ÍCONO DE ESPERA */}
      <View style={styles.pendingIcon}>
        <ActivityIndicator size="large" color="#FF1493" />
      </View>

      {/* TÍTULO */}
      <Text style={styles.pendingTitle}>Procesando Pago...</Text>

      {/* DESCRIPCIÓN */}
      <Text style={styles.subtitle}>
        Tu pago está siendo validado por Mercado Pago. Esto puede tomar unos momentos.
      </Text>

      {/* INFORMACIÓN IMPORTANTE */}
      <View style={styles.importantSection}>
        <Text style={styles.importantTitle}>⚠️ Información Importante:</Text>
        <Text style={styles.importantText}>
          • NO cierres esta pantalla ni la app{'\n'}
          • NO hagas múltiples pagos{'\n'}
          • Serás redirigido automáticamente{'\n'}
          • Tu premium se activará cuando se confirme el pago
        </Text>
      </View>

      {/* CONTADOR */}
      <View style={styles.counterSection}>
        <Text style={styles.counterText}>Redirigiendo en {seconds}s...</Text>
      </View>

      {/* BOTÓN SALTAR */}
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipButtonText}>Ir al Inicio Ahora</Text>
      </TouchableOpacity>

      {/* AYUDA */}
      <Text style={styles.helpText}>
        ¿Tu pago no fue procesado? Intenta de nuevo en la pantalla de suscripción.
      </Text>
    </ScrollView>
  );
}

// ════════════════════════════════════════════════════
// ESTILOS COMPARTIDOS
// ════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  content: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
    minHeight: '100%',
  },

  // ──────────────────────────────────────────────────
  // SUCCESS SCREEN
  // ──────────────────────────────────────────────────
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F8F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  errorIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FADBD8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  pendingIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FCF3CF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  iconText: {
    fontSize: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#06D6A0',
    marginBottom: 8,
    textAlign: 'center',
  },

  errorTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#E74C3C',
    marginBottom: 8,
    textAlign: 'center',
  },

  pendingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF1493',
    marginBottom: 8,
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },

  infoCard: {
    width: '100%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#06D6A0',
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },

  infoLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },

  infoValue: {
    fontSize: 12,
    color: '#333',
    fontWeight: 'bold',
  },

  benefitsSection: {
    width: '100%',
    backgroundColor: '#FFF8DC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },

  benefitsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF1493',
    marginBottom: 12,
  },

  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  benefitIcon: {
    fontSize: 20,
    marginRight: 10,
  },

  benefitText: {
    fontSize: 12,
    color: '#333',
  },

  nextStepsSection: {
    width: '100%',
    backgroundColor: '#E8F4F8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },

  nextStepsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0099CC',
    marginBottom: 8,
  },

  nextStepsText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 18,
  },

  continueButton: {
    width: '100%',
    backgroundColor: '#06D6A0',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },

  continueButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // ──────────────────────────────────────────────────
  // FAILURE SCREEN
  // ──────────────────────────────────────────────────
  reasonsSection: {
    width: '100%',
    backgroundColor: '#FADBD8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  reasonsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#C0392B',
    marginBottom: 10,
  },

  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  reasonBullet: {
    fontSize: 16,
    color: '#E74C3C',
    marginRight: 8,
    fontWeight: 'bold',
  },

  reasonText: {
    fontSize: 12,
    color: '#333',
  },

  recommendationsSection: {
    width: '100%',
    backgroundColor: '#EBF5FB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },

  recommendationsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0099CC',
    marginBottom: 8,
  },

  recommendationsText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 18,
  },

  retryButton: {
    width: '100%',
    backgroundColor: '#FF1493',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },

  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },

  secondaryButton: {
    width: '100%',
    backgroundColor: '#F0F0F0',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },

  secondaryButtonText: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // ──────────────────────────────────────────────────
  // PENDING SCREEN
  // ──────────────────────────────────────────────────
  importantSection: {
    width: '100%',
    backgroundColor: '#FEF5E7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#F39C12',
  },

  importantTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D68910',
    marginBottom: 8,
  },

  importantText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 18,
  },

  counterSection: {
    marginBottom: 24,
  },

  counterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF1493',
  },

  skipButton: {
    width: '100%',
    backgroundColor: '#FF1493',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },

  skipButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },

  helpText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 12,
  },

  footer: {
    fontSize: 11,
    color: '#BBB',
    textAlign: 'center',
    marginTop: 30,
  },
});
