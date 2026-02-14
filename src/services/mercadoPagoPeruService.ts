/**
 * 💳 MERCADO PAGO PERÚ - SERVICIO DE PAGOS
 * ════════════════════════════════════════════════════════════
 * 
 * Integración completa con Mercado Pago Checkout Pro
 * Para: Tanguito Oro Premium
 * Moneda: Soles Peruanos (PEN)
 * 
 * Flow:
 * 1. Cliente crea preferencia
 * 2. Redirige a Mercado Pago
 * 3. Usuario paga
 * 4. Webhook de MP → Edge Function
 * 5. Edge Function activa premium
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ════════════════════════════════════════════════════════════
// TIPOS
// ════════════════════════════════════════════════════════════

interface MercadoPagoPreference {
  items: Array<{
    title: string;
    description: string;
    quantity: number;
    currency_id: string;
    unit_price: number;
  }>;
  external_reference: string; // userId|planId|timestamp
  payer: {
    email: string;
    first_name?: string;
    last_name?: string;
  };
  notification_url: string;
  back_url: string;
  success_url: string;
  pending_url: string;
  failure_url: string;
  auto_return: string;
  payment_config?: {
    installments?: number;
  };
}

interface PaymentPlan {
  id: string;
  name: string;
  description: string;
  price_soles: number;
  coins: number;
  like_reveals: number;
  duration_days: number;
}

// ════════════════════════════════════════════════════════════
// PLANES
// ════════════════════════════════════════════════════════════

const PAYMENT_PLANS: Record<string, PaymentPlan> = {
  'tanguito-oro': {
    id: 'tanguito-oro',
    name: 'Tanguito Oro',
    description: 'Premium plan - Ver quién te lika + 500 tokens',
    price_soles: 9.99,
    coins: 500,
    like_reveals: 999, // Ilimitado
    duration_days: 30,
  },
  'tanguito-pro': {
    id: 'tanguito-pro',
    name: 'Tanguito Pro',
    description: 'Premium plan - Mejor experiencia',
    price_soles: 14.99,
    coins: 1000,
    like_reveals: 999,
    duration_days: 30,
  },
  'tanguito-elite': {
    id: 'tanguito-elite',
    name: 'Tanguito Elite',
    description: 'Premium plan - Máximos beneficios',
    price_soles: 24.99,
    coins: 2500,
    like_reveals: 999,
    duration_days: 30,
  },
};

// ════════════════════════════════════════════════════════════
// SERVICIO
// ════════════════════════════════════════════════════════════

export class MercadoPagoPeruService {
  private supabase: SupabaseClient;
  private accessToken: string;
  private isProduction: boolean;

  constructor(
    accessToken: string,
    isProduction: boolean = false,
    supabaseClient?: SupabaseClient
  ) {
    this.accessToken = accessToken;
    this.isProduction = isProduction;
    this.supabase =
      supabaseClient ||
      createClient(
        process.env.REACT_NATIVE_SUPABASE_URL || '',
        process.env.REACT_NATIVE_SUPABASE_ANON_KEY || ''
      );
  }

  /**
   * 💰 Crear preferencia de pago
   */
  async createPaymentPreference(
    userId: string,
    planId: string,
    email: string,
    firstName?: string,
    lastName?: string
  ): Promise<{
    preferenceId: string;
    initPoint: string;
    sandboxInitPoint?: string;
  } | null> {
    try {
      const plan = PAYMENT_PLANS[planId];
      if (!plan) {
        console.error(`❌ Plan no encontrado: ${planId}`);
        return null;
      }

      const timestamp = Date.now();
      const externalReference = `${userId}|${planId}|${timestamp}`;

      const preference: MercadoPagoPreference = {
        items: [
          {
            title: plan.name,
            description: plan.description,
            quantity: 1,
            currency_id: 'PEN',
            unit_price: plan.price_soles,
          },
        ],
        external_reference: externalReference,
        payer: {
          email,
          first_name: firstName || 'Cliente',
          last_name: lastName || 'Tanguito',
        },
        notification_url: process.env.WEBHOOK_URL || '',
        back_url: this.getDeepLinkUrl('SubscriptionScreen'),
        success_url: this.getDeepLinkUrl('PaymentSuccess'),
        pending_url: this.getDeepLinkUrl('PaymentPending'),
        failure_url: this.getDeepLinkUrl('PaymentFailure'),
        auto_return: 'approved',
        payment_config: {
          installments: 1,
        },
      };

      console.log('💳 Creando preferencia para:', email);
      console.log('📍 External reference:', externalReference);

      const response = await fetch(
        'https://api.mercadopago.com/checkout/preferences',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(preference),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        console.error('❌ Error de MP API:', error);
        return null;
      }

      const data = (await response.json()) as any;

      return {
        preferenceId: data.id,
        initPoint: data.init_point,
        sandboxInitPoint: data.sandbox_init_point,
      };
    } catch (error) {
      console.error('❌ Error creando preferencia:', error);
      return null;
    }
  }

  /**
   * 🔐 Obtener detalles del pago desde MP API
   */
  async getPaymentDetails(paymentId: number): Promise<any | null> {
    try {
      const response = await fetch(
        `https://api.mercadopago.com/v1/payments/${paymentId}`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        console.error(`❌ Error obteniendo pago ${paymentId}`);
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('❌ Error en getPaymentDetails:', error);
      return null;
    }
  }

  /**
   * ✅ Activar premium después de pago confirmado
   * SOLO el webhook debe llamar esta función
   */
  async activatePremiumFromWebhook(
    userId: string,
    planId: string,
    mercadoPagoId: string
  ): Promise<boolean> {
    try {
      const plan = PAYMENT_PLANS[planId];
      if (!plan) return false;

      // Calcular expiración
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + plan.duration_days);

      // 1. Actualizar perfil (premium)
      const { error: profileError } = await this.supabase
        .from('profiles')
        .update({
          is_premium: true,
          premium_expires_at: expiresAt.toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (profileError) {
        console.error('❌ Error actualizando premium:', profileError);
        return false;
      }

      // 2. Registrar suscripción
      const { error: subError } = await this.supabase
        .from('premium_subscriptions')
        .insert([
          {
            user_id: userId,
            plan_type: planId,
            mercado_pago_id: mercadoPagoId,
            coins_amount: plan.coins,
            price_soles: plan.price_soles,
            purchased_at: new Date().toISOString(),
            expires_at: expiresAt.toISOString(),
            status: 'active',
            webhook_verified: true,
          },
        ]);

      if (subError) {
        console.error('❌ Error registrando suscripción:', subError);
        return false;
      }

      // 3. Agregar coins (Bonus del 14 de Feb: +500)
      const bonus = new Date().getDate() === 14 ? 500 : 0;
      const totalCoins = plan.coins + bonus;

      await this.supabase.rpc('add_coins_to_user', {
        p_user_id: userId,
        p_coins: totalCoins,
        p_reason: `${planId} purchase${bonus > 0 ? ' + Valentine bonus' : ''}`,
      });

      console.log(
        `✅ Premium activado para usuario ${userId} - ${totalCoins} coins`
      );
      return true;
    } catch (error) {
      console.error('❌ Error activando premium:', error);
      return false;
    }
  }

  /**
   * 🔗 Obtener URLs de deep link
   */
  private getDeepLinkUrl(path: string): string {
    const baseUrl = process.env.DEEP_LINK_BASE || 'tanguito://';
    return `${baseUrl}${path}`;
  }

  /**
   * 📋 Obtener plans disponibles
   */
  getAvailablePlans(): PaymentPlan[] {
    return Object.values(PAYMENT_PLANS);
  }

  /**
   * 💳 Obtener plan por ID
   */
  getPlanById(planId: string): PaymentPlan | null {
    return PAYMENT_PLANS[planId] || null;
  }

  /**
   * 📊 Obtener historial de compras del usuario
   */
  async getPaymentHistory(
    userId: string,
    limit: number = 10
  ): Promise<any[] | null> {
    try {
      const { data, error } = await this.supabase
        .from('premium_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .order('purchased_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('❌ Error obteniendo historial:', error);
      return null;
    }
  }

  /**
   * 🎁 Obtener estado premium del usuario
   */
  async getPremiumStatus(userId: string): Promise<{
    isPremium: boolean;
    planType?: string;
    expiresAt?: string;
  }> {
    try {
      const { data, error } = await this.supabase
        .from('premium_subscriptions')
        .select('plan_type, expires_at, status')
        .eq('user_id', userId)
        .eq('status', 'active')
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        return { isPremium: false };
      }

      // Verificar si expiró
      if (
        data.expires_at &&
        new Date(data.expires_at) < new Date()
      ) {
        // Marcar como expirado
        await this.supabase
          .from('premium_subscriptions')
          .update({ status: 'expired' })
          .eq('user_id', userId)
          .eq('id', data.id);

        return { isPremium: false };
      }

      return {
        isPremium: true,
        planType: data.plan_type,
        expiresAt: data.expires_at,
      };
    } catch (error) {
      console.error('❌ Error obteniendo estado premium:', error);
      return { isPremium: false };
    }
  }

  /**
   * ❌ Cancelar suscripción
   */
  async cancelSubscription(userId: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('premium_subscriptions')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .eq('status', 'active');

      if (error) throw error;

      // Actualizar perfil
      await this.supabase
        .from('profiles')
        .update({
          is_premium: false,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      console.log(`✅ Suscripción cancelada para ${userId}`);
      return true;
    } catch (error) {
      console.error('❌ Error cancelando:', error);
      return false;
    }
  }
}

// ════════════════════════════════════════════════════════════
// EXPORT
// ════════════════════════════════════════════════════════════

export const mercadoPagoPeruService = new MercadoPagoPeruService(
  process.env.MERCADOPAGO_ACCESS_TOKEN || ''
);
