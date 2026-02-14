import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert
} from 'react-native';
import {
  getLegalDocument,
  updateLegalDocument,
  LegalDocument
} from '../services/termsService';

export default function AdminTermsScreen({ navigation }: any) {
  const [terms, setTerms] = useState<LegalDocument | null>(null);
  const [privacy, setPrivacy] = useState<LegalDocument | null>(null);
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(true);
  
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
      Alert.alert('Error', 'No se pudieron cargar los documentos');
    } finally {
      setLoading(false);
    }
  };
  
  const handleEditStart = () => {
    const doc = activeTab === 'terms' ? terms : privacy;
    if (doc) {
      setEditContent(doc.content);
      setEditing(true);
    }
  };
  
  const handleSaveEdit = async () => {
    if (!editContent.trim()) {
      Alert.alert('Error', 'El contenido no puede estar vacío');
      return;
    }
    
    try {
      const doc = activeTab === 'terms' ? terms : privacy;
      if (!doc) return;
      
      const updated: LegalDocument = {
        ...doc,
        content: editContent,
        version: (parseFloat(doc.version) + 0.1).toFixed(1)
      };
      
      await updateLegalDocument(activeTab, updated);
      
      if (activeTab === 'terms') {
        setTerms(updated);
      } else {
        setPrivacy(updated);
      }
      
      setEditing(false);
      Alert.alert('✅ Éxito', `${activeTab === 'terms' ? 'Términos' : 'Privacidad'} actualizado`);
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el documento');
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
        <Text style={styles.title}>📄 Términos y Privacidad</Text>
      </View>
      
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'terms' && styles.tabActive]}
          onPress={() => {
            setActiveTab('terms');
            setEditing(false);
          }}
        >
          <Text style={[styles.tabText, activeTab === 'terms' && styles.tabTextActive]}>
            Términos
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'privacy' && styles.tabActive]}
          onPress={() => {
            setActiveTab('privacy');
            setEditing(false);
          }}
        >
          <Text style={[styles.tabText, activeTab === 'privacy' && styles.tabTextActive]}>
            Privacidad
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {editing ? (
          <View style={styles.editContainer}>
            <Text style={styles.editLabel}>Editar contenido:</Text>
            <TextInput
              style={styles.textArea}
              multiline
              numberOfLines={15}
              value={editContent}
              onChangeText={setEditContent}
              placeholder="Ingresa el contenido aquí..."
            />
            
            <View style={styles.editButtonsRow}>
              <TouchableOpacity
                style={[styles.button, styles.buttonSave]}
                onPress={handleSaveEdit}
              >
                <Text style={styles.buttonText}>💾 Guardar Cambios</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, styles.buttonCancel]}
                onPress={() => setEditing(false)}
              >
                <Text style={styles.buttonText}>✕ Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View>
            <View style={styles.docHeader}>
              <Text style={styles.docTitle}>{currentDoc?.title}</Text>
              <Text style={styles.docVersion}>v{currentDoc?.version}</Text>
            </View>
            
            <Text style={styles.docContent}>{currentDoc?.content}</Text>
            
            <View style={styles.metaInfo}>
              <Text style={styles.metaText}>
                Última actualización: {currentDoc?.lastUpdated
                  ? new Date(currentDoc.lastUpdated).toLocaleDateString('es-AR')
                  : 'N/A'
                }
              </Text>
            </View>
            
            <TouchableOpacity
              style={styles.editMainButton}
              onPress={handleEditStart}
            >
              <Text style={styles.editMainButtonText}>✏️ Editar Documento</Text>
            </TouchableOpacity>
          </View>
        )}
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
  docHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  docTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000'
  },
  docVersion: {
    fontSize: 12,
    color: '#999',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4
  },
  docContent: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
    marginVertical: 16
  },
  metaInfo: {
    marginVertical: 16,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8
  },
  metaText: {
    fontSize: 12,
    color: '#999'
  },
  editMainButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 16,
    backgroundColor: '#ff4458',
    borderRadius: 8,
    alignItems: 'center'
  },
  editMainButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff'
  },
  editContainer: {
    paddingVertical: 16
  },
  editLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#000',
    textAlignVertical: 'top',
    height: 300,
    marginVertical: 8
  },
  editButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonSave: {
    backgroundColor: '#4caf50'
  },
  buttonCancel: {
    backgroundColor: '#999'
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff'
  }
});
