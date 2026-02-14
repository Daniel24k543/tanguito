/**
 * 📞 VOICE CALL SERVICE - SUPABASE
 * ==================================
 * Integración con Twilio para llamadas y audio
 * Almacenamiento en PostgreSQL vía Supabase
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_NATIVE_SUPABASE_URL || '';
const supabaseKey = process.env.REACT_NATIVE_SUPABASE_ANON_KEY || '';

export interface VoiceSession {
  id: number;
  session_id: string;
  user_id_1: string;
  user_id_2: string;
  started_at: string;
  ended_at?: string;
  duration_seconds: number;
  status: 'active' | 'ended' | 'failed' | 'missed';
  twilio_session_id?: string;
  room_name: string;
}

export interface VoiceToken {
  token: string;
  roomName: string;Supabase {
  private supabase: SupabaseClient;
  private accountSid: string;
  private authToken: string;
  private twimlAppSid: string;

  constructor() {
    this.supabase = createClient(supabaseUrl, supabaseKey);Sid: string;
  private authToken: string;
  private twimlAppSid: string;
  private apiUrl = 'https://api.twilio.com';

  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID || '';
    this.authToken = process.env.TWILIO_AUTH_TOKEN || '';
    this.twimlAppSid = process.env.TWILIO_TWIML_APP_SID || '';

    if (!this.accountSid || !this.authToken) {
      console.warn('⚠️ Twilio credentials missing. Voice calls disabled.');
    }
  }

  /**
   * 📱 Generar token de voz para usuario
   */
  async generateVoiceToken(
    userId: string,
    roomName: string,
    userName: string
  ): Promise<VoiceToken | null> {
    try {
      if (!this.accountSid || !this.authToken) {
        console.warn('Twilio not configured');
        return null;
      }
// Aquí usarías la librería de Twilio para generar token
      // const AccessToken = require('twilio').jwt.AccessToken;
      // const VideoGrant = AccessToken.VideoGrant;

      // const token = new AccessToken(this.accountSid, this.authToken);
      // token.addGrant(new VideoGrant({ room: roomName }));

      return {
        token: 'twilio-token-placeholder', // TODO: Generar con librería Twilio
        roomName,
        userName,
        expiresIn: 3600
        expiresIn: 3600 // 1 hora
      };
    } catch (error) {
      console.error('Error generating voice token:', error);
      return null;
    }
  }

  /**
   * ✅ Iniciar sesión de llamada
   */
  async startVoiceCall(
    userId1: string,
    userId2: string,
    user1Name: string,
    user2Name: string
  ): Promise<{ sessionId: string; tokens: { [key: string]: VoiceToken } } | null> {
    try {
      const db = getDatabase();

      // 1. Verificar que ambos usuarios tienen tokens de voz disponibles
      const user1HasTokens = await this.checkVoiceTokens(userId1);
      const user2HasTokens = await this.checkVoiceTokens(userId2);

      // 1. Verificar que ambos usuarios tienen tokens disponibles
      const user1HasTokens = await this.checkVoiceTokens(userId1);
      const user2HasTokens = await this.checkVoiceTokens(userId2);

      if (!user1HasTokens || !user2HasTokens) {
        console.warn('Insufficient voice tokens');
        return null;
      }

      // 2. Crear sesión de llamada en Supabase
      const roomName = `call-${userId1}-${userId2}-${Date.now()}`;

      const { data: voiceCall, error } = await this.supabase
        .from('voice_calls')
        .insert([
          {
            user_id_1: userId1,
            user_id_2: userId2,
            status: 'active',
            room_name: roomName
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('Error creating voice call:', error);
        return null;
      }

      const sessionId = voiceCall.session_id;

      // 3. Generar tokens para ambos
      const token1 = await this.generateVoiceToken(userId1, roomName, user1Name);
      const token2 = await this.generateVoiceToken(userId2, roomName, user2Name);

      if (!token1 || !token2) {
        throw new Error('Failed to generate tokens');
      }

      // 4kens: {
          [userId1]: token1,
          [userId2]: token2
        }
      };
    } catch (error) {
      console.error('Error starting voice call:', error);
      return null;
    }
  }

  /**
   * 🏁 Finalizar sesión de llamada
   */
  async endVoiceCall(sessionId: string): Promise<boolean> {
    try {
      const db = getDatabase();
      const sessionRef = ref(db, `voiceCallsSessions/${sessionId}`);
      // 1. Obtener datos de la sesión
      const { data: sessionData, error: fetchError } = await this.supabase
        .from('voice_calls')
        .select('*')
        .eq('session_id', sessionId)
        .single();

      if (fetchError || !sessionData) {
        console.error('Error fetching session:', fetchError);
        return false;
      }

      // 2. Calcular duración
      const startedAt = new Date(sessionData.started_at);
      const duration = Math.floor((Date.now() - startedAt.getTime()) / 1000);

      // 3. Actualizar sesión
      const { error: updateError } = await this.supabase
        .from('voice_calls')
        .update({
          status: 'ended',
          ended_at: new Date().toISOString(),
          duration_seconds: duration
        })
        .eq('session_id', sessionId);

      if (updateError) {
        console.error('Error ending call:', updateError);
        return false;
      }{ data, error } = await this.supabase
        .from('user_voice_tokens')
        .select('balance')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error getting voice tokens:', error);
        return 0;
      }

      return data?.balance
        p_end_status: 'ended'
      }return true;
    } catch (error) {
      console.error('Error ending voice call:', error);
      return false;
    }
  }

  /**
   * 🎫 Obtener tokens de voz disponibles del usuario
   */
  async getAvailableVoiceTokens(userId: string): Promise<number> {
    try {{ error } = await this.supabase.rpc('decrement_voice_tokens', {
        p_user_id: userId,
        p_amount: 1
      });

      if (error) {
        console.error('Error consuming voice token:', error);
      }
    } catch (error) {
      console.error('Error consuming voice tokenken:', error);
    }
  }

  /**
   * 📝 Registrar llamada en historial
   */
  private async logVoiceCall(
    userId1: string,
    userId2: string,
    duration: number,
    status: 'completed' | 'failed' | 'cancelled'
  ) {
    try {
      const db = getDatabase();
      const logRef = push(ref(db, 'voiceCallsHistory'));

      await update(logRef, {
        userId1,
        userId2,
        duration,
        status,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('Error logging voice call:', error);
    }
  }

  /**
   * 🎁 Agregar tokens de voz (admin o compra)
   */
  async addVoiceTokens(userId: string, amount: number): Promise<boolean> {
    try {
      const db = getDatabase();
      const userRef = ref(db, `users/${userId}`);
      const userData = (await get(userRef)).val();

      const currentTokens = userData?.voiceTokens || 0;

      await { error } = await this.supabase.rpc('increment_voice_tokens', {
        p_user_id: userId,
        p_amount: amount
      });

      if (error) {
        console.error('Error adding voice tokens:', error);
        return false;
      }
  }

  /**
   * 📊 Obtener historial de llamadas del usuario
   */
  async getCallHistory(userId: string, limit: number = 20): Promise<VoiceSession[]> {
    try {
      const db = getDatabase();
      const sessionsRef = ref(db, 'voiceCallsSessions');
      const snapshot = await get(sessionsRef);

      const calls: VoiceSession[] = [];

      snapsh{ data, error } = await this.supabase
        .from('voice_calls')
        .select('*')
        .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`)
        .order('started_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error getting call history:', error);
        return [];
      }

      return data || []
  /**
   * ⏱️ Obtener tiempo total de llamadas
   */
  async getTotalCallTime(userId: string): Promise<number> {
    try {
      const history = await this.getCallHistory(userId, 1000);
      return history.reduce((total, call) => total + (call.duration || 0), 0);
    } catch (error) {
      console.error('Error calculating total call time:', error);
      return 0;
    }
  }

  /**
   * 🚫 Bloquear usuario de hacer llamadas
   */
  async blockUserFromCalls(userId: string, reason: string): Promise<boolean> {
    try {
      const db = getDatabase();
      await update(ref(db, `users/${userId}`), {
        voiceCallsBlocked: true,
        voiceCallsBlockReason: reason,
        voic{ error } = await this.supabase
        .from('blocked_users')
        .insert([
          {
            blocked_user_id: userId,
            reason,
            block_type: 'temporary'
          }
        ]);

      if (error) {
        console.error('Error blocking user from calls:', error);
        return false;
      }
urn false;
    }
  }

  /**{ error } = await this.supabase
        .from('blocked_users')
        .update({ is_active: false })
        .eq('blocked_user_id', userId);

      if (error) {
        console.error('Error unblocking user from calls:', error);
        return false;
      }
from('voice_calls')
        .select('duration_seconds')
        .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`)
        .eq('status', 'ended');

      if (error) {
        console.error('Error calculating total call time:', error);
        return 0;
      }

      return data?.reduce((total, call) => total + (call.duration_seconds || 0), 0) || 0
      await update(ref(db, `users/${userId}`), {
        voiceCallsBlocked: false,
        voiceCallsBlockReason: null,
        voiceCallsBlockedAt: null
      });
      return true;
    } catch (error) {
      console.error('Error unblocking user from calls:', error);
      return false;
    }Supabase
  }
}

export const voiceCallService = new VoiceCallService();
