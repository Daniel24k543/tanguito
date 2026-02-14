import { create } from 'zustand';
import { Sorteo, Grupo } from '../types';

interface AppState {
  sorteos: Sorteo[];
  grupos: Grupo[];
  userGroups: string[];
  userSorteos: string[];
  setSorteos: (sorteos: Sorteo[]) => void;
  setGrupos: (grupos: Grupo[]) => void;
  setUserGroups: (groups: string[]) => void;
  setUserSorteos: (sorteos: string[]) => void;
  addUserToGroup: (groupId: string) => void;
  removeUserFromGroup: (groupId: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sorteos: [],
  grupos: [],
  userGroups: [],
  userSorteos: [],
  setSorteos: (sorteos) => set({ sorteos }),
  setGrupos: (grupos) => set({ grupos }),
  setUserGroups: (groups) => set({ userGroups: groups }),
  setUserSorteos: (sorteos) => set({ userSorteos: sorteos }),
  addUserToGroup: (groupId) => set((state) => ({ 
    userGroups: [...state.userGroups, groupId] 
  })),
  removeUserFromGroup: (groupId) => set((state) => ({
    userGroups: state.userGroups.filter(id => id !== groupId)
  })),
}));
