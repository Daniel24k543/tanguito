import { database } from '../config/firebase';
import { ref, set, get, update, push, query, orderByChild, limitToLast } from 'firebase/database';
import { Sorteo } from '../types';

export const sorteoService = {
  async createSorteo(data: Omit<Sorteo, 'id' | 'createdAt'>): Promise<Sorteo> {
    const sorteoRef = push(ref(database, 'sorteos'));
    const sorteo: Sorteo = {
      id: sorteoRef.key!,
      createdAt: new Date(),
      ...data,
    };
    await set(sorteoRef, sorteo);
    return sorteo;
  },

  async getAllSorteos(): Promise<Sorteo[]> {
    const snapshot = await get(ref(database, 'sorteos'));
    const sorteos = snapshot.val() || {};
    return Object.values(sorteos) as Sorteo[];
  },

  async joinSorteo(sorteoId: string, userId: string) {
    const sorteoRef = ref(database, `sorteos/${sorteoId}`);
    const snapshot = await get(sorteoRef);
    const sorteo = snapshot.val();
    
    if (!sorteo.participants) {
      sorteo.participants = [];
    }
    
    if (!sorteo.participants.includes(userId)) {
      await update(sorteoRef, {
        participants: [...sorteo.participants, userId],
      });
    }
  },

  async drawWinner(sorteoId: string): Promise<string[]> {
    const sorteoRef = ref(database, `sorteos/${sorteoId}`);
    const snapshot = await get(sorteoRef);
    const sorteo = snapshot.val();
    
    if (!sorteo.participants || sorteo.participants.length === 0) {
      return [];
    }

    const winners: string[] = [];
    for (let i = 0; i < Math.min(sorteo.prizes.length, sorteo.participants.length); i++) {
      const randomIndex = Math.floor(Math.random() * sorteo.participants.length);
      winners.push(sorteo.participants.splice(randomIndex, 1)[0]);
    }

    await update(sorteoRef, {
      winners,
      active: false,
    });

    return winners;
  },

  async getUserSorteos(userId: string): Promise<Sorteo[]> {
    const snapshot = await get(ref(database, 'sorteos'));
    const sorteos = snapshot.val() || {};

    return Object.values(sorteos)
      .filter((sorteo: any) => sorteo.participants.includes(userId)) as Sorteo[];
  },
};
