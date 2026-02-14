import { database } from '../config/firebase';
import { ref, set, get, update, query, orderByChild, startAt, endAt, limitToFirst, push, increment } from 'firebase/database';
import { Match } from '../types';

export const matchService = {
  async createMatch(userId1: string, userId2: string): Promise<Match> {
    const newMatchRef = push(ref(database, 'matches'));
    const match: Match = {
      id: newMatchRef.key!,
      userId1,
      userId2,
      status: 'matched',
      createdAt: new Date(),
      messages: [],
    };
    await set(newMatchRef, match);
    return match;
  },

  async getUserMatches(userId: string): Promise<Match[]> {
    try {
      const matchesRef = ref(database, 'matches');
      const matchesSnapshot = await get(matchesRef);
      const matches = matchesSnapshot.val() || {};
      
      return Object.values(matches)
        .filter((match: any) => match.userId1 === userId || match.userId2 === userId)
        .filter((match: any) => match.status === 'matched') as Match[];
    } catch (error) {
      console.error('Error getting matches:', error);
      return [];
    }
  },

  async sendMessage(matchId: string, senderId: string, text: string) {
    const messageRef = push(ref(database, `matches/${matchId}/messages`));
    const message = {
      id: messageRef.key!,
      matchId,
      senderId,
      text,
      createdAt: new Date(),
      read: false,
    };
    await set(messageRef, message);
    return message;
  },

  async getMessages(matchId: string) {
    const snapshot = await get(ref(database, `matches/${matchId}/messages`));
    return snapshot.val() || {};
  },

  async markMessageAsRead(matchId: string, messageId: string) {
    await update(ref(database, `matches/${matchId}/messages/${messageId}`), {
      read: true,
    });
  },

  async unmatchUser(matchId: string) {
    await update(ref(database, `matches/${matchId}`), {
      status: 'unmatched',
    });
  },
};
