/**
 * 🔔 MERCADO PAGO WEBHOOK - SUPABASE EDGE FUNCTION
 * ════════════════════════════════════════════════════════════
 * 
 * Recibe webhooks de Mercado Pago (14 Feb) y procesa pagos
 * Endpoint: https://tuproyecto.supabase.co/functions/v1/mercadopago-webhook
 * 
 * IMPORTANTE: Solo APPROVED activa premium
 * No simular éxito - Solo Webhook real = Premium real
 * 
 * Deno Runtime: https://deno.land
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';

// ════════════════════════════════════════════════════════════
// TIPOS
// ════════════════════════════════════════════════════════════

interface MercadoPagoWebhookEvent {
  id: string;
  type:
    | 'payment.created'
    | 'payment.updated'
    | 'payment.success'
    | 'payment.failure'
    | 'payment.pending';
  data: {
    id: string;
  };
  action: string;
  api_version: string;
}

interface MercadoPagoPayment {
  id: number;
  collector_id: number;
  payer: {
    id: number;
    email: string;
  };
  external_reference: string; // Format: "userId|planId|timestamp"
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  status_detail: string;
  amount_paid: number;
  transaction_amount: number;
  description: string;
  created_at: string;
  approved_at?: string;
}

// ════════════════════════════════════════════════════════════
// FUNCIÓN PRINCIPAL
// ════════════════════════════════════════════════════════════

Deno.serve(async (req: Request) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('OK', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, x-api-key',
      },
    });
  }

  // Solo POST
  if (req.method !== 'POST') {
    return sendError('Método no permitido', 405);
  }

  try {
    console.log('🔔 Webhook recibido de Mercado Pago');

    // Parsear body
    const body = (await req.json()) as MercadoPagoWebhookEvent;
    const { type, data, id: event_id } = body;

    console.log(`📍 Tipo de evento: ${type}`);
    console.log(`📍 ID del evento: ${event_id}`);
    console.log(`📍 ID del pago: ${data.id}`);

    // Verificar que sea un evento de pago
    if (!type.startsWith('payment')) {
      console.log('⚠️ Evento no es de pago');
      return sendSuccess('Evento ignorado (no es pago)');
    }

    // Obtener detalles del pago
    const paymentDetails = await getPaymentDetails(data.id);
    if (!paymentDetails) {
      console.error('❌ No se pudo obtener detalles del pago');
      return sendError('Pago no encontrado', 404);
    }

    console.log(`💳 Estado del pago: ${paymentDetails.status}`);

    // Procesar según estado
    const result = await processPayment(paymentDetails, event_id);

    if (result.success) {
      return sendSuccess(result.message);
    } else {
      return sendError(result.message, 400);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('❌ Error procesando webhook:', message);
    return sendError(`Error: ${message}`, 500);
  }
});

// ════════════════════════════════════════════════════════════
// FUNCIONES AUXILIARES
// ════════════════════════════════════════════════════════════

/**
 * Obtener detalles de pago de Mercado Pago
 */
async function getPaymentDetails(
  paymentId: number
): Promise<MercadoPagoPayment | null> {
  try {
    const accessToken = Deno.env.get('MP_ACCESS_TOKEN');
    if (!accessToken) {
      throw new Error('MP_ACCESS_TOKEN no configurado');
    }

    const response = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      console.error(`❌ Error de MP API: ${response.status}`);
      return null;
    }

    const payment = (await response.json()) as MercadoPagoPayment;
    return payment;
  } catch (error) {
    console.error('❌ Error obteniendo detalles de pago:', error);
    return null;
  }
}

/**
 * Procesar pago (actualizar BD, activar premium, etc)
 */
async function processPayment(
  payment: MercadoPagoPayment,
  eventId: string
): Promise<{ success: boolean; message: string }> {
  try {
    // Inicializar cliente Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Extraer datos de external_reference
    // Formato: "userId|planId|timestamp"
    const [userId, planId, _timestamp] = payment.external_reference.split('|');

    if (!userId || !planId) {
      return {
        success: false,
        message: 'external_reference inválida',
      };
    }

    console.log(`👤 Usuario: ${userId}`);
    console.log(`📦 Plan: ${planId}`);

    // Registrar webhook en BD
    const webhookLog = {
      notification_id: eventId,
      user_id: userId,
      title: 'Pago Mercado Pago',
      body: `Pago ID: ${payment.id}`,
      campaign_name: 'mercado_pago_payment',
      campaign_type: 'transactional',
      offer_plan_name: planId,
      status: payment.status,
      redirect_path: 'SubscriptionScreen',
      sent_at: new Date().toISOString(),
      scheduled_for: payment.created_at,
      metadata: {
        payment_id: payment.id,
        amount: payment.transaction_amount,
        payer_email: payment.payer.email,
      },
    };

    await supabase.from('notifications_logs').insert([webhookLog]);

    // Si el pago fue aprobado
    if (payment.status === 'approved') {
      console.log('✅ Pago APROBADO - Activando premium');

      // Activar premium para el usuario
      const updateResult = await supabase
        .from('public.users')
        .update({
          is_premium: true,
          premium_expires_at: calculateExpiration(planId),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (updateResult.error) {
        console.error('❌ Error actualizando usuario:', updateResult.error);
        return {
          success: false,
          message: 'Error actualizando usuario',
        };
      }

      // Agregar coins según el plan
      const coins = getPlanCoins(planId);
      if (coins > 0) {
        await supabase.rpc('add_coins_to_user', {
          p_user_id: userId,
          p_coins: coins,
          p_reason: `Premium ${planId} purchase`,
        });
      }

      console.log(
        `💰 ${coins} coins agregadas al usuario ${userId}`
      );

      return {
        success: true,
        message: `Pago procesado: Usuario ${userId} ahora es premium`,
      };
    } else if (payment.status === 'pending') {
      console.log('⏳ Pago PENDIENTE - Esperando confirmación');
      return {
        success: true,
        message: 'Pago pendiente registrado',
      };
    } else if (payment.status === 'rejected' || payment.status === 'cancelled') {
      console.log(`❌ Pago ${payment.status.toUpperCase()}`);
      return {
        success: true,
        message: `Pago ${payment.status}`,
      };
    }

    return {
      success: true,
      message: 'Pago registrado',
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('❌ Error procesando pago:', message);
    return {
      success: false,
      message: message,
    };
  }
}

/**
 * Calcular fecha de expiración según plan
 */
function calculateExpiration(planId: string): string {
  const now = new Date();

  const durations: Record<string, number> = {
    'tanguito-starter': 30,
    'tanguito-pro': 30,
    'tanguito-elite': 30,
    'tanguito-lifetime': 36500, // 100 años
  };

  const days = durations[planId] || 30;
  const expiration = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  return expiration.toISOString();
}

/**
 * Obtener coins por plan
 */
function getPlanCoins(planId: string): number {
  const plans: Record<string, number> = {
    'tanguito-starter': 1000,
    'tanguito-pro': 2500,
    'tanguito-elite': 5000,
    'tanguito-lifetime': 50000,
  };

  return plans[planId] || 0;
}

/**
 * Helpers: Respuestas
 */
function sendSuccess(message: string) {
  return new Response(JSON.stringify({ ok: true, message }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

function sendError(message: string, status: number) {
  return new Response(JSON.stringify({ ok: false, error: message }), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
