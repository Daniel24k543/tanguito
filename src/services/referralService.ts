/**
 * 🎁 REFERRAL SERVICE - SUPABASE
 * ================================
 * Sistema de referidos e invitaciones
 * Almacenamiento en PostgreSQL vía Supabase
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_NATIVE_SUPABASE_URL || '';
const supabaseKey = process.env.REACT_NATIVE_SUPABASE_ANON_KEY || '';

export interface ReferralCode {
  userId: string;
  code: string;
  usersReferred: number;
  coinsEarned: number;
  createdAt: string;
  active: boolean;
}

export interface ReferralStat {
  code: string;
  usersReferred: number;
  coinsEarned: number;
}

export class ReferralServiceSupabase {
  private supabase: SupabaseClient;
  private readonly REFERRER_REWARD = 250; // Coins para quien invita
  private readonly REFERRAL_REWARD = 100; // Coins para quien se registra
  private readonly EXPIRATION_DAYS = 30;

  constructor() {
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  /**
   * 🎲 Generar código de referido único
   */
  async generateReferralCode(userId: string): Promise<string> {
    try {
      // Verificar si ya tiene código
      const { data: existing } = await this.supabase
        .from('referral_codes')
        .select('code')
        .eq('user_id', userId)
        .single();

      if (existing) {
        return existing.code;
      }

      // Generar nuevo código (formato: TANG-XXXX-YYYY)
      const code = `TANG-${this.generateRandomCode()}-${this.generateRandomCode()}`;

      // Guardar en BD
      const { error } = await this.supabase
        .from('referral_codes')
        .insert([
          {
            user_id: userId,
            code,
            users_referred: 0,
            coins_earned: 0,
            active: true
          }
        ]);

      if (error) {
        console.error('Error generating referral code:', error);
        throw error;
      }

      return code;
    } catch (error) {
      console.error('Error generating referral code:', error);
      throw error;
    }
  }

  /**
   * ✅ Registrar nuevo usuario con referido
   */
  async registerWithReferral(
    newUserId: string,
    referralCode: string,
    email: string
  ): Promise<boolean> {
    try {
      // 1. Validar código de referido
      const { data: codeData, error: codeError } = await this.supabase
        .from('referral_codes')
        .select('user_id')
        .eq('code', referralCode)
        .eq('active', true)
        .single();

      if (codeError || !codeData) {
        console.warn('Invalid referral code');
        return false;
      }

      const referrerUserId = codeData.user_id;

      // 2. Crear registro de referido
      const { error: referralError } = await this.supabase
        .from('referrals')
        .insert([
          {
            referrer_user_id: referrerUserId,
            referred_user_id: newUserId,
            referral_code: referralCode,
            coins_rewarded: this.REFERRER_REWARD,
            status: 'completed',
            completed_at: new Date().toISOString()
          }
        ]);

      if (referralError) throw referralError;

      // 3. Agregar monedas al referidor (quien invitó)
      await this.supabase.rpc('add_coins_to_user', {
        p_user_id: referrerUserId,
        p_coins: this.REFERRER_REWARD,
        p_reason: 'Referral reward'
      });

      // 4. Agregar monedas al nuevo usuario
      await this.supabase.rpc('add_coins_to_user', {
        p_user_id: newUserId,
        p_coins: this.REFERRAL_REWARD,
        p_reason: 'Signed up via referral'
      });

      // 5. Actualizar contador en referral_codes
      await this.supabase
        .from('referral_codes')
        .update({
          users_referred: await this.getReferredCount(referrerUserId),
          coins_earned: await this.getReferralCoins(referrerUserId)
        })
        .eq('user_id', referrerUserId);

      console.log(
        `✅ Referral registered: ${newUserId} via code ${referralCode} from ${referrerUserId}`
      );
      return true;
    } catch (error) {
      console.error('Error registering with referral:', error);
      return false;
    }
  }

  /**
   * 🎯 Obtener estadísticas de referido del usuario
   */
  async getReferralStats(userId: string): Promise<ReferralStat | null> {
    try {
      // Obtener código
      const { data: codeData } = await this.supabase
        .from('referral_codes')
        .select('code, users_referred, coins_earned')
        .eq('user_id', userId)
        .single();

      if (!codeData) {
        return null;
      }

      return {
        code: codeData.code,
        usersReferred: codeData.users_referred || 0,
        coinsEarned: codeData.coins_earned || 0
      };
    } catch (error) {
      console.error('Error getting referral stats:', error);
      return null;
    }
  }

  /**
   * 🔗 Generar link de compartir (WhatsApp, Instagram, etc)
   */
  generateShareLink(
    code: string,
    platform: 'whatsapp' | 'instagram' | 'twitter' | 'telegram' | 'facebook' | 'direct' = 'direct'
  ): string {
    const appUrl = process.env.APP_URL || 'https://tanguito.app';
    const referralLink = `${appUrl}/register?ref=${code}`;
    const message = `¡Únete a Tanguito! ${code}`;

    switch (platform) {
      case 'whatsapp':
        return `https://wa.me/?text=${encodeURIComponent(`¡Únete a Tanguito conmigo! Usa mi código: ${code} ${referralLink}`)}`;

      case 'instagram':
        return referralLink;

      case 'twitter':
        return `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Estoy en Tanguito, ¡únete con mi código! ${code}`)}`;

      case 'telegram':
        return `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(message)}`;

      case 'facebook':
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`;

      case 'direct':
      default:
        return referralLink;
    }
  }

  /**
   * 👥 Obtener lista de referidos del usuario
   */
  async getUserReferrals(userId: string): Promise<any[]> {
    try {
      const { data, error } = await this.supabase
        .from('referrals')
        .select('referred_user_id, coins_rewarded, status, completed_at, created_at')
        .eq('referrer_user_id', userId)
        .order('completed_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting user referrals:', error);
      return [];
    }
  }

  /**
   * ✅ Validar código de referido
   */
  async validateReferralCode(code: string): Promise<{
    valid: boolean;
    userId?: string;
    expiresAt?: string;
  }> {
    try {
      const { data } = await this.supabase
        .from('referral_codes')
        .select('user_id, active')
        .eq('code', code)
        .single();

      if (!data || !data.active) {
        return { valid: false };
      }

      return {
        valid: true,
        userId: data.user_id
      };
    } catch (error) {
      console.error('Error validating referral code:', error);
      return { valid: false };
    }
  }

  /**
   * 🏆 Obtener top referrers (leaderboard)
   */
  async getTopReferrers(limit: number = 10): Promise<any[]> {
    try {
      const { data, error } = await this.supabase
        .from('referral_codes')
        .select('user_id, users_referred, coins_earned')
        .order('coins_earned', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting top referrers:', error);
      return [];
    }
  }

  /**
   * 🚫 Cancelar referido (si no completó registro)
   */
  async cancelReferral(referralId: number): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('referrals')
        .update({ status: 'cancelled' })
        .eq('id', referralId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error cancelling referral:', error);
      return false;
    }
  }

  /**
   * 🔄 Revertir recompensas (si es necesario)
   */
  async revertReferralReward(referrerId: string, referredId: string): Promise<boolean> {
    try {
      // Obtener monedas de la referencia
      const { data: referral } = await this.supabase
        .from('referrals')
        .select('coins_rewarded')
        .eq('referrer_user_id', referrerId)
        .eq('referred_user_id', referredId)
        .single();

      if (!referral) return false;

      const coinsToRevert = referral.coins_rewarded;

      // Revertir monedas del referidor
      const { error: error1 } = await this.supabase.rpc('add_coins_to_user', {
        p_user_id: referrerId,
        p_coins: -coinsToRevert,
        p_reason: 'Referral reward reverted'
      });

      // Revertir monedas del referido
      const { error: error2 } = await this.supabase.rpc('add_coins_to_user', {
        p_user_id: referredId,
        p_coins: -this.REFERRAL_REWARD,
        p_reason: 'Referral reward reverted'
      });

      if (error1 || error2) throw error1 || error2;

      // Marcar como cancelada
      await this.supabase
        .from('referrals')
        .update({ status: 'cancelled' })
        .eq('referrer_user_id', referrerId)
        .eq('referred_user_id', referredId);

      return true;
    } catch (error) {
      console.error('Error reverting referral reward:', error);
      return false;
    }
  }

  /**
   * 🧮 Utilidades privadas
   */
  private generateRandomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private async getReferredCount(userId: string): Promise<number> {
    try {
      const { count } = await this.supabase
        .from('referrals')
        .select('id', { count: 'exact' })
        .eq('referrer_user_id', userId)
        .eq('status', 'completed');

      return count || 0;
    } catch (error) {
      console.error('Error getting referred count:', error);
      return 0;
    }
  }

  private async getReferralCoins(userId: string): Promise<number> {
    try {
      const { data } = await this.supabase
        .from('referrals')
        .select('coins_rewarded')
        .eq('referrer_user_id', userId)
        .eq('status', 'completed');

      return data?.reduce((sum, r) => sum + (r.coins_rewarded || 0), 0) || 0;
    } catch (error) {
      console.error('Error getting referral coins:', error);
      return 0;
    }
  }
}

export const referralService = new ReferralServiceSupabase();
  },
  alternativeReward: {
    type: 'tickets' as const,
    amount: 1, // 1 ticket como alternativa
    description: '1 ticket por referido'
  },
  expirationDays: 30 // El referido debe registrarse en 30 días
};

export class ReferralService {
  /**
   * 🔗 Generar código de referido único
   */
  generateReferralCode(userId: string): string {
    // Formato: TANG-USERID-RANDOM
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    return `TANG-${userId.split('').slice(0, 4).join('').toUpperCase()}-${random}`;
  }

  /**
   * 📝 Registrar nuevo usuario con referido
   */
  async registerWithReferral(
    newUserId: string,
    referralCode: string,
    newUserEmail: string
  ): Promise<{ success: boolean; message: string; coinsAwarded?: number }> {
    try {
      const db = getDatabase();

      // 1. Buscar al referrer por código
      const referrerSnapshot = await get(
        ref(db, 'users')
      );

      let referrerId: string | null = null;

      referrerSnapshot.forEach((snap) => {
        if (snap.val().referralCode === referralCode) {
          referrerId = snap.key;
        }
      });

      if (!referrerId) {
        return {
          success: false,
          message: 'Código de referido inválido'
        };
      }

      // 2. Crear registro de referral
      const referralRef = push(ref(db, 'referrals'));
      const referralId = referralRef.key;

      await update(referralRef, {
        referrerUserId: referrerId,
        referredUserId: newUserId,
        coinsRewarded: REFERRAL_CONFIG.referrerReward.amount,
        ticketsRewarded: 0,
        createdAt: Date.now(),
        status: 'completed',
        newUserEmail
      });

      // 3. Dar monedas al referrer
      const referrerRef = ref(db, `users/${referrerId}`);
      const referrerData = (await get(referrerRef)).val();

      await update(referrerRef, {
        coins: (referrerData.coins || 0) + REFERRAL_CONFIG.referrerReward.amount,
        referralStats: {
          usersReferred: (referrerData.referralStats?.usersReferred || 0) + 1,
          coinsEarned: (referrerData.referralStats?.coinsEarned || 0) + REFERRAL_CONFIG.referrerReward.amount,
          ticketsEarned: referrerData.referralStats?.ticketsEarned || 0
        }
      });

      // 4. Dar monedas al nuevo usuario (referral)
      const newUserRef = ref(db, `users/${newUserId}`);
      const newUserData = (await get(newUserRef)).val();

      await update(newUserRef, {
        coins: (newUserData.coins || 0) + REFERRAL_CONFIG.referralReward.amount,
        referredBy: referrerId
      });

      // 5. Log de referral exitoso
      await this.logReferralEvent(
        referrerId,
        newUserId,
        'success',
        REFERRAL_CONFIG.referrerReward.amount
      );

      return {
        success: true,
        message: `¡Bienvenido! Has recibido ${REFERRAL_CONFIG.referralReward.amount} monedas`,
        coinsAwarded: REFERRAL_CONFIG.referralReward.amount
      };
    } catch (error) {
      console.error('Error registering with referral:', error);
      return {
        success: false,
        message: 'Error al procesar el referido'
      };
    }
  }

  /**
   * 💫 Obtener código de referido del usuario
   */
  async getUserReferralCode(userId: string): Promise<string | null> {
    try {
      const db = getDatabase();
      const userRef = ref(db, `users/${userId}`);
      const userData = (await get(userRef)).val();

      return userData?.referralCode || null;
    } catch (error) {
      console.error('Error getting referral code:', error);
      return null;
    }
  }

  /**
   * 📊 Obtener estadísticas de referidos del usuario
   */
  async getReferralStats(userId: string): Promise<{
    code: string;
    usersReferred: number;
    coinsEarned: number;
    ticketsEarned: number;
    shareLink: string;
  }> {
    try {
      const db = getDatabase();
      const userRef = ref(db, `users/${userId}`);
      const userData = (await get(userRef)).val();

      const code = userData?.referralCode || '';
      const stats = userData?.referralStats || {
        usersReferred: 0,
        coinsEarned: 0,
        ticketsEarned: 0
      };

      return {
        code,
        ...stats,
        shareLink: `https://tanguito.app/referral/${code}` // o tu dominio
      };
    } catch (error) {
      console.error('Error getting referral stats:', error);
      return {
        code: '',
        usersReferred: 0,
        coinsEarned: 0,
        ticketsEarned: 0,
        shareLink: ''
      };
    }
  }

  /**
   * 🔗 Obtener link de referido shareable
   */
  generateShareLink(referralCode: string): string {
    // Formato: WhatsApp, Instagram, etc
    const baseLink = `https://tanguito.app/referral/${referralCode}`;
    const message = encodeURIComponent(
      `🔥 ¡Únete a Tanguito! Somos la app de dating más cool. Usa mi código: ${referralCode} y gana 100 monedas gratis! 💰`
    );

    return {
      whatsapp: `https://wa.me/?text=${message}%20${baseLink}`,
      instagram: `https://instagram.com/share?url=${baseLink}`,
      facebook: `https://facebook.com/sharer/sharer.php?u=${baseLink}`,
      twitter: `https://twitter.com/intent/tweet?text=${message}&url=${baseLink}`,
      telegram: `https://t.me/share/url?url=${baseLink}&text=${message}`,
      direct: baseLink
    };
  }

  /**
   * 📋 Listar todos los referidos del usuario
   */
  async getUserReferrals(userId: string) {
    try {
      const db = getDatabase();
      const referralsRef = ref(db, 'referrals');
      const snapshot = await get(referralsRef);

      const userReferrals = [];

      snapshot.forEach((snap) => {
        const referral = snap.val();
        if (referral.referrerUserId === userId) {
          userReferrals.push({
            id: snap.key,
            ...referral
          });
        }
      });

      return userReferrals.sort((a, b) => b.createdAt - a.createdAt);
    } catch (error) {
      console.error('Error listing referrals:', error);
      return [];
    }
  }

  /**
   * 🎯 Validar código de referido antes de usar
   */
  async validateReferralCode(code: string): Promise<{
    valid: boolean;
    userId?: string;
    userName?: string;
    coinsReward?: number;
  }> {
    try {
      const db = getDatabase();
      const usersRef = ref(db, 'users');
      const snapshot = await get(usersRef);

      let result = {
        valid: false
      };

      snapshot.forEach((snap) => {
        if (snap.val().referralCode === code) {
          result = {
            valid: true,
            userId: snap.key,
            userName: snap.val().fullName,
            coinsReward: REFERRAL_CONFIG.referralReward.amount
          };
        }
      });

      return result;
    } catch (error) {
      console.error('Error validating referral code:', error);
      return { valid: false };
    }
  }

  /**
   * 🚫 Cancelar referido (si no se completó)
   */
  async cancelReferral(referralId: string): Promise<boolean> {
    try {
      const db = getDatabase();
      await update(ref(db, `referrals/${referralId}`), {
        status: 'cancelled'
      });
      return true;
    } catch (error) {
      console.error('Error cancelling referral:', error);
      return false;
    }
  }

  /**
   * 📝 Log de evento de referido
   */
  private async logReferralEvent(
    referrerId: string,
    referredId: string,
    status: 'success' | 'failed' | 'pending',
    coinsRewarded: number
  ) {
    try {
      const db = getDatabase();
      const logRef = push(ref(db, 'referralLogs'));

      await update(logRef, {
        referrerId,
        referredId,
        status,
        coinsRewarded,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('Error logging referral:', error);
    }
  }

  /**
   * 🏆 Top referrers (admin)
   */
  async getTopReferrers(limit: number = 10) {
    try {
      const db = getDatabase();
      const usersRef = ref(db, 'users');
      const snapshot = await get(usersRef);

      const referrers = [];

      snapshot.forEach((snap) => {
        const user = snap.val();
        if (user.referralStats?.usersReferred > 0) {
          referrers.push({
            userId: snap.key,
            name: user.fullName,
            usersReferred: user.referralStats.usersReferred,
            coinsEarned: user.referralStats.coinsEarned
          });
        }
      });

      return referrers
        .sort((a, b) => b.usersReferred - a.usersReferred)
        .slice(0, limit);
    } catch (error) {
      console.error('Error getting top referrers:', error);
      return [];
    }
  }
}

export const referralService = new ReferralService();
