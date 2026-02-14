import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import {
  getStreakConfiguration,
  updateStreakConfiguration,
  StreakConfig,
  addStreakLevel,
  editStreakLevel
} from '../services/streakService';

export default function AdminStreaksConfigScreen({ navigation }: any) {
  const user = useAuthStore(state => state.user);
  
  const [config, setConfig] = useState<StreakConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<Partial<StreakConfig>>({});
  
  useEffect(() => {
    loadConfig();
  }, []);
  
  const loadConfig = async () => {
    try {
      setLoading(true);
      const streakConfig = await getStreakConfiguration();
      setConfig(streakConfig);
    } catch (error) {
      console.error('Error loading config:', error);
      Alert.alert('Error', 'No se pudo cargar la configuración');
    } finally {
      setLoading(false);
    }
  };
  
  const handleEditStart = (level: StreakConfig) => {
    setEditing(level.id);
    setEditingData({ ...level });
  };
  
  const handleSaveEdit = async () => {
    if (!editing) return;
    
    try {
      const updated = config.map(c =>
        c.id === editing ? { ...c, ...editingData } : c
      );
      await updateStreakConfiguration(updated);
      setConfig(updated);
      setEditing(null);
      Alert.alert('✅ Éxito', 'Nivel actualizado');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar los cambios');
    }
  };
  
  const handleAddLevel = async () => {
    try {
      const newLevel: StreakConfig = {
        id: `streak_${Date.now()}`,
        day: parseInt(editingData.day as any) || 1,
        minCoins: parseInt(editingData.minCoins as any) || 10,
        maxCoins: parseInt(editingData.maxCoins as any) || 10,
        badge: editingData.badge || '🔥',
        description: editingData.description || '',
        action: editingData.action || 'match'
      };
      
      await addStreakLevel(newLevel);
      setConfig([...config, newLevel]);
      setEditingData({});
      Alert.alert('✅ Éxito', 'Nivel agregado');
    } catch (error) {
      Alert.alert('Error', 'No se pudo agregar el nivel');
    }
  };
  
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ff4458" />
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.title}>⚙️ Configurar Premios de Racha</Text>
      </View>
      
      {/* Niveles actuales */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Niveles Actuales</Text>
        
        {config.map((level) => (
          <View key={level.id} style={styles.levelCard}>
            {editing === level.id ? (
              <View style={styles.editingContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Día"
                  value={String(editingData.day)}
                  onChangeText={(v) => setEditingData({ ...editingData, day: parseInt(v) })}
                  keyboardType="number-pad"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Min monedas"
                  value={String(editingData.minCoins)}
                  onChangeText={(v) => setEditingData({ ...editingData, minCoins: parseInt(v) })}
                  keyboardType="number-pad"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Max monedas"
                  value={String(editingData.maxCoins)}
                  onChangeText={(v) => setEditingData({ ...editingData, maxCoins: parseInt(v) })}
                  keyboardType="number-pad"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Badge emoji"
                  value={editingData.badge}
                  onChangeText={(v) => setEditingData({ ...editingData, badge: v })}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Descripción"
                  value={editingData.description}
                  onChangeText={(v) => setEditingData({ ...editingData, description: v })}
                />
                
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.button, styles.buttonSave]}
                    onPress={handleSaveEdit}
                  >
                    <Text style={styles.buttonText}>💾 Guardar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.button, styles.buttonCancel]}
                    onPress={() => setEditing(null)}
                  >
                    <Text style={styles.buttonText}>✕ Cancelar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.levelContent}>
                <View>
                  <Text style={styles.levelTitle}>
                    {level.badge} Día {level.day}: {level.description}
                  </Text>
                  <Text style={styles.levelCoins}>
                    Monedas: {level.minCoins}
                    {level.maxCoins !== level.minCoins ? `-${level.maxCoins}` : ''}
                  </Text>
                  <Text style={styles.levelAction}>Acción: {level.action}</Text>
                </View>
                
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEditStart(level)}
                >
                  <Text style={{ fontSize: 18 }}>✏️</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
      </View>
      
      {/* Agregar nuevo nivel */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>➕ Agregar Nuevo Nivel</Text>
        
        <View style={styles.addLevelContainer}>
          <TextInput
            style={styles.input}
            placeholder="Día (ej: 60)"
            value={String(editingData.day || '')}
            onChangeText={(v) => setEditingData({ ...editingData, day: parseInt(v) })}
            keyboardType="number-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Min monedas"
            value={String(editingData.minCoins || '')}
            onChangeText={(v) => setEditingData({ ...editingData, minCoins: parseInt(v) })}
            keyboardType="number-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Max monedas"
            value={String(editingData.maxCoins || '')}
            onChangeText={(v) => setEditingData({ ...editingData, maxCoins: parseInt(v) })}
            keyboardType="number-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Badge emoji"
            value={editingData.badge || ''}
            onChangeText={(v) => setEditingData({ ...editingData, badge: v })}
          />
          <TextInput
            style={styles.input}
            placeholder="Descripción"
            value={editingData.description || ''}
            onChangeText={(v) => setEditingData({ ...editingData, description: v })}
          />
          
          <TouchableOpacity
            style={[styles.button, styles.buttonAdd]}
            onPress={handleAddLevel}
          >
            <Text style={styles.buttonText}>➕ Agregar Nivel</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  backButton: {
    fontSize: 16,
    color: '#ff4458',
    marginRight: 12
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000'
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12
  },
  levelCard: {
    padding: 12,
    marginVertical: 8,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff4458'
  },
  levelContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  levelTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000'
  },
  levelCoins: {
    fontSize: 12,
    color: '#ff4458',
    marginTop: 4
  },
  levelAction: {
    fontSize: 11,
    color: '#999',
    marginTop: 2
  },
  editButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  editingContainer: {
    gap: 8
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    marginVertical: 4
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8
  },
  addLevelContainer: {
    gap: 8,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 12
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonSave: {
    flex: 1,
    backgroundColor: '#4caf50'
  },
  buttonCancel: {
    flex: 1,
    backgroundColor: '#999'
  },
  buttonAdd: {
    backgroundColor: '#ff4458',
    marginTop: 8
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff'
  }
});
