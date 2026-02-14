import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';

export default function AdminAnalyticsScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    // Simulamos carga de datos
    setLoading(false);
  }, []);
  
  const metrics = {
    totalUsers: 1234,
    activeToday: 456,
    newThisWeek: 89,
    matchesTotal: 5678,
    matchesToday: 234,
    coinsCirculated: 156789,
    rafflesActive: 12,
    rafflesCompleted: 45,
    reportsPending: 3,
    reportsResolved: 127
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📊 Analítica</Text>
      </View>
      
      {/* Usuarios */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👥 Usuarios</Text>
        
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>👨</Text>
            <Text style={styles.metricValue}>{metrics.totalUsers}</Text>
            <Text style={styles.metricLabel}>Total</Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>🟢</Text>
            <Text style={styles.metricValue}>{metrics.activeToday}</Text>
            <Text style={styles.metricLabel}>Hoy</Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>✨</Text>
            <Text style={styles.metricValue}>{metrics.newThisWeek}</Text>
            <Text style={styles.metricLabel}>Esta semana</Text>
          </View>
        </View>
      </View>
      
      {/* Matches */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>❤️ Matches</Text>
        
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>💕</Text>
            <Text style={styles.metricValue}>{metrics.matchesTotal}</Text>
            <Text style={styles.metricLabel}>Total</Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>⚡</Text>
            <Text style={styles.metricValue}>{metrics.matchesToday}</Text>
            <Text style={styles.metricLabel}>Hoy</Text>
          </View>
        </View>
      </View>
      
      {/* Economía */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💰 Economía</Text>
        
        <View style={styles.metricsRow}>
          <View style={[styles.metricCard, { width: '100%' }]}>
            <Text style={styles.metricIcon}>💸</Text>
            <Text style={styles.metricValue}>${metrics.coinsCirculated.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Monedas en circulación</Text>
          </View>
        </View>
      </View>
      
      {/* Sorteos */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎁 Sorteos</Text>
        
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>🟠</Text>
            <Text style={styles.metricValue}>{metrics.rafflesActive}</Text>
            <Text style={styles.metricLabel}>Activos</Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>✓</Text>
            <Text style={styles.metricValue}>{metrics.rafflesCompleted}</Text>
            <Text style={styles.metricLabel}>Completados</Text>
          </View>
        </View>
      </View>
      
      {/* Moderación */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚫 Moderación</Text>
        
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>⏳</Text>
            <Text style={styles.metricValue}>{metrics.reportsPending}</Text>
            <Text style={styles.metricLabel}>Pendientes</Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>✓</Text>
            <Text style={styles.metricValue}>{metrics.reportsResolved}</Text>
            <Text style={styles.metricLabel}>Resueltos</Text>
          </View>
        </View>
      </View>
      
      {/* Gráfico de Actividad */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📈 Actividad últimos 7 días</Text>
        
        <View style={styles.chartContainer}>
          <View style={styles.chartBar}>
            <View style={[styles.bar, { height: '40%' }]} />
            <Text style={styles.chartLabel}>L</Text>
          </View>
          <View style={styles.chartBar}>
            <View style={[styles.bar, { height: '60%' }]} />
            <Text style={styles.chartLabel}>M</Text>
          </View>
          <View style={styles.chartBar}>
            <View style={[styles.bar, { height: '35%' }]} />
            <Text style={styles.chartLabel}>M</Text>
          </View>
          <View style={styles.chartBar}>
            <View style={[styles.bar, { height: '80%' }]} />
            <Text style={styles.chartLabel}>J</Text>
          </View>
          <View style={styles.chartBar}>
            <View style={[styles.bar, { height: '70%' }]} />
            <Text style={styles.chartLabel}>V</Text>
          </View>
          <View style={styles.chartBar}>
            <View style={[styles.bar, { height: '85%' }]} />
            <Text style={styles.chartLabel}>S</Text>
          </View>
          <View style={styles.chartBar}>
            <View style={[styles.bar, { height: '90%' }]} />
            <Text style={styles.chartLabel}>D</Text>
          </View>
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
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f9f9f9'
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12
  },
  metricCard: {
    width: '32%',
    paddingHorizontal: 12,
    paddingVertical: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  metricIcon: {
    fontSize: 24,
    marginBottom: 8
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ff4458'
  },
  metricLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 4
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 180,
    paddingHorizontal: 8,
    paddingVertical: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 12
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 3
  },
  bar: {
    width: '100%',
    backgroundColor: '#ff4458',
    borderRadius: 4
  },
  chartLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 8
  }
});
