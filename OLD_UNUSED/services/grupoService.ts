import { database } from '../config/firebase';
import { ref, set, get, update, push, query, orderByChild } from 'firebase/database';
import { Grupo } from '../types';

export const grupoService = {
  async createGrupo(data: Omit<Grupo, 'id' | 'createdAt'>): Promise<Grupo> {
    const grupoRef = push(ref(database, 'grupos'));
    const grupo: Grupo = {
      id: grupoRef.key!,
      createdAt: new Date(),
      members: [data.creator],
      ...data,
    };
    await set(grupoRef, grupo);
    return grupo;
  },

  async getAllGrupos(): Promise<Grupo[]> {
    const snapshot = await get(ref(database, 'grupos'));
    const grupos = snapshot.val() || {};
    return Object.values(grupos) as Grupo[];
  },

  async getGrupo(grupoId: string): Promise<Grupo | null> {
    const snapshot = await get(ref(database, `grupos/${grupoId}`));
    return snapshot.val();
  },

  async joinGrupo(grupoId: string, userId: string) {
    const grupoRef = ref(database, `grupos/${grupoId}`);
    const snapshot = await get(grupoRef);
    const grupo = snapshot.val();

    if (grupo.members.length >= (grupo.maxMembers || 100)) {
      throw new Error('Grupo lleno');
    }

    if (!grupo.members.includes(userId)) {
      await update(grupoRef, {
        members: [...grupo.members, userId],
      });
    }
  },

  async leaveGrupo(grupoId: string, userId: string) {
    const grupoRef = ref(database, `grupos/${grupoId}`);
    const snapshot = await get(grupoRef);
    const grupo = snapshot.val();

    await update(grupoRef, {
      members: grupo.members.filter((id: string) => id !== userId),
    });
  },

  async getUserGrupos(userId: string): Promise<Grupo[]> {
    const snapshot = await get(ref(database, 'grupos'));
    const grupos = snapshot.val() || {};

    return Object.values(grupos)
      .filter((grupo: any) => grupo.members.includes(userId)) as Grupo[];
  },

  async getGruposAfiliados(userId: string, limit: number = 3): Promise<Grupo[]> {
    const userGrupos = await this.getUserGrupos(userId);
    return userGrupos.slice(0, limit);
  },
};
