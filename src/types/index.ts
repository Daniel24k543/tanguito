export interface User {
  id: string;
  email: string;
  fullName: string;
  profileImage?: string;
  bio?: string;
  age: number;
  gender: 'M' | 'F' | 'Otro';
  location?: string;
  dniVerified: boolean;
  dniNumber?: string;
  createdAt: Date;
  coins: number;
  isPremium: boolean;
  photos?: string[];
  referralCode?: string;
  referralCount?: number;
}

export interface Match {
  id: string;
  userId1: string;
  userId2: string;
  status: 'matched' | 'unmatched';
  createdAt: Date;
  messages?: Message[];
}

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  createdAt: Date;
  read: boolean;
}

export interface Sorteo {
  id: string;
  title: string;
  description: string;
  prizes: string[];
  participants: string[];
  winners?: string[];
  drawDate: Date;
  createdAt: Date;
  active: boolean;
}

export interface Grupo {
  id: string;
  name: string;
  description: string;
  creator: string;
  members: string[];
  maxMembers?: number;
  isMonetized: boolean;
  monthlyPrice?: number;
  profileImage?: string;
  createdAt: Date;
}

export interface Moneda {
  userId: string;
  balance: number;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'purchase' | 'reward' | 'withdrawal';
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
}
