import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image
} from 'react-native';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import {
  sendChatMessage,
  subscribeToChatMessages,
  markMessageAsRead,
  ChatMessage,
  getOrCreateChat
} from '../services/chatService';

export default function ChatScreen({ route, navigation }: any) {
  const { otherUserId, otherUserName } = route.params || {};
  
  const user = useAuthStore(state => state.user);
  const { messages, currentChat, addMessage, setMessages } = useChatStore();
  
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  
  useEffect(() => {
    if (!user || !otherUserId) return;
    
    initializeChat();
  }, [user, otherUserId]);
  
  const initializeChat = async () => {
    try {
      setLoading(true);
      const id = await getOrCreateChat(user!.id, otherUserId);
      setChatId(id);
      
      // Subscribe to real-time messages
      const unsubscribe = subscribeToChatMessages(id, (msgs) => {
        setMessages(msgs);
      });
      
      return unsubscribe;
    } catch (error) {
      console.error('Error initializing chat:', error);
      Alert.alert('Error', 'No se pudo cargar el chat');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSendMessage = async () => {
    if (!text.trim() || !chatId) return;
    
    try {
      setSending(true);
      const messageText = text;
      setText('');
      
      await sendChatMessage(
        chatId,
        user!.id,
        user!.fullName,
        messageText
      );
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'No se pudo enviar el mensaje');
      setText(text);
    } finally {
      setSending(false);
    }
  };
  
  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isOwn = item.senderId === user?.id;
    
    return (
      <View style={[
        styles.messageContainer,
        isOwn ? styles.ownMessage : styles.otherMessage
      ]}>
        {!isOwn && (
          <Text style={styles.senderName}>{item.senderName}</Text>
        )}
        <View style={[
          styles.messageBubble,
          isOwn ? styles.ownBubble : styles.otherBubble
        ]}>
          {item.type === 'text' && (
            <Text style={[
              styles.messageText,
              isOwn ? styles.ownText : styles.otherText
            ]}>
              {item.text}
            </Text>
          )}
          
          {item.type === 'image' && item.mediaUrl && (
            <Image
              source={{ uri: item.mediaUrl }}
              style={styles.mediaMessage}
            />
          )}
        </View>
        <Text style={styles.timestamp}>
          {new Date(item.timestamp).toLocaleTimeString('es-AR', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>
      </View>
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
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{otherUserName || 'Chat'}</Text>
        <View style={styles.headerSpacer} />
      </View>
      
      {messages.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>📬 Sin mensajes aún</Text>
          <Text style={styles.emptySubtext}>¡Comienza la conversación!</Text>
        </View>
      ) : (
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          inverted={false}
        />
      )}
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Escribe un mensaje..."
          value={text}
          onChangeText={setText}
          multiline
          maxLength={500}
          editable={!sending}
          placeholderTextColor="#999"
        />
        <TouchableOpacity
          style={[styles.sendButton, sending && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={sending || !text.trim()}
        >
          <Text style={styles.sendButtonText}>
            {sending ? '⏳' : '✉️'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  backButton: {
    fontSize: 16,
    color: '#ff4458'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000'
  },
  headerSpacer: {
    width: 30
  },
  messagesList: {
    paddingHorizontal: 12,
    paddingVertical: 12
  },
  messageContainer: {
    marginVertical: 8,
    flexDirection: 'column'
  },
  ownMessage: {
    alignItems: 'flex-end'
  },
  otherMessage: {
    alignItems: 'flex-start'
  },
  senderName: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    marginLeft: 12
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginHorizontal: 4
  },
  ownBubble: {
    backgroundColor: '#ff4458'
  },
  otherBubble: {
    backgroundColor: '#f0f0f0'
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20
  },
  ownText: {
    color: '#fff'
  },
  otherText: {
    color: '#000'
  },
  mediaMessage: {
    width: 200,
    height: 200,
    borderRadius: 8
  },
  timestamp: {
    fontSize: 11,
    color: '#999',
    marginHorizontal: 12,
    marginTop: 4
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000'
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff'
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 15
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ff4458',
    justifyContent: 'center',
    alignItems: 'center'
  },
  sendButtonDisabled: {
    opacity: 0.5
  },
  sendButtonText: {
    fontSize: 20
  }
});
