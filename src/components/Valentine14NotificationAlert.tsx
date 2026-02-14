/**
 * 🔥 VALENTINE NOTIFICATION ALERT COMPONENT
 * ════════════════════════════════════════════════════════════
 * 
 * Modal/Alert attractive para mostrar la notificación
 * del 14 de febrero en tiempo real
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
  Image,
  StatusBar,
} from 'react-native';
import LottieView from 'lottie-react-native';

// ════════════════════════════════════════════════════════════
// COMPONENTE: Valentine14NotificationAlert
// ════════════════════════════════════════════════════════════

interface Valentine14NotificationAlertProps {
  visible: boolean;
  onClose: () => void;
  onSubscribe: () => void;
  discount: number; // 50
  planName: string; // "Tanguito Oro"
}

export const Valentine14NotificationAlert: React.FC<
  Valentine14NotificationAlertProps
> = ({ visible, onClose, onSubscribe, discount, planName }) => {
  const [scaleAnim] = useState(new Animated.Value(0));
  const [opacityAnim] = useState(new Animated.Value(0));

  // Animación entrada
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.elastic(1)),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleSubscribe = () => {
    // Animación de exit + callback
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onSubscribe();
      onClose();
    });
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
    >
      <StatusBar barStyle="light-content" backgroundColor="rgba(0,0,0,0.8)" />

      {/* 🔲 OVERLAY - Fondo oscuro */}
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.overlayTouch}
          onPress={onClose}
          activeOpacity={0.8}
        />

        {/* 💌 CONTENEDOR PRINCIPAL - Card animado */}
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* ✨ FONDO CON GRADIENTE (emojis flotantes) */}
          <View style={styles.backgroundDecoration}>
            <Text style={styles.floatingEmoji1}>🏹</Text>
            <Text style={styles.floatingEmoji2}>💕</Text>
            <Text style={styles.floatingEmoji3}>🔥</Text>
            <Text style={styles.floatingEmoji4}>💘</Text>
          </View>

          {/* 🎯 HEADER - Título principal */}
          <View style={styles.header}>
            <Text style={styles.mainEmoji}>🏹</Text>
            <Text style={styles.title}>¡Cupido no espera!</Text>
            <Text style={styles.subtitle}>🔥 OFERTA ESPECIAL 🔥</Text>
          </View>

          {/* 💬 CUERPO - Mensaje */}
          <View style={styles.body}>
            <Text style={styles.message}>
              No pases este 14 solo. Tienes{' '}
              <Text style={styles.highlight}>5 nuevos Likes</Text> esperando.
            </Text>

            {/* 🎁 BENEFICIOS */}
            <View style={styles.benefitsBox}>
              <BenefitRow icon="👁️" text="5 nuevos Likes desbloqueados" />
              <BenefitRow icon="🎯" text="Conecta con gente compatible" />
              <BenefitRow icon="⭐" text="Mensajes sin límite" />
              <BenefitRow icon="🔔" text="Notificaciones prioritarias" />
            </View>

            {/* 💰 PRECIO Y DESCUENTO */}
            <View style={styles.priceSection}>
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{discount}%</Text>
                <Text style={styles.discountLabel}>DESCUENTO</Text>
              </View>

              <View style={styles.priceInfo}>
                <Text style={styles.planName}>{planName}</Text>
                <Text style={styles.priceOriginal}>
                  Precio original: $599 ARS
                </Text>
                <Text style={styles.priceFinal}>
                  Ahora: <Text style={styles.priceFinalNumber}>$299</Text> 💳
                </Text>
              </View>
            </View>

            {/* ⏰ TIMER - Válido solo hoy */}
            <View style={styles.timerBox}>
              <Text style={styles.timerText}>⏰ VÁLIDO SOLO HOY 14 de Feb</Text>
              <Text style={styles.timerSubtext}>Oferta expira a medianoche</Text>
            </View>
          </View>

          {/* 🔘 BOTONES - Acciones */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.subscribeButton}
              onPress={handleSubscribe}
              activeOpacity={0.85}
            >
              <Text style={styles.subscribeButtonText}>
                ❤️ DESBLOQUEAR AHORA
              </Text>
              <Text style={styles.subscribeButtonSubtext}>
                {discount}% de descuento
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.skipButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.skipButtonText}>Quizás después</Text>
            </TouchableOpacity>
          </View>

          {/* 🔐 SEGURIDAD - Badge */}
          <View style={styles.securityBadge}>
            <Text style={styles.securityEmoji}>🔒</Text>
            <Text style={styles.securityText}>Pago 100% seguro</Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

// ════════════════════════════════════════════════════════════
// COMPONENTE: Benefit Row
// ════════════════════════════════════════════════════════════

interface BenefitRowProps {
  icon: string;
  text: string;
}

const BenefitRow: React.FC<BenefitRowProps> = ({ icon, text }) => (
  <View style={styles.benefitRow}>
    <Text style={styles.benefitIcon}>{icon}</Text>
    <Text style={styles.benefitText}>{text}</Text>
  </View>
);

// ════════════════════════════════════════════════════════════
// ESTILOS
// ════════════════════════════════════════════════════════════

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  // 🔲 OVERLAY
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  overlayTouch: {
    ...StyleSheet.absoluteFillObject,
  },

  // 💌 CONTENEDOR
  container: {
    width: '100%',
    maxWidth: 350,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 15,
    shadowColor: '#FF1493',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 25,
    zIndex: 10,
  },

  backgroundDecoration: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
  },

  floatingEmoji1: {
    position: 'absolute',
    fontSize: 60,
    top: 10,
    right: 10,
    opacity: 0.3,
  },

  floatingEmoji2: {
    position: 'absolute',
    fontSize: 50,
    bottom: 80,
    left: 10,
    opacity: 0.2,
  },

  floatingEmoji3: {
    position: 'absolute',
    fontSize: 55,
    top: '50%',
    right: 5,
    opacity: 0.25,
  },

  floatingEmoji4: {
    position: 'absolute',
    fontSize: 45,
    bottom: 20,
    right: 20,
    opacity: 0.2,
  },

  // 🎯 HEADER
  header: {
    alignItems: 'center',
    paddingTop: 25,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: 'linear-gradient(135deg, #FF1493 0%, #FF69B4 100%)',
  },

  mainEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 14,
    color: '#FFD700',
    fontWeight: '600',
    letterSpacing: 1,
  },

  // 💬 CUERPO
  body: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },

  message: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    marginBottom: 15,
    fontWeight: '500',
  },

  highlight: {
    color: '#FF1493',
    fontWeight: 'bold',
    fontSize: 16,
  },

  // 🎁 BENEFICIOS
  benefitsBox: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
  },

  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  benefitIcon: {
    fontSize: 16,
    marginRight: 10,
    width: 25,
  },

  benefitText: {
    fontSize: 13,
    color: '#555',
    fontWeight: '500',
    flex: 1,
  },

  // 💰 PRECIO
  priceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FF69B4',
  },

  discountBadge: {
    backgroundColor: '#FF1493',
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  discountText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },

  discountLabel: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },

  priceInfo: {
    flex: 1,
  },

  planName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  priceOriginal: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
    marginTop: 2,
  },

  priceFinal: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },

  priceFinalNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF1493',
  },

  // ⏰ TIMER
  timerBox: {
    backgroundColor: '#FFF8DC',
    borderLeftWidth: 3,
    borderLeftColor: '#FFD700',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  timerText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FF8C00',
  },

  timerSubtext: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },

  // 🔘 FOOTER
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fafafa',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },

  subscribeButton: {
    backgroundColor: '#FF1493',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
    elevation: 5,
    shadowColor: '#FF1493',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },

  subscribeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },

  subscribeButtonSubtext: {
    fontSize: 11,
    color: '#FFD700',
    marginTop: 2,
  },

  skipButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },

  skipButtonText: {
    fontSize: 13,
    color: '#999',
    fontWeight: '500',
  },

  // 🔐 SEGURIDAD
  securityBadge: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#E8F5E9',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },

  securityEmoji: {
    fontSize: 12,
    marginRight: 5,
  },

  securityText: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '500',
  },
});

// ════════════════════════════════════════════════════════════
// USO EN TU APP
// ════════════════════════════════════════════════════════════

/**
 * En tu componente principal:
 * 
 * const [notificationVisible, setNotificationVisible] = useState(false);
 * 
 * return (
 *   <>
 *     <Valentine14NotificationAlert
 *       visible={notificationVisible}
 *       onClose={() => setNotificationVisible(false)}
 *       onSubscribe={() => {
 *         // Redirigir a SubscriptionScreen con descuento del 50%
 *         navigation.navigate('SubscriptionScreen', {
 *           selectedPlan: 'tanguito-oro',
 *           discount: 50,
 *           campaign: 'valentine14-2026'
 *         });
 *       }}
 *       discount={50}
 *       planName=\"Tanguito Oro\"
 *     />
 *   </>
 * );
 */
