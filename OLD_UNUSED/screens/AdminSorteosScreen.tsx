import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
  TextInput
} from 'react-native';

export default function AdminSorteosScreen({ navigation }: any) {
  const [sorteos, setSorteos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatingNew, setCreatingNew] = useState(false);
  const [newSorteo, setNewSorteo] = useState({
    name: '',
    description: '',
    prize: '',
    coinsRequired: '',
    maxWinners: ''
  });
  
  useEffect(() => {
    loadSorteos();
  }, []);
  
  const loadSorteos = async () => {
    try {
      setLoading(true);
      // En producción, esto vendrá de Firebase
      setSorteos([
        {
          id: 'sort1',
          name: 'Cena romántica',
          description: 'Cena para 2 en restaurante premium',
          prize: 'Bon $500',
          coinsRequired: 5000,
          maxWinners: 2,
          participants: 145,
          status: 'active',
          createdAt: new Date(Date.now() - 1000000)
        },
        {
          id: 'sort2',
          name: 'Viaje de fin de semana',
          description: 'Viaje a una localidad cercana',
          prize: 'Hotel 2 noches',
          coinsRequired: 10000,
          maxWinners: 1,
          participants: 234,
          status: 'active',
          createdAt: new Date(Date.now() - 2000000)
        },
        {
          id: 'sort3',
          name: 'Spa y relajación',
          description: 'Sesión de masaje relajante',
          prize: 'Masaje + facial',
          coinsRequired: 2000,
          maxWinners: 5,
          participants: 56,
          status: 'completed',
          createdAt: new Date(Date.now() - 5000000)
        }
      ]);
    } catch (error) {
      console.error('Error loading sorteos:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreateSorteo = () => {
    if (!newSorteo.name || !newSorteo.prize || !newSorteo.coinsRequired) {
      Alert.alert('Error', 'Completa todos los campos requeridos');
      return;
    }
    
    const sorteo = {
      id: `sort${Date.now()}`,
      ...newSorteo,
      coinsRequired: parseInt(newSorteo.coinsRequired),
      maxWinners: parseInt(newSorteo.maxWinners) || 1,
      participants: 0,
      status: 'active',
      createdAt: new Date()
    };
    
    setSorteos([...sorteos, sorteo]);
    setNewSorteo({ name: '', description: '', prize: '', coinsRequired: '', maxWinners: '' });
    setCreatingNew(false);
    Alert.alert('✅ Creado', 'Nuevo sorteo creado exitosamente');
  };
  
  const handleDeleteSorteo = (id: string) => {
    Alert.alert(
      'Eliminar sorteo',
      '¿Estás seguro? Esta acción no se puede deshacer',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          onPress: () => {
            setSorteos(sorteos.filter(s => s.id !== id));
            Alert.alert('✅ Eliminado', 'Sorteo eliminado');
          },
          style: 'destructive'
        }
      ]
    );
  };
  
  const activeSorteos = sorteos.filter(s => s.status === 'active');
  const completedSorteos = sorteos.filter(s => s.status === 'completed');
  
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ff4458" />
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🎁 Sorteos</Text>
        <TouchableOpacity
          onPress={() => setCreatingNew(!creatingNew)}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>+ Crear</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Create New */}
        {creatingNew && (
          <View style={styles.createForm}>
            <Text style={styles.formTitle}>Nuevo Sorteo</Text>
            
            <Text style={styles.label}>Nombre del sorteo</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Viaje a Mendoza"
              value={newSorteo.name}
              onChangeText={(text) => setNewSorteo({ ...newSorteo, name: text })}
            />
            
            <Text style={styles.label}>Descripción</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Describe el premio..."
              multiline
              value={newSorteo.description}
              onChangeText={(text) => setNewSorteo({ ...newSorteo, description: text })}
            />
            
            <Text style={styles.label}>Premio (detalle)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Viaje 3 noches hotel 4⭐"
              value={newSorteo.prize}
              onChangeText={(text) => setNewSorteo({ ...newSorteo, prize: text })}
            />
            
            <Text style={styles.label}>Monedas requeridas</Text>
            <TextInput
              style={styles.input}
              placeholder="5000"
              keyboardType="numeric"
              value={newSorteo.coinsRequired}
              onChangeText={(text) => setNewSorteo({ ...newSorteo, coinsRequired: text })}
            />
            
            <Text style={styles.label}>Máximo de ganadores</Text>
            <TextInput
              style={styles.input}
              placeholder="1"
              keyboardType="numeric"
              value={newSorteo.maxWinners}
              onChangeText={(text) => setNewSorteo({ ...newSorteo, maxWinners: text })}
            />
            
            <View style={styles.formButtons}>
              <TouchableOpacity
                style={[styles.formButton, styles.formButtonPrimary]}
                onPress={handleCreateSorteo}
              >
                <Text style={styles.formButtonText}>✓ Crear Sorteo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.formButton, styles.formButtonSecondary]}
                onPress={() => setCreatingNew(false)}
              >
                <Text style={styles.formButtonText}>✕ Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        
        {/* Active Sorteos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🟠 Sorteos Activos ({activeSorteos.length})</Text>
          
          {activeSorteos.length === 0 ? (
            <Text style={styles.emptyText}>No hay sorteos activos</Text>
          ) : (
            activeSorteos.map(sorteo => (
              <View key={sorteo.id} style={styles.sorteoCard}>
                <View style={styles.sorteoHeader}>
                  <Text style={styles.sorteoName}>{sorteo.name}</Text>
                  <Text style={styles.soreoPrize}>{sorteo.prize}</Text>
                </View>
                
                <Text style={styles.sorteoDescription}>{sorteo.description}</Text>
                
                <View style={styles.sorteoStats}>
                  <View style={styles.stat}>
                    <Text style={styles.statIcon}>💰</Text>
                    <Text style={styles.statValue}>{sorteo.coinsRequired}</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statIcon}>👥</Text>
                    <Text style={styles.statValue}>{sorteo.participants}</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statIcon}>🏆</Text>
                    <Text style={styles.statValue}>{sorteo.maxWinners}</Text>
                  </View>
                </View>
                
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteSorteo(sorteo.id)}
                >
                  <Text style={styles.deleteButtonText}>🗑️ Eliminar</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
        
        {/* Completed Sorteos */}
        {completedSorteos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>✓ Sorteos Completados ({completedSorteos.length})</Text>
            
            {completedSorteos.map(sorteo => (
              <View key={sorteo.id} style={[styles.sorteoCard, styles.completedCard]}>
                <View style={styles.sorteoHeader}>
                  <Text style={styles.sorteoName}>{sorteo.name}</Text>
                  <Text style={styles.soreoPrize}>{sorteo.prize}</Text>
                </View>
                
                <Text style={styles.sorteoDescription}>{sorteo.description}</Text>
                
                <View style={styles.sorteoStats}>
                  <View style={styles.stat}>
                    <Text style={styles.statIcon}>💰</Text>
                    <Text style={styles.statValue}>{sorteo.coinsRequired}</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statIcon}>👥</Text>
                    <Text style={styles.statValue}>{sorteo.participants}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
        
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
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
    color: '#000',
    flex: 1
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ff4458',
    borderRadius: 6
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff'
  },
  content: {
    flex: 1,
    paddingHorizontal: 16
  },
  createForm: {
    marginVertical: 16,
    paddingHorizontal: 12,
    paddingVertical: 16,
    backgroundColor: '#fff3e0',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ff4458'
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#000',
    backgroundColor: '#fff',
    marginBottom: 12
  },
  formButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12
  },
  formButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  formButtonPrimary: {
    backgroundColor: '#ff4458'
  },
  formButtonSecondary: {
    backgroundColor: '#999'
  },
  formButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff'
  },
  section: {
    marginVertical: 16
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12
  },
  emptyText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20
  },
  sorteoCard: {
    marginVertical: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff4458'
  },
  completedCard: {
    opacity: 0.6,
    borderLeftColor: '#999'
  },
  sorteoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  sorteoName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000'
  },
  soreoPrize: {
    fontSize: 12,
    color: '#ff4458',
    fontWeight: '500'
  },
  sorteoDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10
  },
  sorteoStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  statIcon: {
    fontSize: 14
  },
  statValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000'
  },
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#ffebee',
    borderRadius: 6,
    alignItems: 'center'
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#d32f2f'
  }
});
