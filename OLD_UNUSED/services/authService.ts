import { auth } from '../config/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { database } from '../config/firebase';
import { ref, set, get } from 'firebase/database';
import { User } from '../types';

export const authService = {
  async register(email: string, password: string, userData: Partial<User>) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      const newUser: User = {
        id: uid,
        email,
        fullName: userData.fullName || '',
        age: userData.age || 0,
        gender: userData.gender || 'Otro',
        dniVerified: false,
        createdAt: new Date(),
        coins: 0,
        isPremium: false,
        referralCode: this.generateReferralCode(),
        referralCount: 0,
        ...userData,
      };

      await set(ref(database, `users/${uid}`), newUser);
      return newUser;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  async login(email: string, password: string) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      const userSnapshot = await get(ref(database, `users/${uid}`));
      return userSnapshot.val();
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  async logout() {
    await signOut(auth);
  },

  async getUser(uid: string): Promise<User | null> {
    const snapshot = await get(ref(database, `users/${uid}`));
    return snapshot.val();
  },

  async updateUser(uid: string, updates: Partial<User>) {
    await set(ref(database, `users/${uid}`), updates, { merge: true });
  },

  generateReferralCode(): string {
    return 'REF_' + Math.random().toString(36).substr(2, 9).toUpperCase();
  },
};
