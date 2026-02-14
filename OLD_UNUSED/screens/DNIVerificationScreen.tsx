import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';

export const DNIVerificationScreen = ({ navigation }: any) => {
  const { user, setUser } = useAuthStore();
  const [dniNumber, setDniNumber] = useState('');
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickImage = async (side: 'front' | 'back') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      if (side === 'front') {
        setFrontImage(result.assets[0].uri);
      } else {
        setBackImage(result.assets[0].uri);
      }
    }
  };

  const handleVerify = async () => {
    if (!dniNumber || !frontImage || !backImage) {
      setError('Por favor completa todos los campos');
      return;
    }

    if (dniNumber.length < 8) {
      setError('DNI inválido');
      return;
    }

    setLoading(true);
    try {
      await userService.verifyDNI(user?.id!, dniNumber);
      setUser({ ...user!, dniVerified: true, dniNumber });
      navigation.replace('EditProfileScreen');
    } catch (err: any) {
      setError(err.message || 'Error en verificación');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    navigation.replace('EditProfileScreen');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Verificación de identidad</Text>
        <Text style={styles.subtitle}>Para mayor seguridad, verifica tu identidad</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Número de DNI</Text>
        <TextInput
          style={styles.input}
          placeholder="12345678"
          value={dniNumber}
          onChangeText={setDniNumber}
          keyboardType="numeric"
          maxLength={10}
        />

        <Text style={styles.sectionTitle}>Foto frontal del DNI</Text>
        <TouchableOpacity
          style={[styles.imageButton, frontImage && styles.imageButtonActive]}
          onPress={() => pickImage('front')}
        >
          {frontImage ? (
            <Image source={{ uri: frontImage }} style={styles.imagePreview} />
          ) : (
            <Text style={styles.buttonText}>📷 Cargar foto frontal</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Foto posterior del DNI</Text>
        <TouchableOpacity
          style={[styles.imageButton, backImage && styles.imageButtonActive]}
          onPress={() => pickImage('back')}
        >
          {backImage ? (
            <Image source={{ uri: backImage }} style={styles.imagePreview} />
          ) : (
            <Text style={styles.buttonText}>📷 Cargar foto posterior</Text>
          )}
        </TouchableOpacity>

        {error && <Text style={styles.error}>{error}</Text>}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={handleSkip}
          disabled={loading}
        >
          <Text style={styles.buttonTextSecondary}>Saltar por ahora</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonPrimary, loading && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonTextPrimary}>Verificar</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },
  header: {
    marginTop: 40,
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  content: {
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 20,
    backgroundColor: '#fafafa',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 10,
    marginTop: 16,
  },
  imageButton: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: '#fafafa',
  },
  imageButtonActive: {
    borderColor: '#ff4458',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 14,
    color: '#666',
  },
  error: {
    color: '#ff4458',
    fontSize: 14,
    marginTop: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#ff4458',
  },
  buttonSecondary: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  buttonTextPrimary: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
