import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useAuthStore } from '../store/authStore';

export default function AdminPanelScreen({ navigation }: any) {
  const user = useAuthStore(state => state.user);
  const [loading, setLoading] = useState(false);
  
  // Verificar que sea admin
  useEffect(() => {
    if (!user?.id?.includes('admin') && user?.email !== 'admin@tanguito.app') {
      Alert.alert('Acceso Denegado', 'No tienes permisos de admin');
      navigation.goBack();
    }
  }, [user]);
  
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ff4458" />
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>👨‍💼 Panel Admin</Text>
        <Text style={styles.subtitle}>Control total de Tanguito</Text>
      </View>
      
      {/* Estadísticas rápidas */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>👥</Text>
          <Text style={styles.statValue}>-</Text>
          <Text style={styles.statLabel}>Usuarios</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>💬</Text>
          <Text style={styles.statValue}>-</Text>
          <Text style={styles.statLabel}>Chats</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🎁</Text>
          <Text style={styles.statValue}>-</Text>
          <Text style={styles.statLabel}>Sorteos</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statValue}>-</Text>
          <Text style={styles.statLabel}>Transacciones</Text>
        </View>
      </View>
      
      {/* Menú de Gestión */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Gestión</Text>
        
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AdminStreaksConfig')}
        >
          <Text style={styles.menuIcon}>🔥</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Configurar Premios de Racha</Text>
            <Text style={styles.menuSubtitle}>Edita los premios diarios</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AdminSorteos')}
        >
          <Text style={styles.menuIcon}>🎁</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Gestionar Sorteos</Text>
            <Text style={styles.menuSubtitle}>Crear y editar raffles</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AdminTerms')}
        >
          <Text style={styles.menuIcon}>📄</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Términos y Privacidad</Text>
            <Text style={styles.menuSubtitle}>Edita documentos legales</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AdminModeration')}
        >
          <Text style={styles.menuIcon}>🚫</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Moderación</Text>
            <Text style={styles.menuSubtitle}>Ver reportes, bloquear usuarios</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AdminUsers')}
        >
          <Text style={styles.menuIcon}>👥</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Usuarios</Text>
            <Text style={styles.menuSubtitle}>Ver y gestionar usuarios</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AdminAnalytics')}
        >
          <Text style={styles.menuIcon}>📊</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Analítica</Text>
            <Text style={styles.menuSubtitle}>Ver estadísticas y reportes</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
      </View>
      
      {/* Acciones rápidas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚡ Acciones Rápidas</Text>
        
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>🔔 Enviar notificación global</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>📈 Generar reporte</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.actionButton, styles.actionButtonDanger]}>
          <Text style={[styles.actionText, styles.actionTextDanger]}>🔴 Modo mantenimiento</Text>
        </TouchableOpacity>
      </View>
      
      {/* Info */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ Información</Text>
        <Text style={styles.infoText}>
          Admin: {user?.fullName || user?.email}
          {'\n'}
          Sesión activa
          {'\n'}
          v1.0.0 - Beta
        </Text>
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff3e0',
    borderBottomWidth: 2,
    borderBottomColor: '#ff4458'
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ff4458'
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    paddingVertical: 12
  },
  statCard: {
    width: '50%',
    padding: 8,
    alignItems: 'center'
  },
  statCardInner: {
    flex: 1,
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    alignItems: 'center'
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#ff4458'
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 4
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginVertical: 6,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff4458'
  },
  menuIcon: {
    fontSize: 24,
    marginRight: 12
  },
  menuContent: {
    flex: 1
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000'
  },
  menuSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2
  },
  menuArrow: {
    fontSize: 18,
    color: '#ddd',
    marginLeft: 8
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 8,
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1976d2'
  },
  actionButtonDanger: {
    backgroundColor: '#ffebee',
    borderColor: '#d32f2f'
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1976d2'
  },
  actionTextDanger: {
    color: '#d32f2f'
  },
  infoCard: {
    marginHorizontal: 16,
    marginVertical: 16,
    padding: 12,
    backgroundColor: '#e8f5e9',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50'
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1b5e20'
  },
  infoText: {
    fontSize: 13,
    color: '#558b2f',
    marginTop: 8,
    lineHeight: 18
  }
});
