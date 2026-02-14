import { database, storage } from '../config/firebase';
import { ref, set, get, update, query, orderByChild, equalTo } from 'firebase/database';
import { User } from '../types';

export const userService = {
  async verifyDNI(userId: string, dniNumber: string) {
    try {
      await update(ref(database, `users/${userId}`), {
        dniVerified: true,
        dniNumber,
      });
      return true;
    } catch (error) {
      console.error('Error verifying DNI:', error);
      return false;
    }
  },

  async getUserProfile(userId: string): Promise<User | null> {
    const snapshot = await get(ref(database, `users/${userId}`));
    return snapshot.val();
  },

  async updateProfile(userId: string, data: Partial<User>) {
    await update(ref(database, `users/${userId}`), data);
  },

  async addCoins(userId: string, amount: number) {
    const userRef = ref(database, `users/${userId}`);
    const snapshot = await get(userRef);
    const user = snapshot.val();
    await update(userRef, {
      coins: (user.coins || 0) + amount,
    });
  },

  async deductCoins(userId: string, amount: number) {
    const userRef = ref(database, `users/${userId}`);
    const snapshot = await get(userRef);
    const user = snapshot.val();
    const newBalance = (user.coins || 0) - amount;
    
    if (newBalance < 0) {
      throw new Error('Insufficient coins');
    }

    await update(userRef, {
      coins: newBalance,
    });
    return newBalance;
  },

  async setPremium(userId: string, isPremium: boolean) {
    await update(ref(database, `users/${userId}`), { isPremium });
  },

  async increaseReferralCount(userId: string) {
    const userRef = ref(database, `users/${userId}`);
    const snapshot = await get(userRef);
    const user = snapshot.val();
    await update(userRef, {
      referralCount: (user.referralCount || 0) + 1,
    });
  },
};
