import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Share,
  Clipboard,
  Alert,
} from 'react-native';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';

export const ReferidosScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [copied, setCopied] = useState(false);
  const [isVerified, setIsVerified] = useState(user?.dniVerified || false);

  const referralCode = user?.referralCode || 'REF_XXXXX';
  const referralLink = `https://tanguito.app/register?ref=${referralCode}`;
  const referralCount = user?.referralCount || 0;

  const handleCopyLink = async () => {
    if (!isVerified) {
      Alert.alert('Verifica tu identidad', 'Debes verificar tu DNI para usar referidos');
      return;
    }

    await Clipboard.setString(referralLink);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleShareLink = async () => {
    if (!isVerified) {
      Alert.alert('Verifica tu identidad', 'Debes verificar tu DNI para compartir');
      return;
    }

    try {
      await Share.share({
        message: `Únete a Tanguito, la app de citas con sorteos y comunidades. Usa mi código de referencia: ${referralCode}`,
        url: referralLink,
        title: 'Únete a Tanguito',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleInviteWhatsApp = () => {
    if (!isVerified) {
      Alert.alert('Verifica tu identidad', 'Debes verificar tu DNI para invitar');
      return;
    }

    const message = encodeURIComponent(
      `Hola, te invito a Tanguito, la app de citas con sorteos y premios fantásticos. Usa mi código: ${referralCode} y obtén 50 monedas gratis. ${referralLink}`
    );

    // En una app real, aquí abrirías WhatsApp
    Share.share({
      message,
      title: 'Invitar a WhatsApp',
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Programa de referidos</Text>
        <Text style={styles.subtitle}>Gana monedas invitando amigos</Text>
      </View>

      {!isVerified && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            ⚠️ Verifica tu identidad para usar referidos y ganar monedas
          </Text>
        </View>
      )}

      <View style={styles.statsSection}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{referralCount}</Text>
          <Text style={styles.statLabel}>Amigos invitados</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{referralCount * 100}</Text>
          <Text style={styles.statLabel}>Monedas ganadas</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{referralCount > 0 ? '50+' : '0'}</Text>
          <Text style={styles.statLabel}>Bonus totales</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tu código de referencia</Text>
        <View style={styles.referralCodeBox}>
          <Text style={styles.referralCodeLabel}>Código único</Text>
          <Text style={styles.referralCode}>{referralCode}</Text>
          <TouchableOpacity
            style={styles.copyButton}
            onPress={handleCopyLink}
            disabled={!isVerified}
          >
            <Text style={styles.copyButtonText}>
              {copied ? '✓ Copiado' : 'Copiar código'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.linkBox}>
          <Text style={styles.linkLabel}>Tu enlace de referencia</Text>
          <TextInput
            style={styles.linkInput}
            value={referralLink}
            editable={false}
            selectTextOnFocus={true}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Invita a tus amigos</Text>

        <TouchableOpacity
          style={[styles.inviteButton, !isVerified && styles.buttonDisabled]}
          onPress={handleShareLink}
          disabled={!isVerified}
        >
          <Text style={styles.inviteButtonIcon}>📤</Text>
          <View style={styles.inviteButtonContent}>
            <Text style={styles.inviteButtonTitle}>Compartir en redes</Text>
            <Text style={styles.inviteButtonDesc}>
              Comparte por WhatsApp, email, Instagram...
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.inviteButton, !isVerified && styles.buttonDisabled]}
          onPress={handleInviteWhatsApp}
          disabled={!isVerified}
        >
          <Text style={styles.inviteButtonIcon}>💬</Text>
          <View style={styles.inviteButtonContent}>
            <Text style={styles.inviteButtonTitle}>Invitar por WhatsApp</Text>
            <Text style={styles.inviteButtonDesc}>
              Envía tu enlace directamente en WhatsApp
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.inviteButton, !isVerified && styles.buttonDisabled]}
          onPress={handleCopyLink}
          disabled={!isVerified}
        >
          <Text style={styles.inviteButtonIcon}>📋</Text>
          <View style={styles.inviteButtonContent}>
            <Text style={styles.inviteButtonTitle}>Copiar enlace</Text>
            <Text style={styles.inviteButtonDesc}>
              Pega el enlace donde quieras
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cómo funciona</Text>

        <View style={styles.stepCard}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>1</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Comparte tu código</Text>
            <Text style={styles.stepDesc}>
              Invita a tus amigos usando tu código único
            </Text>
          </View>
        </View>

        <View style={styles.stepCard}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>2</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Amigos se registran</Text>
            <Text style={styles.stepDesc}>
              Tu amigo usa tu código en el registro
            </Text>
          </View>
        </View>

        <View style={styles.stepCard}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>3</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>¡Ambos ganan!</Text>
            <Text style={styles.stepDesc}>
              Tú: +100 monedas, Tu amigo: +50 monedas
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.bonusBox}>
          <Text style={styles.bonusIcon}>🎁</Text>
          <Text style={styles.bonusTitle}>Bonus de referidos</Text>
          <Text style={styles.bonusText}>
            Cada referido exitoso te da 100 monedas
          </Text>
          <Text style={styles.bonusText}>
            Tu amigo recibe 50 monedas gratis
          </Text>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.bonusButton} onPress={handleShareLink}>
            <Text style={styles.bonusButtonText}>Comenzar a referir</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  statsSection: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ff4458',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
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
  referralCodeBox: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  referralCodeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  referralCode: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ff4458',
    marginBottom: 12,
    letterSpacing: 2,
  },
  copyButton: {
    backgroundColor: '#ff4458',
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 6,
  },
  copyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  linkBox: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  linkLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  linkInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    color: '#666',
  },
  inviteButton: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  inviteButtonIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  inviteButtonContent: {
    flex: 1,
  },
  inviteButtonTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  inviteButtonDesc: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 14,
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ff4458',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 12,
    color: '#999',
  },
  bonusBox: {
    backgroundColor: '#fff5f6',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ff4458',
  },
  bonusIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  bonusTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  bonusText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    width: '100%',
    marginVertical: 12,
  },
  bonusButton: {
    backgroundColor: '#ff4458',
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 8,
  },
  bonusButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
