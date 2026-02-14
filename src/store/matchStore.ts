import { create } from 'zustand';
import { Match } from '../types';

interface MatchState {
  matches: Match[];
  currentMatch: Match | null;
  setMatches: (matches: Match[]) => void;
  setCurrentMatch: (match: Match | null) => void;
  addMatch: (match: Match) => void;
}

export const useMatchStore = create<MatchState>((set) => ({
  matches: [],
  currentMatch: null,
  setMatches: (matches) => set({ matches }),
  setCurrentMatch: (match) => set({ currentMatch: match }),
  addMatch: (match) => set((state) => ({ matches: [...state.matches, match] })),
}));
