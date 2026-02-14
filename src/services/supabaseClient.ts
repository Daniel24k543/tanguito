import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

/**
 * ════════════════════════════════════════════════════
 * CLIENTE SUPABASE
 * ════════════════════════════════════════════════════
 * Configuración de Supabase para toda la app
 * CERO FIREBASE
 */

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Faltan credenciales de Supabase en app.json > extra'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * ════════════════════════════════════════════════════
 * TIPOS EXPORTADOS
 * ════════════════════════════════════════════════════
 */

export interface User {
  id: string;
  email: string;
  user_metadata?: {
    [key: string]: any;
  };
}

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  photo_url?: string;
  bio?: string;
  age?: number;
  gender?: string;
  location?: string;
  coins_balance: number;
  is_premium: boolean;
  premium_expires_at?: string;
  failed_login_attempts: number;
  referral_code: string;
  created_at: string;
  updated_at: string;
}

export interface Like {
  id: string;
  liker_user_id: string;
  liked_user_id: string;
  created_at: string;
}

export interface Match {
  id: string;
  user_id_1: string;
  user_id_2: string;
  matched_at: string;
  last_message_at?: string;
}

export interface PremiumSubscription {
  id: string;
  user_id: string;
  plan_type: string;
  transaction_id: string;
  mercado_pago_id: string;
  coins_amount: number;
  price_soles: number;
  expires_at: string;
  webhook_verified: boolean;
  status: 'active' | 'expired' | 'cancelled';
  created_at: string;
}
