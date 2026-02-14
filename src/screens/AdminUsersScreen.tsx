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
import { getDatabase, ref, onValue } from 'firebase/database';
import { initializeApp } from 'firebase/app';

export default function AdminUsersScreen({ navigation }: any) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'blocked'>('all');
  
  useEffect(() => {
    loadUsers();
  }, []);
  
  const loadUsers = async () => {
    try {
      setLoading(true);
      // En producción, esto vendrá de Firebase
      // const db = getDatabase();
      // const usersRef = ref(db, 'users');
      // onValue(usersRef, (snapshot) => {
      //   if (snapshot.exists()) {
      //     setUsers(Object.values(snapshot.val()));
      //   }
      // });
      
      // Por ahora, simulamos
      setUsers([
        { id: 'user1', fullName: 'Juan Pérez', email: 'juan@example.com', matches: 5, coins: 150, status: 'active' },
        { id: 'user2', fullName: 'María García', email: 'maria@example.com', matches: 8, coins: 320, status: 'active' },
        { id: 'user3', fullName: 'Carlos López', email: 'carlos@example.com', matches: 2, coins: 50, status: 'blocked' }
      ]);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const filteredUsers = users.filter(u => {
    if (filter === 'active') return u.status === 'active';
    if (filter === 'blocked') return u.status === 'blocked';
    return true;
  });
  
  const handleViewUser = (user: any) => {
    Alert.alert(
      'Detalles de Usuario',
      `Nombre: ${user.fullName}\nEmail: ${user.email}\nMatches: ${user.matches}\nMonedas: ${user.coins}\nEstatus: ${user.status}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: user.status === 'active' ? '🚫 Bloquear' : '✓ Desbloquear',
          onPress: () => handleToggleBlockStatus(user.id),
          style: user.status === 'active' ? 'destructive' : 'default'
        }
      ]
    );
  };
  
  const handleToggleBlockStatus = (userId: string) => {
    Alert.alert(
      'Confirmar',
      '¿Estás seguro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            setUsers(users.map(u =>
              u.id === userId
                ? { ...u, status: u.status === 'active' ? 'blocked' : 'active' }
                : u
            ));
            Alert.alert('✅ Actualizado', 'El usuario ha sido actualizado');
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
        <Text style={styles.title}>👥 Usuarios</Text>
        <Text style={styles.badge}>{filteredUsers.length}</Text>
      </View>
      
      {/* Filters */}
      <View style={styles.filterContainer}>
        {['all', 'active', 'blocked'].map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterButton, filter === f && styles.filterButtonActive]}
            onPress={() => setFilter(f as any)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'Todos' : f === 'active' ? 'Activos' : '🚫 Bloqueados'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      {/* Users List */}
      <FlatList
        data={filteredUsers}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.userCard}
            onPress={() => handleViewUser(item)}
          >
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{item.fullName}</Text>
              <Text style={styles.userEmail}>{item.email}</Text>
              <View style={styles.userStats}>
                <Text style={styles.stat}>❤️ {item.matches}</Text>
                <Text style={styles.stat}>💰 {item.coins}</Text>
              </View>
            </View>
            
            <View style={[
              styles.statusBadge,
              item.status === 'blocked' && styles.statusBadgeBlocked
            ]}>
              <Text style={styles.statusText}>
                {item.status === 'active' ? '✓' : '🚫'}
              </Text>
            </View>
          </TouchableOpacity>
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
    color: '#000',
    flex: 1
  },
  badge: {
    fontSize: 12,
    color: '#fff',
    backgroundColor: '#ff4458',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0'
  },
  filterButtonActive: {
    backgroundColor: '#ff4458'
  },
  filterText: {
    fontSize: 12,
    color: '#999'
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '600'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginVertical: 6,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff4458'
  },
  userInfo: {
    flex: 1
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000'
  },
  userEmail: {
    fontSize: 12,
    color: '#999',
    marginTop: 2
  },
  userStats: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6
  },
  stat: {
    fontSize: 11,
    color: '#666'
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: '#e8f5e9',
    borderRadius: 6
  },
  statusBadgeBlocked: {
    backgroundColor: '#ffebee'
  },
  statusText: {
    fontSize: 14
  }
});
