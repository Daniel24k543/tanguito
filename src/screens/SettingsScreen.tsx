import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';

export const SettingsScreen = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [privacyPublic, setPrivacyPublic] = useState(false);

  const handleChangePassword = async () => {
    // Implementar cambio de contraseña
    Alert.alert('Se abriría formulario de cambio de contraseña');
    setShowPasswordModal(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que deseas cerrar sesión?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Cerrar sesión',
          onPress: async () => {
            try {
              await authService.logout();
              logout();
              navigation.navigate('Auth');
            } catch (error) {
              Alert.alert('Error', 'No se pudo cerrar sesión');
            }
          },
        },
      ]
    );
  };

  const handleDeactivateAccount = () => {
    setShowDeactivateModal(true);
  };

  const confirmDeactivate = async () => {
    setLoading(true);
    try {
      // Implementar desactivación de cuenta
      await userService.updateProfile(user?.id!, { active: false });
      logout();
      navigation.navigate('Auth');
      Alert.alert('Éxito', 'Tu cuenta ha sido desactivada');
    } catch (error) {
      Alert.alert('Error', 'No se pudo desactivar la cuenta');
    } finally {
      setLoading(false);
      setShowDeactivateModal(false);
    }
  };

  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (deleteConfirm !== 'ELIMINAR') {
      Alert.alert('Error', 'Escribe ELIMINAR para confirmar');
      return;
    }

    setLoading(true);
    try {
      // Implementar eliminación de cuenta
      Alert.alert(
        'Cuenta eliminada',
        'Tu cuenta ha sido eliminada permanentemente'
      );
      logout();
      navigation.navigate('Auth');
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar la cuenta');
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setDeleteConfirm('');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Configuración</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cuenta</Text>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Email</Text>
            <Text style={styles.settingValue}>{user?.email}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Nombre</Text>
            <Text style={styles.settingValue}>{user?.fullName}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => navigation.navigate('EditProfile')}
        >
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Editar perfil</Text>
            <Text style={styles.settingDesc}>Actualiza tu información</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowPasswordModal(true)}
        >
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Cambiar contraseña</Text>
            <Text style={styles.settingDesc}>Actualiza tu contraseña</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacidad y notificaciones</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Notificaciones</Text>
            <Text style={styles.settingDesc}>Recibe alertas de matches</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#e0e0e0', true: '#ffb3bd' }}
            thumbColor={notificationsEnabled ? '#ff4458' : '#f0f0f0'}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Ubicación</Text>
            <Text style={styles.settingDesc}>Permitir ubicación para matches</Text>
          </View>
          <Switch
            value={locationEnabled}
            onValueChange={setLocationEnabled}
            trackColor={{ false: '#e0e0e0', true: '#ffb3bd' }}
            thumbColor={locationEnabled ? '#ff4458' : '#f0f0f0'}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Perfil público</Text>
            <Text style={styles.settingDesc}>Otros usuarios ven tu perfil</Text>
          </View>
          <Switch
            value={privacyPublic}
            onValueChange={setPrivacyPublic}
            trackColor={{ false: '#e0e0e0', true: '#ffb3bd' }}
            thumbColor={privacyPublic ? '#ff4458' : '#f0f0f0'}
          />
        </View>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowPrivacyModal(true)}
        >
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Términos y privacidad</Text>
            <Text style={styles.settingDesc}>Lee nuestras políticas</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Seguridad</Text>

        <View style={styles.securityInfo}>
          <View style={styles.securityBadge}>
            <Text style={styles.securityIcon}>✓</Text>
          </View>
          <View style={styles.securityContent}>
            <Text style={styles.securityTitle}>
              {user?.dniVerified ? 'Identidad verificada' : 'Identidad no verificada'}
            </Text>
            <Text style={styles.securityDesc}>
              {user?.dniVerified
                ? 'Tu identidad ha sido verificada'
                : 'Verifica tu DNI para mayor seguridad'}
            </Text>
          </View>
        </View>

        <View style={styles.securityInfo}>
          <View style={[styles.securityBadge, styles.premiumBadge]}>
            <Text style={styles.securityIcon}>⭐</Text>
          </View>
          <View style={styles.securityContent}>
            <Text style={styles.securityTitle}>
              {user?.isPremium ? 'Premium activo' : 'Usuario gratuito'}
            </Text>
            <Text style={styles.securityDesc}>
              {user?.isPremium
                ? 'Disfruta de todas las funciones'
                : 'Suscríbete para desbloquear funciones premium'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Peligrosa zona</Text>
        <Text style={styles.warningNote}>
          Estas acciones son permanentes y no se pueden deshacer
        </Text>

        <TouchableOpacity
          style={[styles.dangerButton, styles.deactivateButton]}
          onPress={handleDeactivateAccount}
        >
          <Text style={styles.dangerButtonText}>Desactivar cuenta</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.dangerButton, styles.deleteButton]}
          onPress={handleDeleteAccount}
        >
          <Text style={styles.dangerButtonText}>Eliminar cuenta permanentemente</Text>
        </TouchableOpacity>
      </View>

      {/* Modal de cambio de contraseña */}
      <Modal visible={showPasswordModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cambiar contraseña</Text>
              <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Contraseña actual</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                secureTextEntry
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Nueva contraseña</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                secureTextEntry
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Confirmar contraseña</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleChangePassword}
            >
              <Text style={styles.modalButtonText}>Cambiar contraseña</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal de desactivar cuenta */}
      <Modal visible={showDeactivateModal} animationType="fade" transparent>
        <View style={styles.alertOverlay}>
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>Desactivar cuenta</Text>
            <Text style={styles.alertMessage}>
              Tu cuenta será desactivada. Puedes reactivarla en cualquier momento
              volviendo a iniciar sesión.
            </Text>

            <TouchableOpacity
              style={[styles.alertButton, styles.alertButtonCancel]}
              onPress={() => setShowDeactivateModal(false)}
              disabled={loading}
            >
              <Text style={styles.alertButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.alertButton, styles.alertButtonDanger, loading && styles.buttonLoading]}
              onPress={confirmDeactivate}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.alertButtonTextDanger}>Desactivar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal de eliminar cuenta */}
      <Modal visible={showDeleteModal} animationType="fade" transparent>
        <View style={styles.alertOverlay}>
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>Eliminar cuenta permanentemente</Text>
            <Text style={styles.alertMessage}>
              Esta acción no se puede deshacer. Todos tus datos serán eliminados.
            </Text>
            <Text style={styles.alertWarning}>
              Escribe ELIMINAR para confirmar:
            </Text>

            <TextInput
              style={styles.input}
              placeholder="ELIMINAR"
              value={deleteConfirm}
              onChangeText={setDeleteConfirm}
              maxLength={8}
            />

            <TouchableOpacity
              style={[styles.alertButton, styles.alertButtonCancel]}
              onPress={() => {
                setShowDeleteModal(false);
                setDeleteConfirm('');
              }}
              disabled={loading}
            >
              <Text style={styles.alertButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.alertButton,
                styles.alertButtonDanger,
                (deleteConfirm !== 'ELIMINAR' || loading) && styles.buttonLoading,
              ]}
              onPress={confirmDelete}
              disabled={deleteConfirm !== 'ELIMINAR' || loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.alertButtonTextDanger}>Eliminar permanentemente</Text>
              )}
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
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 12,
    color: '#999',
  },
  settingDesc: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  arrow: {
    fontSize: 18,
    color: '#ccc',
  },
  securityInfo: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  securityBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#4caf50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  premiumBadge: {
    backgroundColor: '#ffa500',
  },
  securityIcon: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  securityContent: {
    flex: 1,
  },
  securityTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
  },
  securityDesc: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#000',
    fontWeight: '600',
    fontSize: 14,
  },
  warningNote: {
    fontSize: 12,
    color: '#ff4458',
    marginBottom: 12,
    fontWeight: '500',
  },
  dangerButton: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  deactivateButton: {
    backgroundColor: '#fff3cd',
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  deleteButton: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#ff4458',
  },
  dangerButtonText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#d32f2f',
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
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
  },
  formGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#fafafa',
  },
  modalButton: {
    backgroundColor: '#ff4458',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '85%',
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  alertMessage: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
    lineHeight: 19,
  },
  alertWarning: {
    fontSize: 12,
    color: '#ff4458',
    fontWeight: '600',
    marginBottom: 8,
  },
  alertButton: {
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  alertButtonCancel: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  alertButtonDanger: {
    backgroundColor: '#ff4458',
  },
  alertButtonText: {
    color: '#000',
    fontWeight: '600',
    fontSize: 14,
  },
  alertButtonTextDanger: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonLoading: {
    opacity: 0.5,
  },
});
