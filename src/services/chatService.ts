import { database } from '../config/firebase';
import { ref, set, get, push, update, onValue, off, query, orderByChild, endAt, limitToLast } from 'firebase/database';

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  read: boolean;
  type: 'text' | 'image' | 'audio' | 'video';
  mediaUrl?: string;
}

export interface ChatRoom {
  id: string;
  participants: string[];
  lastMessage: string;
  lastMessageTime: number;
  unreadCount: Record<string, number>;
  createdAt: number;
  isActive: boolean;
}

// Crear o obtener chat entre dos usuarios
export async function getOrCreateChat(userId1: string, userId2: string): Promise<string> {
  try {
    const chatId = [userId1, userId2].sort().join(':');
    const chatRef = ref(database, `chats/${chatId}`);
    const existing = await get(chatRef);
    
    if (existing.exists()) {
      return chatId;
    }
    
    // Crear nuevo chat
    const chatRoom: ChatRoom = {
      id: chatId,
      participants: [userId1, userId2],
      lastMessage: '',
      lastMessageTime: Date.now(),
      unreadCount: { [userId1]: 0, [userId2]: 0 },
      createdAt: Date.now(),
      isActive: true
    };
    
    await set(chatRef, chatRoom);
    return chatId;
  } catch (error) {
    console.error('❌ Error getting/creating chat:', error);
    throw error;
  }
}

// Enviar mensaje en tiempo real
export async function sendChatMessage(
  chatId: string,
  senderId: string,
  senderName: string,
  text: string
): Promise<string> {
  try {
    const messagesRef = ref(database, `chats/${chatId}/messages`);
    const newMessageRef = push(messagesRef);
    
    const message: ChatMessage = {
      id: newMessageRef.key!,
      matchId: chatId,
      senderId,
      senderName,
      text,
      timestamp: Date.now(),
      read: false,
      type: 'text'
    };
    
    await set(newMessageRef, message);
    
    // Actualizar último mensaje en la sala
    await update(ref(database, `chats/${chatId}`), {
      lastMessage: text,
      lastMessageTime: Date.now()
    });
    
    return newMessageRef.key!;
  } catch (error) {
    console.error('❌ Error sending message:', error);
    throw error;
  }
}

// Obtener mensajes de un chat (últimos 50)
export async function getChatMessages(chatId: string, limit: number = 50): Promise<ChatMessage[]> {
  try {
    const messagesRef = query(
      ref(database, `chats/${chatId}/messages`),
      limitToLast(limit)
    );
    
    const snapshot = await get(messagesRef);
    if (snapshot.exists()) {
      const messages: ChatMessage[] = [];
      snapshot.forEach((childSnapshot) => {
        messages.push(childSnapshot.val());
      });
      return messages.reverse(); // Más antiguos primero
    }
    
    return [];
  } catch (error) {
    console.error('❌ Error getting chat messages:', error);
    return [];
  }
}

// Listener en tiempo real de mensajes
export function subscribeToChatMessages(
  chatId: string,
  callback: (messages: ChatMessage[]) => void
): () => void {
  const messagesRef = ref(database, `chats/${chatId}/messages`);
  
  const unsubscribe = onValue(messagesRef, (snapshot) => {
    const messages: ChatMessage[] = [];
    if (snapshot.exists()) {
      snapshot.forEach((childSnapshot) => {
        messages.push(childSnapshot.val());
      });
    }
    callback(messages.sort((a, b) => a.timestamp - b.timestamp));
  });
  
  return () => unsubscribe();
}

// Marcar mensaje como leído
export async function markMessageAsRead(chatId: string, messageId: string): Promise<void> {
  try {
    await update(ref(database, `chats/${chatId}/messages/${messageId}`), {
      read: true
    });
  } catch (error) {
    console.error('❌ Error marking message as read:', error);
  }
}

// Obtener chats del usuario
export async function getUserChats(userId: string): Promise<ChatRoom[]> {
  try {
    const chatsRef = ref(database, 'chats');
    const snapshot = await get(chatsRef);
    
    if (snapshot.exists()) {
      const userChats: ChatRoom[] = [];
      snapshot.forEach((childSnapshot) => {
        const chat = childSnapshot.val();
        if (chat.participants && chat.participants.includes(userId)) {
          userChats.push(chat);
        }
      });
      
      // Ordenar por último mensaje
      return userChats.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
    }
    
    return [];
  } catch (error) {
    console.error('❌ Error getting user chats:', error);
    return [];
  }
}

// Listener en tiempo real de chats del usuario
export function subscribeToUserChats(
  userId: string,
  callback: (chats: ChatRoom[]) => void
): () => void {
  const chatsRef = ref(database, 'chats');
  
  const unsubscribe = onValue(chatsRef, (snapshot) => {
    const userChats: ChatRoom[] = [];
    if (snapshot.exists()) {
      snapshot.forEach((childSnapshot) => {
        const chat = childSnapshot.val();
        if (chat.participants && chat.participants.includes(userId)) {
          userChats.push(chat);
        }
      });
    }
    callback(userChats.sort((a, b) => b.lastMessageTime - a.lastMessageTime));
  });
  
  return () => unsubscribe();
}

// Eliminar chat (marcar como inactivo)
export async function deleteChat(chatId: string): Promise<void> {
  try {
    await update(ref(database, `chats/${chatId}`), {
      isActive: false
    });
  } catch (error) {
    console.error('❌ Error deleting chat:', error);
    throw error;
  }
}

// Moderar mensaje (admin) - Eliminar contenido
export async function moderateMessage(
  chatId: string,
  messageId: string,
  action: 'delete' | 'flag' | 'warn'
): Promise<void> {
  try {
    if (action === 'delete') {
      await update(ref(database, `chats/${chatId}/messages/${messageId}`), {
        text: '[Mensaje eliminado por violación de normas]',
        moderated: true
      });
    } else if (action === 'flag') {
      await update(ref(database, `chats/${chatId}/messages/${messageId}`), {
        flagged: true,
        flaggedAt: Date.now()
      });
    }
  } catch (error) {
    console.error('❌ Error moderating message:', error);
    throw error;
  }
}

// Bloquear usuario en chat
export async function blockUserInChat(chatId: string, blockedUserId: string): Promise<void> {
  try {
    await update(ref(database, `chats/${chatId}`), {
      blockedUsers: {
        [blockedUserId]: true
      }
    });
  } catch (error) {
    console.error('❌ Error blocking user:', error);
    throw error;
  }
}
