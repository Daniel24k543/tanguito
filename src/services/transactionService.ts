import { database } from '../config/firebase';
import { ref, set, get, push, query, orderByChild, update } from 'firebase/database';
import { supabase } from '../config/supabase';
import { Transaction } from '../types';

export const transactionService = {
  async createTransaction(data: Omit<Transaction, 'id'>): Promise<Transaction> {
    const transactionRef = push(ref(database, 'transactions'));
    const transaction: Transaction = {
      id: transactionRef.key!,
      ...data,
    };
    await set(transactionRef, transaction);

    // También guardar en Supabase
    await supabase.from('transactions').insert([transaction]);

    return transaction;
  },

  async getUserTransactions(userId: string): Promise<Transaction[]> {
    const snapshot = await get(ref(database, 'transactions'));
    const transactions = snapshot.val() || {};

    return Object.values(transactions)
      .filter((t: any) => t.userId === userId) as Transaction[];
  },

  // Integración Mercado Pago
  async processMercadoPagoPayment(
    userId: string,
    amount: number,
    description: string,
    paymentMethodId?: string
  ) {
    try {
      // Aquí iría la integración real con la API de Mercado Pago
      // Por ahora es un mock
      const transaction = await this.createTransaction({
        userId,
        type: 'purchase',
        amount,
        description,
        status: 'completed',
        createdAt: new Date(),
      });

      return {
        success: true,
        transactionId: transaction.id,
        message: 'Pago procesado exitosamente',
      };
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  async processRefund(transactionId: string) {
    try {
      const transactionRef = ref(database, `transactions/${transactionId}`);
      await update(transactionRef, {
        status: 'refunded',
      });
      return true;
    } catch (error) {
      console.error('Error processing refund:', error);
      return false;
    }
  },

  async getTransactionHistory(userId: string, limit: number = 50) {
    const snapshot = await get(ref(database, 'transactions'));
    const transactions = snapshot.val() || {};

    return Object.values(transactions)
      .filter((t: any) => t.userId === userId)
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit) as Transaction[];
  },
};
