import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  TextInput,
  Image,
} from 'react-native';
import { grupoService } from '../services/grupoService';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { Grupo } from '../types';
import * as ImagePicker from 'expo-image-picker';

export const ComunidadesScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const { userGroups, addUserToGroup, removeUserFromGroup } = useAppStore();
  const [allGrupos, setAllGrupos] = useState<Grupo[]>([]);
  const [userGrupos, setUserGrupos] = useState<Grupo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGrupoName, setNewGrupoName] = useState('');
  const [newGrupoDesc, setNewGrupoDesc] = useState('');
  const [newGrupoImage, setNewGrupoImage] = useState<string | null>(null);
  const [isMonetized, setIsMonetized] = useState(false);
  const [monthlyPrice, setMonthlyPrice] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    loadGrupos();
  }, []);

  const loadGrupos = async () => {
    setLoading(true);
    try {
      const grupos = await grupoService.getAllGrupos();
      setAllGrupos(grupos);

      if (user?.id) {
        const userG = await grupoService.getUserGrupos(user.id);
        setUserGrupos(userG);
      }
    } catch (error) {
      console.error('Error loading grupos:', error);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setNewGrupoImage(result.assets[0].uri);
    }
  };

  const handleCreateGrupo = async () => {
    if (!newGrupoName || !newGrupoDesc) {
      alert('Por favor completa todos los campos');
      return;
    }

    if (userGrupos.length >= 3) {
      alert('Máximo 3 grupos creados');
      return;
    }

    setSubmitLoading(true);
    try {
      const nuevoGrupo = await grupoService.createGrupo({
        name: newGrupoName,
        description: newGrupoDesc,
        creator: user?.id!,
        members: [user?.id!],
        profileImage: newGrupoImage,
        isMonetized,
        monthlyPrice: isMonetized ? parseFloat(monthlyPrice || '0') : undefined,
      });

      setAllGrupos([...allGrupos, nuevoGrupo]);
      setUserGrupos([...userGrupos, nuevoGrupo]);
      setShowCreateModal(false);
      resetForm();
    } catch (error: any) {
      alert(error.message || 'Error al crear grupo');
    } finally {
      setSubmitLoading(false);
    }
  };

  const resetForm = () => {
    setNewGrupoName('');
    setNewGrupoDesc('');
    setNewGrupoImage(null);
    setIsMonetized(false);
    setMonthlyPrice('');
  };

  const handleJoinGrupo = async (grupo: Grupo) => {
    if (userGrupos.length >= 3) {
      alert('Máximo 3 grupos');
      return;
    }

    try {
      await grupoService.joinGrupo(grupo.id, user?.id!);
      addUserToGroup(grupo.id);
      setUserGrupos([...userGrupos, grupo]);
    } catch (error: any) {
      alert(error.message || 'Error al unirse al grupo');
    }
  };

  const handleLeaveGrupo = async (grupo: Grupo) => {
    try {
      await grupoService.leaveGrupo(grupo.id, user?.id!);
      removeUserFromGroup(grupo.id);
      setUserGrupos(userGrupos.filter(g => g.id !== grupo.id));
    } catch (error: any) {
      alert(error.message || 'Error al salir del grupo');
    }
  };

  const isUserInGrupo = (grupo: Grupo) => {
    return userGrupos.some(g => g.id === grupo.id);
  };

  const isGrupoCreator = (grupo: Grupo) => {
    return grupo.creator === user?.id;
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
        <Text style={styles.title}>Comunidades</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Text style={styles.createButtonText}>+ Crear</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tus grupos ({userGrupos.length}/3)</Text>
        {userGrupos.length === 0 ? (
          <Text style={styles.emptyText}>Únete a un grupo para conectar</Text>
        ) : (
          userGrupos.map((grupo) => (
            <View key={grupo.id} style={styles.grupoCard}>
              {grupo.profileImage && (
                <Image source={{ uri: grupo.profileImage }} style={styles.grupoImage} />
              )}
              <View style={styles.grupoInfo}>
                <Text style={styles.grupoName}>{grupo.name}</Text>
                <Text style={styles.grupoDesc} numberOfLines={2}>
                  {grupo.description}
                </Text>
                <View style={styles.grupoFooter}>
                  <Text style={styles.memberCount}>
                    {grupo.members.length} miembros
                  </Text>
                  {grupo.isMonetized && (
                    <Text style={styles.priceTag}>
                      ${grupo.monthlyPrice}/mes
                    </Text>
                  )}
                  {isGrupoCreator(grupo) && (
                    <Text style={styles.creatorBadge}>👑 Creador</Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={styles.leaveButton}
                onPress={() => handleLeaveGrupo(grupo)}
              >
                <Text style={styles.leaveButtonText}>Salir</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Explorar grupos</Text>
        {allGrupos.filter(g => !isUserInGrupo(g)).length === 0 ? (
          <Text style={styles.emptyText}>No hay más grupos disponibles</Text>
        ) : (
          allGrupos
            .filter(g => !isUserInGrupo(g))
            .map((grupo) => (
              <View key={grupo.id} style={styles.grupoCard}>
                {grupo.profileImage && (
                  <Image source={{ uri: grupo.profileImage }} style={styles.grupoImage} />
                )}
                <View style={styles.grupoInfo}>
                  <Text style={styles.grupoName}>{grupo.name}</Text>
                  <Text style={styles.grupoDesc} numberOfLines={2}>
                    {grupo.description}
                  </Text>
                  <View style={styles.grupoFooter}>
                    <Text style={styles.memberCount}>
                      {grupo.members.length} miembros
                    </Text>
                    {grupo.isMonetized && (
                      <Text style={styles.priceTag}>
                        ${grupo.monthlyPrice}/mes
                      </Text>
                    )}
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.joinButton}
                  onPress={() => handleJoinGrupo(grupo)}
                >
                  <Text style={styles.joinButtonText}>Unirse</Text>
                </TouchableOpacity>
              </View>
            ))
        )}
      </View>

      <Modal visible={showCreateModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Crear grupo</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.formContainer}>
              <TouchableOpacity
                style={styles.imagePicker}
                onPress={pickImage}
              >
                {newGrupoImage ? (
                  <Image source={{ uri: newGrupoImage }} style={styles.selectedImage} />
                ) : (
                  <Text style={styles.imagePickerText}>📷 Foto del grupo</Text>
                )}
              </TouchableOpacity>

              <Text style={styles.label}>Nombre del grupo</Text>
              <TextInput
                style={styles.input}
                placeholder="Mi grupo..."
                value={newGrupoName}
                onChangeText={setNewGrupoName}
                maxLength={50}
              />

              <Text style={styles.label}>Descripción</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Qué hace especial a tu grupo..."
                value={newGrupoDesc}
                onChangeText={setNewGrupoDesc}
                multiline
                numberOfLines={4}
                maxLength={200}
              />

              <View style={styles.monetizeSection}>
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() => setIsMonetized(!isMonetized)}
                >
                  <Text style={styles.checkboxText}>
                    {isMonetized ? '☑' : '☐'}
                  </Text>
                </TouchableOpacity>
                <Text style={styles.monetizeLabel}>
                  Monetizar grupo (suscripción mensual)
                </Text>
              </View>

              {isMonetized && (
                <>
                  <Text style={styles.label}>Precio mensual ($)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="9.99"
                    value={monthlyPrice}
                    onChangeText={setMonthlyPrice}
                    keyboardType="decimal-pad"
                  />
                </>
              )}

              <TouchableOpacity
                style={[styles.submitButton, submitLoading && styles.buttonDisabled]}
                onPress={handleCreateGrupo}
                disabled={submitLoading}
              >
                {submitLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Crear grupo</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  createButton: {
    backgroundColor: '#ff4458',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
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
  emptyText: {
    fontSize: 13,
    color: '#999',
  },
  grupoCard: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  grupoImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#e8e8e8',
  },
  grupoInfo: {
    flex: 1,
  },
  grupoName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  grupoDesc: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  grupoFooter: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  memberCount: {
    fontSize: 11,
    color: '#999',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priceTag: {
    fontSize: 11,
    color: '#ff4458',
    backgroundColor: '#fff5f6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: '600',
  },
  creatorBadge: {
    fontSize: 11,
    color: '#ffa500',
  },
  joinButton: {
    backgroundColor: '#ff4458',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    justifyContent: 'center',
  },
  joinButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  leaveButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  leaveButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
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
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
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
  formContainer: {
    paddingHorizontal: 20,
  },
  imagePicker: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  imagePickerText: {
    fontSize: 14,
    color: '#999',
  },
  label: {
    fontSize: 14,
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
    marginBottom: 12,
    fontSize: 14,
    backgroundColor: '#fafafa',
  },
  textArea: {
    textAlignVertical: 'top',
    height: 80,
  },
  monetizeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkbox: {
    marginRight: 8,
  },
  checkboxText: {
    fontSize: 20,
    color: '#ff4458',
  },
  monetizeLabel: {
    fontSize: 14,
    color: '#000',
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#ff4458',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
