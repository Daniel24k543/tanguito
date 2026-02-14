/**
 * 💳 MERCADO PAGO SERVICE - SUPABASE
 * ===================================
 * Sistema de pagos y suscripciones premium
 * Almacenamiento en PostgreSQL vía Supabase
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import axios from 'axios';

const supabaseUrl = process.env.REACT_NATIVE_SUPABASE_URL || '';
const supabaseKey = process.env.REACT_NATIVE_SUPABASE_ANON_KEY || '';

export interface PremiumPlan {
  id: string;
  name: string;
  price_ars: number;
  coins: number;
  tickets: number;
  duration_days: number | null;
  features: string[];
}

export interface CreatePreferenceResponse {
  preferenceId: string;
  initPoint: string;
  sandboxInitPoint: string;
}

export class MercadoPagoServiceSupabase {
  private supabase: SupabaseClient;
  private publicKey: string;
  private accessToken: string;
  private webhookSecret: string;
  private apiUrl = 'https://api.mercadopago.com';

  private plans: Record<string, PremiumPlan> = {
    starter: {
      id: 'starter',
      name: 'Starter',
      price_ars: 299,
      coins: 1000,
      tickets: 5,
      duration_days: 30,
      features: ['1,000 monedas', '5 tickets', '30 días']
    },
    pro: {
      id: 'pro',
      name: 'Pro',
      price_ars: 599,
      coins: 2500,
      tickets: 10,
      duration_days: 30,
      features: ['2,500 monedas', '10 tickets', 'Llamadas ilimitadas', '30 días']
    },
    elite: {
      id: 'elite',
      name: 'Elite',
      price_ars: 999,
      coins: 5000,
      tickets: 25,
      duration_days: 30,
      features: ['5,000 monedas', '25 tickets', 'Badge de Elite', '30 días']
    },
    lifetime: {
      id: 'lifetime',
      name: 'Lifetime',
      price_ars: 4999,
      coins: 50000,
      tickets: 500,
      duration_days: null,
      features: ['50,000 monedas', '500 tickets', 'Premium para siempre', '♾️']
    }
  };

  constructor() {
    this.supabase = createClient(supabaseUrl, supabaseKey);
    this.publicKey = process.env.MERCADO_PAGO_PUBLIC_KEY || '';
    this.accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN || '';
    this.webhookSecret = process.env.MERCADO_PAGO_WEBHOOK_SECRET || '';

    if (!this.accessToken) {
      console.warn('⚠️ Mercado Pago access token missing. Payments disabled.');
    }
  }

  /**
   * 📋 Obtener planes disponibles
   */
  getAvailablePlans(): PremiumPlan[] {
    return Object.values(this.plans);
  }

  /**
   * 💳 Crear preferencia de pago (checkout)
   */
  async createPreference(
    userId: string,
    planId: string,
    email: string,
    description?: string
  ): Promise<CreatePreferenceResponse | null> {
    try {
      const plan = this.plans[planId];
      if (!plan) {
        throw new Error(`Plan ${planId} not found`);
      }

      const preference = {
        items: [
          {
            title: `Tanguito ${plan.name} - ${plan.coins} monedas`,
            description: description || `${plan.coins} monedas + ${plan.tickets} tickets`,
            quantity: 1,
            currency_id: 'ARS',
            unit_price: plan.price_ars
          }
        ],
        payer: {
          email,
          name: 'Tanguito User'
        },
        back_urls: {
          success: `${process.env.APP_URL}/premium/success`,
          failure: `${process.env.APP_URL}/premium/failure`,
          pending: `${process.env.APP_URL}/premium/pending`
        },
        auto_return: 'approved',
        external_reference: `${userId}|${planId}|${Date.now()}`,
        notification_url: `${process.env.WEBHOOK_URL}`,
        metadata: {
          userId,
          planId,
          coins: plan.coins,
          tickets: plan.tickets
        }
      };

      const response = await axios.post(`${this.apiUrl}/checkout/preferences`, preference, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        preferenceId: response.data.id,
        initPoint: response.data.init_point,
        sandboxInitPoint: response.data.sandbox_init_point
      };
    } catch (error: any) {
      console.error('Error creating Mercado Pago preference:', error.response?.data || error.message);
      return null;
    }
  }

  /**
   * 🪝 Procesar webhook de Mercado Pago
   */
  async processWebhook(body: any, headers: Record<string, string>): Promise<boolean> {
    try {
      // 1. Validar firma
      if (!this.validateWebhookSignature(body, headers)) {
        console.error('Invalid webhook signature');
        return false;
      }

      // 2. Extraer información
      const eventType = body.type;
      const paymentId = body.data.id;

      // 3. Obtener detalles del pago
      const paymentDetails = await this.getPaymentDetails(paymentId);
      if (!paymentDetails) {
        console.error('Failed to fetch payment details');
        return false;
      }

      // 4. Guardar webhook en BD
      await this.supabase
        .from('mercado_pago_webhooks')
        .insert([
          {
            mp_event_id: body.id,
            payment_id: paymentId,
            status: paymentDetails.status,
            amount: paymentDetails.transaction_amount,
            currency: paymentDetails.currency_id,
            raw_data: body
          }
        ]);

      // 5. Si el pago fue aprobado, activar premium
      if (paymentDetails.status === 'approved') {
        const external_reference = paymentDetails.external_reference;
        const [userId, planId] = external_reference.split('|');
        const transactionId = paymentId;

        return await this.activatePremium(userId, planId, transactionId);
      }

      return true;
    } catch (error) {
      console.error('Error processing webhook:', error);
      return false;
    }
  }

  /**
   * ✅ Activar premium para usuario
   */
  async activatePremium(userId: string, planId: string, transactionId: string): Promise<boolean> {
    try {
      const plan = this.plans[planId];
      if (!plan) {
        throw new Error(`Plan ${planId} not found`);
      }

      const expiresAt = plan.duration_days
        ? new Date(Date.now() + plan.duration_days * 24 * 60 * 60 * 1000).toISOString()
        : null;

      // 1. Registrar suscripción
      const { error: subError } = await this.supabase
        .from('premium_subscriptions')
        .insert([
          {
            user_id: userId,
            plan_type: planId,
            transaction_id: transactionId,
            coins_amount: plan.coins,
            tickets_amount: plan.tickets,
            price_ars: plan.price_ars,
            expires_at: expiresAt,
            status: 'active'
          }
        ]);

      if (subError) throw subError;

      // 2. Agregar monedas y tickets a usuario
      await this.supabase.rpc('add_coins_to_user', {
        p_user_id: userId,
        p_coins: plan.coins,
        p_reason: `Premium ${planId} purchase`
      });

      // 3. Actualizar usuario a premium
      const { error: updateError } = await this.supabase
        .from('public.users')
        .update({
          is_premium: true,
          premium_expires_at: expiresAt,
          tickets_balance: this.supabase.from('public.users').select('tickets_balance').eq('id', userId)
        })
        .eq('id', userId);

      if (updateError) throw updateError;

      console.log(`✅ Premium activated for user ${userId} - Plan ${planId}`);
      return true;
    } catch (error) {
      console.error('Error activating premium:', error);
      return false;
    }
  }

  /**
   * 📊 Obtener detalles del pago
   */
  async getPaymentDetails(paymentId: string): Promise<any | null> {
    try {
      const response = await axios.get(`${this.apiUrl}/v1/payments/${paymentId}`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching payment details:', error);
      return null;
    }
  }

  /**
   * 🔐 Validar firma del webhook
   */
  private validateWebhookSignature(body: any, headers: Record<string, string>): boolean {
    try {
      // TODO: Implementar validación de firma de Mercado Pago
      // Referencia: https://developers.mercadopago.com/es/docs/checkout-api/webhooks
      const signature = headers['x-signature'] || '';
      const requestId = headers['x-request-id'] || '';

      // Por ahora, si hay webhook secret, validar básicamente
      if (this.webhookSecret) {
        // Validación simplificada
        return signature.length > 0 && requestId.length > 0;
      }

      return true;
    } catch (error) {
      console.error('Error validating webhook signature:', error);
      return false;
    }
  }

  /**
   * 📋 Obtener estado de suscripción premium del usuario
   */
  async getPremiumStatus(userId: string): Promise<{
    isPremium: boolean;
    planType?: string;
    expiresAt?: string;
  }> {
    try {
      const { data, error } = await this.supabase
        .from('premium_subscriptions')
        .select('plan_type, expires_at')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single();

      if (error || !data) {
        return { isPremium: false };
      }

      const expiresAt = new Date(data.expires_at);
      const isExpired = expiresAt < new Date();

      return {
        isPremium: !isExpired,
        planType: data.plan_type,
        expiresAt: data.expires_at
      };
    } catch (error) {
      console.error('Error getting premium status:', error);
      return { isPremium: false };
    }
  }

  /**
   * 😲 Renovar suscripción expirada
   */
  async renewPremium(userId: string, planId: string): Promise<CreatePreferenceResponse | null> {
    try {
      // Simplemente crear nueva preferencia
      const { data: user } = await this.supabase
        .from('public.users')
        .select('email')
        .eq('id', userId)
        .single();

      if (!user) {
        throw new Error('User not found');
      }

      return await this.createPreference(userId, planId, user.email, `Renovación ${planId}`);
    } catch (error) {
      console.error('Error renewing premium:', error);
      return null;
    }
  }

  /**
   * 📞 Obtener historial de transacciones del usuario
   */
  async getTransactionHistory(userId: string, limit: number = 10): Promise<any[]> {
    try {
      const { data, error } = await this.supabase
        .from('premium_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .order('purchased_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting transaction history:', error);
      return [];
    }
  }
}

export const mercadoPagoService = new MercadoPagoServiceSupabase();
