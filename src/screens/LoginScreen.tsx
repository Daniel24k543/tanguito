import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Dimensions,
  Modal,
  Platform,
  StatusBar,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';

const { width, height } = Dimensions.get('window');

/**
 * ════════════════════════════════════════════════════
 * LOGIN SCREEN - PROFESIONAL CON DNI + T&C
 * ════════════════════════════════════════════════════
 * Autenticación Supabase + Verificación DNI
 */

export default function LoginScreen({ navigation }: any) {
  const { signIn, signUp, loading } = useAuth();
  
  // Modo: "login" o "register"
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dni, setDni] = useState('');
  const [fullName, setFullName] = useState('');
  const [acceptedTC, setAcceptedTC] = useState(false);
  const [termsVisible, setTermsVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /**
   * Validar DNI (básico: 8 dígitos para Perú)
   */
  const validateDni = (dniInput: string): boolean => {
    const dniRegex = /^\d{8}$/;
    return dniRegex.test(dniInput);
  };

  /**
   * Validar email
   */
  const validateEmail = (emailInput: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailInput);
  };

  /**
   * Manejar Login
   */
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Error', 'Email inválido');
      return;
    }

    setSubmitting(true);
    try {
      const success = await signIn(email, password);
      if (success) {
        // La navegación se manejará automáticamente en RootNavigator
        Alert.alert('Éxito', '¡Bienvenido a Tanguito!');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo iniciar sesión');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Manejar Registro
   */
  const handleRegister = async () => {
    // Validaciones
    if (!email.trim() || !password.trim() || !fullName.trim() || !dni.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Error', 'Email inválido');
      return;
    }

    if (!validateDni(dni)) {
      Alert.alert('Error', 'DNI debe tener 8 dígitos');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    if (!acceptedTC) {
      Alert.alert('Error', 'Debes aceptar los Términos y Condiciones');
      return;
    }

    setSubmitting(true);
    try {
      // Registrar usuario
      const success = await signUp(email, password);
      
      if (success) {
        // Guardar datos adicionales (DNI, nombre completo)
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          await supabase
            .from('profiles')
            .update({
              display_name: fullName,
              dni_number: dni,
              is_dni_verified: true,
              updated_at: new Date().toISOString(),
            })
            .eq('id', user.id);

          Alert.alert('Éxito', '¡Cuenta creada! Inicia sesión para continuar');
          setMode('login');
          setPassword('');
          setConfirmPassword('');
          setDni('');
          setFullName('');
          setAcceptedTC(false);
        }
      }
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'No se pudo registrar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* LOGO */}
        <View style={styles.logoContainer}>
          <Text style={styles.appName}>💘 Tanguito</Text>
          <Text style={styles.tagline}>Tu aventura amorosa comienza aquí</Text>
        </View>

        {/* TABS: LOGIN / REGISTER */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, mode === 'login' && styles.activeTab]}
            onPress={() => setMode('login')}
          >
            <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>
              Iniciar Sesión
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, mode === 'register' && styles.activeTab]}
            onPress={() => setMode('register')}
          >
            <Text style={[styles.tabText, mode === 'register' && styles.activeTabText]}>
              Registrarse
            </Text>
          </TouchableOpacity>
        </View>

        {/* FORMULARIO */}
        <View style={styles.formContainer}>
          {/* EMAIL */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>📧 Email</Text>
            <TextInput
              style={styles.input}
              placeholder="tu@email.com"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              editable={!submitting}
              autoCapitalize="none"
            />
          </View>

          {/* NOMBRE COMPLETO (solo en registro) */}
          {mode === 'register' && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>👤 Nombre Completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Tu nombre completo"
                placeholderTextColor="#999"
                value={fullName}
                onChangeText={setFullName}
                editable={!submitting}
              />
            </View>
          )}

          {/* DNI (solo en registro) */}
          {mode === 'register' && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>🆔 DNI (8 dígitos)</Text>
              <TextInput
                style={styles.input}
                placeholder="12345678"
                placeholderTextColor="#999"
                value={dni}
                onChangeText={(text) => setDni(text.replace(/[^\d]/g, '').slice(0, 8))}
                keyboardType="numeric"
                editable={!submitting}
              />
              {dni.length > 0 && (
                <Text style={[styles.helperText, validateDni(dni) ? styles.successText : styles.errorText]}>
                  {validateDni(dni) ? '✅ DNI válido' : '❌ Debe tener 8 dígitos'}
                </Text>
              )}
            </View>
          )}

          {/* CONTRASEÑA */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>🔒 Contraseña</Text>
            <TextInput
              style={styles.input}
              placeholder="Min. 6 caracteres"
              placeholderTextColor="#999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!submitting}
            />
          </View>

          {/* CONFIRMAR CONTRASEÑA (solo en registro) */}
          {mode === 'register' && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>🔒 Confirmar Contraseña</Text>
              <TextInput
                style={styles.input}
                placeholder="Repite tu contraseña"
                placeholderTextColor="#999"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                editable={!submitting}
              />
              {confirmPassword.length > 0 && (
                <Text style={[styles.helperText, password === confirmPassword ? styles.successText : styles.errorText]}>
                  {password === confirmPassword ? '✅ Coinciden' : '❌ No coinciden'}
                </Text>
              )}
            </View>
          )}

          {/* TÉRMINOS Y CONDICIONES (solo en registro) */}
          {mode === 'register' && (
            <View style={styles.tcContainer}>
              <TouchableOpacity
                style={[styles.checkbox, acceptedTC && styles.checkedBox]}
                onPress={() => setAcceptedTC(!acceptedTC)}
              >
                {acceptedTC && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
              <View style={styles.tcTextContainer}>
                <Text style={styles.tcText}>Acepto los </Text>
                <TouchableOpacity onPress={() => setTermsVisible(true)}>
                  <Text style={styles.tcLink}>Términos y Condiciones</Text>
                </TouchableOpacity>
                <Text style={styles.tcText}> y la Política de Privacidad</Text>
              </View>
            </View>
          )}

          {/* BOTÓN PRINCIPAL */}
          <TouchableOpacity
            style={[
              styles.button,
              !acceptedTC && mode === 'register' && styles.disabledButton,
            ]}
            onPress={mode === 'login' ? handleLogin : handleRegister}
            disabled={submitting || (!acceptedTC && mode === 'register')}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {mode === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
              </Text>
            )}
          </TouchableOpacity>

          {/* SWITCH MODE */}
          <View style={styles.switchContainer}>
            <Text style={styles.switchText}>
              {mode === 'login'
                ? '¿No tienes cuenta? '
                : '¿Ya tienes cuenta? '}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                // Limpiar campos
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                setDni('');
                setFullName('');
                setAcceptedTC(false);
              }}
            >
              <Text style={styles.switchLink}>
                {mode === 'login' ? 'Regístrate' : 'Inicia sesión'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* MODAL: TÉRMINOS Y CONDICIONES */}
      <Modal
        visible={termsVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setTermsVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setTermsVisible(false)}
            >
              <Text style={styles.closeButtonText}>✕ Cerrar</Text>
            </TouchableOpacity>

            <ScrollView style={styles.termsScroll}>
              <Text style={styles.termsTitle}>📋 Términos y Condiciones</Text>

              <Text style={styles.termsText}>
                **1. Aceptación de los Términos**{'\n\n'}
                Al usar Tanguito, aceptas estos términos y condiciones. Si no estás de acuerdo, no uses la plataforma.
                {'\n\n'}

                **2. Verificación de Identidad**{'\n\n'}
                Para registrarte, debes proporcionar un DNI válido. Nos comprometemos a proteger tus datos personales conforme a la ley.
                {'\n\n'}

                **3. Conducta del Usuario**{'\n\n'}
                - No uses Tanguito para catfishing, estafas o contenido ofensivo
                - Respeta la privacidad y seguridad de otros usuarios
                - No compartas datos de otros usuarios
                {'\n\n'}

                **4. Responsabilidad**{'\n\n'}
                Tanguito no es responsable de encuentros offline ni transacciones entre usuarios. Conoce gente con seguridad.
                {'\n\n'}

                **5. Política de Privacidad**{'\n\n'}
                Tu información está protegida. No compartimos tu DNI ni datos sensibles con terceros.
                {'\n\n'}

                **6. Cambios en los Términos**{'\n\n'}
                Nos reservamos el derecho de actualizar estos términos. Te notificaremos de cambios importantes.
                {'\n\n'}

                **7. Contacto**{'\n\n'}
                Para preguntas, contacta: soporte@tanguito.app
              </Text>
            </ScrollView>

            <TouchableOpacity
              style={styles.agreeButton}
              onPress={() => {
                setAcceptedTC(true);
                setTermsVisible(false);
              }}
            >
              <Text style={styles.agreeButtonText}>✓ Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    backgroundColor: '#1a1a2e',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  logoContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  appName: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF1493',
    marginBottom: 10,
  },
  tagline: {
    fontSize: 14,
    color: '#ccc',
    fontStyle: 'italic',
  },
  tabContainer: {
    flexDirection: 'row',
    marginVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#FF1493',
  },
  tabText: {
    fontSize: 14,
    color: '#999',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FF1493',
  },
  formContainer: {
    marginTop: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: '#FF1493',
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    backgroundColor: 'rgba(255, 20, 147, 0.1)',
    borderWidth: 1,
    borderColor: '#FF1493',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 14,
  },
  helperText: {
    fontSize: 11,
    marginTop: 4,
  },
  successText: {
    color: '#4ade80',
  },
  errorText: {
    color: '#ef4444',
  },
  tcContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FF1493',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedBox: {
    backgroundColor: '#FF1493',
  },
  checkmark: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  tcTextContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
  },
  tcText: {
    fontSize: 12,
    color: '#ccc',
  },
  tcLink: {
    fontSize: 12,
    color: '#FF1493',
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#FF1493',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  switchText: {
    color: '#999',
    fontSize: 13,
  },
  switchLink: {
    color: '#FF1493',
    fontWeight: '700',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#16213e',
    paddingTop: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.85,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  closeButton: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
  },
  closeButtonText: {
    color: '#FF1493',
    fontWeight: '700',
    fontSize: 14,
  },
  termsScroll: {
    marginVertical: 15,
  },
  termsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF1493',
    marginBottom: 15,
  },
  termsText: {
    fontSize: 12,
    color: '#ccc',
    lineHeight: 20,
    marginBottom: 15,
  },
  agreeButton: {
    backgroundColor: '#FF1493',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  agreeButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
