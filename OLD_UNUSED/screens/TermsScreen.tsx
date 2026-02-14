import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import {
  getLegalDocument,
  LegalDocument,
  hasAcceptedTerms
} from '../services/termsService';
import { useAuthStore } from '../store/authStore';

export default function TermsScreen({ navigation }: any) {
  const user = useAuthStore(state => state.user);
  const [terms, setTerms] = useState<LegalDocument | null>(null);
  const [privacy, setPrivacy] = useState<LegalDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');
  const [accepted, setAccepted] = useState(false);
  
  useEffect(() => {
    loadDocuments();
  }, []);
  
  const loadDocuments = async () => {
    try {
      setLoading(true);
      const t = await getLegalDocument('terms');
      const p = await getLegalDocument('privacy');
      setTerms(t);
      setPrivacy(p);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleAccept = async () => {
    if (!user) {
      Alert.alert('Error', 'Debes estar autenticado');
      return;
    }
    
    try {
      // En una app real, guardarías esto
      setAccepted(true);
      Alert.alert('✅ Aceptado', 'Haz aceptado los términos y política de privacidad');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar tu aceptación');
    }
  };
  
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ff4458" />
      </View>
    );
  }
  
  const currentDoc = activeTab === 'terms' ? terms : privacy;
  
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📄 Términos & Política</Text>
      </View>
      
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'terms' && styles.tabActive]}
          onPress={() => setActiveTab('terms')}
        >
          <Text style={[styles.tabText, activeTab === 'terms' && styles.tabTextActive]}>
            Términos
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'privacy' && styles.tabActive]}
          onPress={() => setActiveTab('privacy')}
        >
          <Text style={[styles.tabText, activeTab === 'privacy' && styles.tabTextActive]}>
            Privacidad
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.docTitle}>{currentDoc?.title}</Text>
        <Text style={styles.docVersion}>Versión {currentDoc?.version}</Text>
        
        <Text style={styles.docContent}>{currentDoc?.content}</Text>
      </ScrollView>
      
      {/* Accept Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={handleAccept}
        >
          <Text style={styles.acceptButtonText}>✓ Acepto Términos y Privacidad</Text>
        </TouchableOpacity>
      </View>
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
    fontSize: 14,
    color: '#999'
  },
  tabTextActive: {
    color: '#ff4458',
    fontWeight: '600'
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16
  },
  docTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4
  },
  docVersion: {
    fontSize: 12,
    color: '#999',
    marginBottom: 16
  },
  docContent: {
    fontSize: 13,
    lineHeight: 22,
    color: '#333'
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff'
  },
  acceptButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#ff4458',
    borderRadius: 8,
    alignItems: 'center'
  },
  acceptButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff'
  }
});
