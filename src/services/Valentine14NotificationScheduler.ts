/**
 * ❤️ VALENTINE 14 NOTIFICATION SCHEDULER
 * ════════════════════════════════════════════════════════════
 * 
 * Programa notificaciones del 14 de febrero a las 10:00 AM
 * Objetivo: Vender Tanguito Oro con 50% descuento
 * 
 * Usa: node-schedule (backend) o react-native-background-task (app)
 */

import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { PushNotificationService } from './pushNotificationService';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ════════════════════════════════════════════════════════════
// CONFIG
// ════════════════════════════════════════════════════════════

const TASK_NAME = 'valentine14-notification-task';
const CAMPAIGN_NAME = 'Valentine14-2026';
const CAMPAIGN_DATE = new Date(2026, 1, 14, 10, 0, 0); // Febrero 14, 10:00 AM
const OFFER_DISCOUNT = 50; // %
const OFFER_PLAN = 'Tanguito Oro';

// ════════════════════════════════════════════════════════════
// TIPOS
// ════════════════════════════════════════════════════════════

interface UserTarget {
  id: string;
  email: string;
  display_name: string;
  timezone?: string;
  metadata?: Record<string, any>;
}

interface CampaignScheduleConfig {
  campaign_name: string;
  send_date: Date;
  send_time_hour: number; // 0-23
  send_time_minute: number; // 0-59
  discount_percent: number;
  plan_name: string;
  target_users?: 'all' | 'new_users' | 'inactive_users' | 'premium_candidates';
  exclude_premium: boolean;
  schedule_type: 'once' | 'recurring'; // once = 1 vez, recurring = cada año
}

// ════════════════════════════════════════════════════════════
// CLASE: Valentine14Scheduler
// ════════════════════════════════════════════════════════════

export class Valentine14Scheduler {
  private supabase: SupabaseClient;
  private pushService: PushNotificationService;
  private timezone: string;

  constructor(supabaseClient?: SupabaseClient) {
    this.supabase =
      supabaseClient ||
      createClient(
        process.env.REACT_NATIVE_SUPABASE_URL || '',
        process.env.REACT_NATIVE_SUPABASE_ANON_KEY || ''
      );

    this.pushService = new PushNotificationService(this.supabase);
    this.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  /**
   * 🔔 Registrar tarea de fondo para el 14 de febrero
   * Ejecuta cuando el dispositivo se conecta a WiFi y está cargando
   */
  async registerValentine14Task(): Promise<void> {
    try {
      // Verificar si ya está registrado
      const isRegistered = await TaskManager.isTaskRegisteredAsync(TASK_NAME);
      if (isRegistered) {
        console.log(`✅ ${TASK_NAME} ya está registrado`);
        return;
      }

      // Definir la tarea
      TaskManager.defineTask(TASK_NAME, async () => {
        try {
          console.log('🚀 Ejecutando tarea de fondo: Valentine14');
          await this.executeValentine14Campaign();
          return BackgroundFetch.BackgroundFetchResult.NewData;
        } catch (err) {
          console.error('❌ Error en tarea de fondo:', err);
          return BackgroundFetch.BackgroundFetchResult.Failed;
        }
      });

      // Registrar en background fetch
      await BackgroundFetch.registerTaskAsync(TASK_NAME, {
        minimumInterval: 60 * 15, // 15 minutos
        requiresNetworkConnectivity: true,
        requiresCharging: false,
      });

      console.log(`✅ Tarea ${TASK_NAME} registrada exitosamente`);
    } catch (error) {
      console.error('❌ Error registrando tarea de fondo:', error);
    }
  }

  /**
   * 💌 Ejecutar campaña del 14 de febrero
   * Envía notificaciones a usuarios elegibles
   */
  async executeValentine14Campaign(): Promise<void> {
    try {
      const now = new Date();
      const isValentineDay = this.isValentineDay(now);

      if (!isValentineDay) {
        console.log('📅 Aún no es 14 de febrero');
        return;
      }

      // Obtener usuarios elegibles para la campaña
      const targetUsers = await this.getTargetUsers();
      console.log(`📍 Enviando a ${targetUsers.length} usuarios`);

      // Enviar notificaciones en paralelo (con delay para no saturar)
      for (let i = 0; i < targetUsers.length; i += 10) {
        const batch = targetUsers.slice(i, i + 10);
        await Promise.all(
          batch.map((user) =>
            this.pushService.sendValentine14Promotion(user.id, user.email)
          )
        );
        // Esperar 2 segundos entre batches
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }

      console.log('✅ Campaña del 14 de febrero completada');
    } catch (error) {
      console.error('❌ Error ejecutando campaña:', error);
    }
  }

  /**
   * 👥 Obtener usuarios elegibles para the campaña
   * Excluye: premium, ya notificados, bloqueados
   */
  private async getTargetUsers(): Promise<UserTarget[]> {
    try {
      // Subquery: usuarios que YA recibieron la notificación
      const { data: alreadyNotified, error: notifError } = await this.supabase
        .from('notifications_logs')
        .select('user_id')
        .eq('campaign_name', CAMPAIGN_NAME);

      const notifiedIds = new Set(alreadyNotified?.map((n: any) => n.user_id));

      // Query principal: usuarios sin premium
      const { data: users, error } = await this.supabase
        .from('public.users')
        .select('id, email, display_name, metadata')
        .eq('is_premium', false) // Solo no-premium
        .not('is_banned', 'eq', true) // Excluir baneados
        .not('id', 'in', `(${Array.from(notifiedIds).join(',')})`)
        .limit(5000);

      if (error) throw error;

      // Filtrar usuarios que NO recibieron la notificación
      const filteredUsers = (users || [])
        .filter((u) => !notifiedIds.has(u.id))
        .map((u) => ({
          id: u.id,
          email: u.email || '',
          display_name: u.display_name || 'Usuario',
          timezone: (u.metadata as any)?.timezone,
          metadata: u.metadata,
        }));

      console.log(
        `👥 ${filteredUsers.length} usuarios elegibles para campaña`
      );
      return filteredUsers;
    } catch (error) {
      console.error('❌ Error obteniendo usuarios destino:', error);
      return [];
    }
  }

  /**
   * 📅 Verificar si es el 14 de febrero
   */
  private isValentineDay(date: Date): boolean {
    return date.getMonth() === 1 && date.getDate() === 14;
  }

  /**
   * ⏰ Obtener tiempo hasta el 14 de febrero
   */
  getTimeUntilValentine(): {
    isToday: boolean;
    hoursRemaining: number;
    minutesRemaining: number;
  } {
    const now = new Date();
    const isToday = this.isValentineDay(now);

    if (!isToday) {
      // Próximo 14 de febrero
      let nextValentine = new Date(now.getFullYear(), 1, 14, 10, 0, 0);
      if (nextValentine < now) {
        nextValentine = new Date(now.getFullYear() + 1, 1, 14, 10, 0, 0);
      }

      const diffMs = nextValentine.getTime() - now.getTime();
      return {
        isToday: false,
        hoursRemaining: Math.floor(diffMs / (1000 * 60 * 60)),
        minutesRemaining: Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)),
      };
    }

    // Hoy es 14 de febrero
    const valentine10am = new Date(now.getFullYear(), 1, 14, 10, 0, 0);
    const diffMs = valentine10am.getTime() - now.getTime();

    return {
      isToday: true,
      hoursRemaining: Math.floor(diffMs / (1000 * 60 * 60)),
      minutesRemaining: Math.ceil((diffMs % (1000 * 60 * 60)) / (1000 * 60)),
    };
  }

  /**
   * 📊 Guardar configuración de campaña en Supabase (tabla separada)
   */
  async saveCampaignConfig(config: CampaignScheduleConfig): Promise<void> {
    try {
      // Opcionalmente, crear tabla 'campaign_schedules' si no existe
      const { error } = await this.supabase
        .from('notifications_logs')
        .insert([
          {
            notification_id: null, // Es un config, no una notificación
            user_id: null,
            title: `[CONFIG] ${config.campaign_name}`,
            body: JSON.stringify(config),
            campaign_name: config.campaign_name,
            campaign_type: 'promotional',
            scheduled_for: config.send_date,
            status: 'pending',
            metadata: config,
          },
        ]);

      if (error) throw error;
      console.log(`✅ Configuración de campaña guardada: ${config.campaign_name}`);
    } catch (error) {
      console.error('❌ Error guardando config:', error);
    }
  }

  /**
   * 📈 Dashboard: Estadísticas de la campaña
   */
  async getCampaignDashboard(): Promise<any> {
    try {
      // Total de notificaciones enviadas
      const { data: allNotifications } = await this.supabase
        .from('notifications_logs')
        .select('*')
        .eq('campaign_name', CAMPAIGN_NAME);

      const stats = {
        total_sent: allNotifications?.length || 0,
        total_clicked: allNotifications?.filter((n: any) => n.is_clicked)
          .length || 0,
        total_delivered: allNotifications?.filter((n: any) => n.status === 'delivered')
          .length || 0,
        ctr_percent: 0,
        conversion_rate_percent: 0,
        top_hours: this.getTopHours(allNotifications || []),
      };

      if (stats.total_sent > 0) {
        stats.ctr_percent = parseFloat(
          ((stats.total_clicked / stats.total_sent) * 100).toFixed(2)
        );
      }

      return stats;
    } catch (error) {
      console.error('❌ Error obteniendo dashboard:', error);
      return null;
    }
  }

  /**
   * 📊 Helper: Calcular horas pico de clicks
   */
  private getTopHours(notifications: any[]): Record<number, number> {
    const hourCounts: Record<number, number> = {};

    notifications.forEach((n) => {
      if (n.is_clicked && n.clicked_at) {
        const clickHour = new Date(n.clicked_at).getHours();
        hourCounts[clickHour] = (hourCounts[clickHour] || 0) + 1;
      }
    });

    return hourCounts;
  }

  /**
   * 🧹 Limpiar
   */
  cleanup() {
    this.pushService.cleanup();
  }
}

// ════════════════════════════════════════════════════════════
// EXPORT SINGLETON
// ════════════════════════════════════════════════════════════

export const valentine14Scheduler = new Valentine14Scheduler();
