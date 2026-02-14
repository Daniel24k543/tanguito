/**
 * 📲 PUSH NOTIFICATION SERVICE - TANGUITO ORO
 * ════════════════════════════════════════════════════════════
 * 
 * Servicio para enviar notificaciones push y trackear clicks
 * Integrado con Supabase notifications_logs para analytics
 * 
 * Soporte:
 * - iOS: UserNotifications (nativo)
 * - Android: Firebase Cloud Messaging o Expo Notifications
 * - Cross-platform: Expo Notifications (recomendado)
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ════════════════════════════════════════════════════════════
// INTERFACES
// ════════════════════════════════════════════════════════════

interface NotificationPayload {
  title: string;
  body: string;
  campaignName: string;
  campaignType: 'promotional' | 'transactional' | 'reminder' | 'offer';
  discountPercent?: number;
  planName?: string;
  redirectPath: string;
  metadata?: Record<string, any>;
}

interface PushNotificationLog {
  notification_id?: string;
  user_id: string;
  title: string;
  body: string;
  campaign_name: string;
  campaign_type: 'promotional' | 'transactional' | 'reminder' | 'offer';
  offer_discount_percent?: number;
  offer_plan_name?: string;
  redirect_path: string;
  scheduled_for?: Date | null;
  timezone?: string;
  device_type?: string;
}

interface NotificationClickEvent {
  user_id: string;
  notification_id: string;
  redirect_path: string;
}

// ════════════════════════════════════════════════════════════
// CLASE: PushNotificationService
// ════════════════════════════════════════════════════════════

export class PushNotificationService {
  private supabase: SupabaseClient;
  private notificationListener: any;
  private responseListener: any;

  constructor(supabaseClient?: SupabaseClient) {
    this.supabase =
      supabaseClient ||
      createClient(
        process.env.REACT_NATIVE_SUPABASE_URL || '',
        process.env.REACT_NATIVE_SUPABASE_ANON_KEY || ''
      );

    // Configurar handlers de notificaciones
    this.setupNotificationHandlers();
  }

  /**
   * 📱 Setup: Configurar handlers de notificaciones
   */
  private setupNotificationHandlers() {
    // Configurar cómo se muestra la notificación cuando app está en foreground
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    // Listener cuando notificación es recibida
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('📲 Notificación recibida:', notification);
      }
    );

    // Listener cuando usuario hace click en la notificación
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      async (response) => {
        const { notification } = response;
        const data = notification.request.content.data as any;

        console.log('🔥 Usuario hizo click en notificación');
        await this.trackNotificationClick({
          user_id: data.user_id,
          notification_id: data.notification_id,
          redirect_path: data.redirect_path,
        });
      }
    );
  }

  /**
   * 📤 Registrar dispositivo para recibir notificaciones
   */
  async registerForPushNotifications(userId: string): Promise<string | null> {
    try {
      if (!Device.isDevice) {
        console.log('ℹ️ Emulador detectado - push notifications no disponibles');
        return null;
      }

      // Solicitar permisos
      const permissions = await Notifications.requestPermissionsAsync();
      if (!permissions.granted) {
        console.log('❌ Permisos de notificación denegados');
        return null;
      }

      // Obtener token del dispositivo
      const token = (await Notifications.getExpoPushTokenAsync()).data;
      console.log('✅ Token de push registrado:', token);

      // Guardar token en base de datos (en tabla users o separada)
      await this.supabase
        .from('public.users')
        .update({ metadata: { expo_push_token: token } })
        .eq('id', userId);

      // Configurar canal de notificaciones para Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF0000',
          sound: 'default',
        });

        // Canal especial para promociones de Tanguito Oro
        await Notifications.setNotificationChannelAsync('promotional', {
          name: 'Promociones Tanguito',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF69B4',
          sound: 'default',
        });
      }

      return token;
    } catch (error) {
      console.error('❌ Error registrando push notifications:', error);
      return null;
    }
  }

  /**
   * 💌 Enviar notificación: "Cupido no espera" para Tanguito Oro
   */
  async sendValentine14Promotion(
    userId: string,
    email: string
  ): Promise<boolean> {
    try {
      console.log(`📤 Enviando promoción del 14 de febrero a ${email}`);

      // Obtener token del usuario
      const userToken = await this.getUserPushToken(userId);
      if (!userToken) {
        console.log('⚠️ Usuario no tiene token de push registrado');
        return false;
      }

      // Preparar payload
      const payload: NotificationPayload = {
        title: '¡Cupido no espera! 🏹🔥',
        body: 'No pases este 14 solo. Tienes 5 nuevos "Likes" esperando. ¡Desbloquea Tanguito Oro con 50% de descuento y haz match hoy!',
        campaignName: 'Valentine14-2026',
        campaignType: 'offer',
        discountPercent: 50,
        planName: 'Tanguito Oro',
        redirectPath: 'SubscriptionScreen',
        metadata: {
          special_offer: true,
          discount: 50,
          expires_at: new Date('2026-02-15').toISOString(),
        },
      };

      // Registrar en base de datos antes de enviar
      const logEntry = await this.logNotification(
        {
          ...payload,
          user_id: userId,
          offer_plan_name: 'Tanguito Oro',
          offer_discount_percent: 50,
          redirect_path: payload.redirectPath,
          device_type: Platform.OS,
        }
      );

      // Enviar notificación local (para testing/demo)
      // En producción, usar backend con Expo Server API
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: {
            user_id: userId,
            notification_id: logEntry?.notification_id,
            campaign: payload.campaignName,
            redirect_path: payload.redirectPath,
            ...payload.metadata,
          },
          // Android específico
          android: {
            channelId: 'promotional',
            priority: 'max',
            vibrate: [0, 250, 250, 250],
            color: '#FF69B4',
            smallIcon: 'icon',
          },
          // iOS específico
          ios: {
            sound: true,
            badge: 1,
          },
        },
        trigger: {
          seconds: 1, // Enviar en 1 segundo (para demo)
          // Para programar exactamente el 14 a las 10 AM:
          // trigger: new Date(2026, 1, 14, 10, 0, 0)
        },
      });

      console.log('✅ Notificación programada:', notificationId);
      return true;
    } catch (error) {
      console.error('❌ Error enviando notificación:', error);
      return false;
    }
  }

  /**
   * 📊 Registrar notificación en Supabase logs
   */
  async logNotification(data: PushNotificationLog): Promise<any> {
    try {
      const { data: result, error } = await this.supabase
        .from('notifications_logs')
        .insert([
          {
            ...data,
            status: 'sent',
            sent_at: new Date().toISOString(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return result;
    } catch (error) {
      console.error('❌ Error registrando notificación:', error);
      return null;
    }
  }

  /**
   * 👆 Registrar click en notificación
   */
  async trackNotificationClick(event: NotificationClickEvent): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('notifications_logs')
        .update({
          is_clicked: true,
          clicked_at: new Date().toISOString(),
          was_opened_app: true,
          status: 'clicked',
        })
        .eq('notification_id', event.notification_id)
        .eq('user_id', event.user_id);

      if (error) throw error;
      console.log('✅ Click registrado en Supabase');
    } catch (error) {
      console.error('❌ Error registrando click:', error);
    }
  }

  /**
   * 🔍 Obtener token push del usuario
   */
  private async getUserPushToken(userId: string): Promise<string | null> {
    try {
      const { data } = await this.supabase
        .from('public.users')
        .select('metadata')
        .eq('id', userId)
        .single();

      return (data?.metadata as any)?.expo_push_token || null;
    } catch (error) {
      console.error('❌ Error obteniendo push token:', error);
      return null;
    }
  }

  /**
   * 📈 Obtener estadísticas de campaña
   */
  async getCampaignStats(campaignName: string): Promise<any> {
    try {
      const { data: stats } = await this.supabase
        .from('notifications_logs')
        .select(
          `
          id,
          user_id,
          status,
          is_clicked,
          sent_at,
          clicked_at
        `
        )
        .eq('campaign_name', campaignName);

      const total = stats?.length || 0;
      const clicked = stats?.filter((s) => s.is_clicked).length || 0;
      const ctr = total > 0 ? ((clicked / total) * 100).toFixed(2) : 0; // Click-through rate

      return {
        total_sent: total,
        total_clicked: clicked,
        ctr_percent: ctr,
        campaign: campaignName,
        fetched_at: new Date().toISOString(),
      };
    } catch (error) {
      console.error('❌ Error obteniendo estadísticas:', error);
      return null;
    }
  }

  /**
   * 🧹 Limpiar listeners
   */
  cleanup() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
  }
}

// ════════════════════════════════════════════════════════════
// EXPORT SINGLETON
// ════════════════════════════════════════════════════════════

export const pushNotificationService = new PushNotificationService();
