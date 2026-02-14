import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList
} from 'react-native';

export default function AdminModerationScreen({ navigation }: any) {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'resolved'>('pending');
  
  useEffect(() => {
    loadReports();
  }, []);
  
  const loadReports = async () => {
    try {
      setLoading(true);
      // En producción, esto vendrá de Firebase
      setReports([
        {
          id: 'rep1',
          reportedUser: 'user123',
          reportedBy: 'user456',
          reason: 'Lenguaje ofensivo',
          message: 'Mensaje con contenido inapropiado',
          timestamp: new Date(Date.now() - 1000000),
          status: 'pending'
        },
        {
          id: 'rep2',
          reportedUser: 'user789',
          reportedBy: 'user101',
          reason: 'Acoso',
          message: 'Usuario enviando mensajes no deseados',
          timestamp: new Date(Date.now() - 5000000),
          status: 'pending'
        },
        {
          id: 'rep3',
          reportedUser: 'user202',
          reportedBy: 'user303',
          reason: 'Contenido sexual',
          message: 'Foto inapropiada',
          timestamp: new Date(Date.now() - 10000000),
          status: 'resolved'
        }
      ]);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const filteredReports = reports.filter(r => r.status === filter);
  
  const handleResolve = (reportId: string) => {
    Alert.alert(
      'Resolver Reporte',
      '¿Qué acción tomar?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: '⚠️ Advertir Usuario',
          onPress: () => {
            setReports(reports.map(r =>
              r.id === reportId ? { ...r, status: 'resolved' } : r
            ));
            Alert.alert('✅ Usuario Advertido', 'Se ha enviado una advertencia');
          }
        },
        {
          text: '🚫 Bloquear Usuario',
          onPress: () => {
            setReports(reports.map(r =>
              r.id === reportId ? { ...r, status: 'resolved' } : r
            ));
            Alert.alert('✅ Usuario Bloqueado', 'El usuario ha sido bloqueado de la plataforma');
          },
          style: 'destructive'
        }
      ]
    );
  };
  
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
        <Text style={styles.title}>🚫 Moderación</Text>
      </View>
      
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, filter === 'pending' && styles.tabActive]}
          onPress={() => setFilter('pending')}
        >
          <Text style={[styles.tabText, filter === 'pending' && styles.tabTextActive]}>
            ⏳ Pendientes ({reports.filter(r => r.status === 'pending').length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, filter === 'resolved' && styles.tabActive]}
          onPress={() => setFilter('resolved')}
        >
          <Text style={[styles.tabText, filter === 'resolved' && styles.tabTextActive]}>
            ✓ Resueltos
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Reports List */}
      <FlatList
        data={filteredReports}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.reportCard}>
            <View style={styles.reportHeader}>
              <Text style={styles.reportReason}>
                {item.reason}
              </Text>
              <Text style={styles.reportDate}>
                {item.timestamp.toLocaleDateString('es-AR')}
              </Text>
            </View>
            
            <View style={styles.reportBody}>
              <Text style={styles.reportLabel}>De:</Text>
              <Text style={styles.reportValue}>{item.reportedBy}</Text>
              
              <Text style={styles.reportLabel}>Contra:</Text>
              <Text style={styles.reportValue}>{item.reportedUser}</Text>
              
              <Text style={styles.reportLabel}>Descripción:</Text>
              <Text style={styles.reportMessage}>{item.message}</Text>
            </View>
            
            {item.status === 'pending' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleResolve(item.id)}
              >
                <Text style={styles.actionButtonText}>⚡ Tomar Acción</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        scrollEnabled={true}
        contentContainerStyle={styles.listContent}
      />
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
    color: '#000'
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent'
  },
  tabActive: {
    borderBottomColor: '#ff4458'
  },
  tabText: {
    fontSize: 13,
    color: '#999'
  },
  tabTextActive: {
    color: '#ff4458',
    fontWeight: '600'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  reportCard: {
    marginVertical: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff9e6',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff6b00'
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  reportReason: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000'
  },
  reportDate: {
    fontSize: 12,
    color: '#999'
  },
  reportBody: {
    marginBottom: 12
  },
  reportLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginTop: 8
  },
  reportValue: {
    fontSize: 13,
    color: '#000',
    marginTop: 2
  },
  reportMessage: {
    fontSize: 13,
    color: '#333',
    marginTop: 4,
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: '#fff',
    borderRadius: 6
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#ff4458',
    borderRadius: 6,
    alignItems: 'center'
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff'
  }
});
