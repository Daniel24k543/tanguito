/**
 * ❤️ VALENTINE DAY PROMOTION - INTEGRATION GUIDE
 * ════════════════════════════════════════════════════════════
 * 
 * Guía de integración para activar promoción Tanguito Oro
 * del 14 de febrero con push notifications
 */

// ════════════════════════════════════════════════════════════
// 1️⃣ INSTALACIÓN - NPM PACKAGES
// ════════════════════════════════════════════════════════════

/**
 * Ejecuta estos comandos:
 * 
 * npm install expo-notifications expo-device expo-background-fetch expo-task-manager
 * 
 * Para push notifications reales (Expo Server):
 * npm install expo-server-sdk
 */

// ════════════════════════════════════════════════════════════
// 2️⃣ SETUP - App.tsx / Main Component
// ════════════════════════════════════════════════════════════

/**
 * Agregar este código en tu componente principal (App.tsx o navigation principal):
 */

// ─── IMPORTS ───────────────────────────────────────────────
import React, { useEffect } from 'react';
import { pushNotificationService } from './src/services/pushNotificationService';
import { valentine14Scheduler } from './src/services/Valentine14NotificationScheduler';

export default function App() {
  useEffect(() => {
    // Setup inicial de push notifications
    const setupPushNotifications = async () => {
      try {
        // Obtener ID del usuario (desde auth)
        const userId = 'user-id-aqui'; // TODO: obtener del contexto

        // Registrar dispositivo para recibir notificaciones
        const token = await pushNotificationService.registerForPushNotifications(
          userId
        );

        if (token) {
          console.log('✅ Push notifications registradas');

          // Registrar tarea de fondo para el 14 de febrero
          await valentine14Scheduler.registerValentine14Task();
        }
      } catch (error) {
        console.error('❌ Error en setup:', error);
      }
    };

    setupPushNotifications();

    // Cleanup
    return () => {
      pushNotificationService.cleanup();
      valentine14Scheduler.cleanup();
    };
  }, []);

  // ... resto de tu app
}

// ════════════════════════════════════════════════════════════
// 3️⃣ CONFIGURACIÓN - .env.local
// ════════════════════════════════════════════════════════════

/**
 * Agregar a tu .env.local:
 * 
 * REACT_NATIVE_SUPABASE_URL=https://tuproyecto.supabase.co
 * REACT_NATIVE_SUPABASE_ANON_KEY=tu_anon_key_aqui
 * 
 * EXPO_PUBLIC_PUSH_NOTIFICATION_KEY=tu_expo_key (si usas Expo)
 */

// ════════════════════════════════════════════════════════════
// 4️⃣ DEEP LINKING - Redirigir desde notificación
// ════════════════════════════════════════════════════════════

/**
 * Cuando usuario hace click en la notificación, 
 * se debe redirigir a SubscriptionScreen.
 * 
 * Agregar en tu navigator/navigation:
 */

// ─── REACT NAVIGATION EXAMPLE ───────────────────────────

import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

const linking: LinkingOptions<RootParamList> = {
  prefixes: ['tanguito://', 'https://tanguito.app'],
  config: {
    screens: {
      SubscriptionScreen: 'subscription/:planType/:discount',
      // ... otras rutas
    },
  },
};

function RootNavigator() {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator>
        <Stack.Screen
          name="SubscriptionScreen"
          component={SubscriptionScreen}
          options={{
            title: 'Planes Premium',
            headerShown: true,
          }}
        />
        {/* ... más screens */}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ════════════════════════════════════════════════════════════
// 5️⃣ BACKEND - Node.js + node-schedule (OPCIÓN A)
// ════════════════════════════════════════════════════════════

/**
 * Para enviar notificaciones desde el servidor el 14 de febrero a las 10 AM
 * 
 * npm install node-schedule expo-server-sdk node-fetch
 */

// ─── schedule-valentine-notifications.js ────────────────

const schedule = require('node-schedule');
const { Expo } = require('expo-server-sdk');
const fetch = require('node-fetch');

const expo = new Expo({ accessToken: process.env.EXPO_ACCESS_TOKEN });

// Ejecutar el 14 de febrero a las 10:00 AM
const job = schedule.scheduleJob('0 10 14 2 *', async () => {
  console.log('🚀 Enviando notificaciones del 14 de febrero...');

  try {
    // Obtener usuarios sin premium de Supabase
    const { data: users } = await supabase
      .from('public.users')
      .select('metadata, id, email')
      .eq('is_premium', false)
      .limit(1000);

    const messages = [];

    // Preparar notificaciones
    (users || []).forEach((user) => {
      const expoPushToken = user.metadata?.expo_push_token;
      if (expoPushToken) {
        messages.push({
          to: expoPushToken,
          sound: 'default',
          title: '¡Cupido no espera! 🏹🔥',
          body: 'No pases este 14 solo. Tienes 5 nuevos "Likes" esperando. ¡Desbloquea Tanguito Oro con 50% de descuento!',
          data: {
            user_id: user.id,
            campaign: 'Valentine14-2026',
            redirect_path: 'SubscriptionScreen',
            discount: 50,
            plan: 'Tanguito Oro'
          },
        });
      }
    });

    // Enviar en lotes
    let chunks = expo.chunkPushNotifications(messages);
    for (let chunk of chunks) {
      try {
        let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
        console.log('✅ Lote de notificaciones enviado');
      } catch (error) {
        console.error('❌ Error en lote:', error);
      }
    }

    // Registrar en Supabase logs
    await supabase.from('notifications_logs').insert(
      messages.map((m) => ({
        title: m.title,
        body: m.body,
        campaign_name: 'Valentine14-2026',
        campaign_type: 'offer',
        offer_discount_percent: 50,
        offer_plan_name: 'Tanguito Oro',
        redirect_path: 'SubscriptionScreen',
        status: 'sent',
      }))
    );

    console.log('✅ Campaña completada');
  } catch (error) {
    console.error('❌ Error:', error);
  }
});

// ════════════════════════════════════════════════════════════
// 6️⃣ SUPABASE - SQL PARA CREAR TABLA (YA HECHO)
// ════════════════════════════════════════════════════════════

/**
 * La tabla notifications_logs ya está creada.
 * Solo ejecuta el SQL en tu Supabase SQL Editor.
 * 
 * Campos importantes:
 * - notification_id: UUID único
 * - user_id: referencia a auth.users
 * - campaign_name: 'Valentine14-2026'
 * - is_clicked: boolean para tracking
 * - clicked_at: timestamp del click
 * - redirect_path: 'SubscriptionScreen'
 */

// ════════════════════════════════════════════════════════════
// 7️⃣ TESTING - SIMULAR NOTIFICACIÓN
// ════════════════════════════════════════════════════════════

/**
 * Para probar sin esperar al 14 de febrero:
 */

import { pushNotificationService } from './src/services/pushNotificationService';

// ─── BOTÓN TEST EN DEV MENU ─────────────────────────────

export function TestNotificationButton() {
  const sendTestNotification = async () => {
    const userId = 'test-user-id';
    const email = 'test@example.com';

    const success = await pushNotificationService.sendValentine14Promotion(
      userId,
      email
    );

    if (success) {
      alert('✅ Notificación enviada para testing');
    } else {
      alert('❌ Error enviando notificación');
    }
  };

  return (
    <button onPress={sendTestNotification}>
      🧪 Probar Notificación 14 Feb
    </button>
  );
}

// ════════════════════════════════════════════════════════════
// 8️⃣ MONITOREO - Dashboard en App
// ════════════════════════════════════════════════════════════

/**
 * Crear pantalla para ver estadísticas de la campaña
 */

import { valentine14Scheduler } from './src/services/Valentine14NotificationScheduler';

export function CampaignDashboard() {
  const [stats, setStats] = React.useState<any>(null);

  React.useEffect(() => {
    const loadStats = async () => {
      const dashboard = await valentine14Scheduler.getCampaignDashboard();
      setStats(dashboard);
    };

    loadStats();
    const interval = setInterval(loadStats, 30000); // Actualizar cada 30s

    return () => clearInterval(interval);
  }, []);

  if (!stats) return <Text>Cargando...</Text>;

  return (
    <View>
      <Text>📊 CAMPAÑA VALENTINE 14 - STATS</Text>
      <Text>📤 Enviados: {stats.total_sent}</Text>
      <Text>👆 Clicks: {stats.total_clicked}</Text>
      <Text>🎯 CTR: {stats.ctr_percent}%</Text>
      <Text>✅ Delivered: {stats.total_delivered}</Text>
    </View>
  );
}

// ════════════════════════════════════════════════════════════
// 9️⃣ CHECKLIST - ANTES DE PRODUCCIÓN
// ════════════════════════════════════════════════════════════

/**
 * ✅ Tabla notifications_logs creada en Supabase
 * ✅ Políticas RLS configuradas
 * ✅ pushNotificationService.ts integrado
 * ✅ Valentine14Scheduler.ts integrado
 * ✅ Deep linking hacia SubscriptionScreen funciona
 * ✅ .env variables configuradas
 * ✅ Backend job programado (node-schedule o similar)
 * ✅ Testing de notificación funcionó
 * ✅ Mercado Pago integration lista para 50% descuento
 * ✅ Analytics/Dashboard funcionando
 * ⚠️ Revisar zonas horarias (¿10 AM en qué zona?)
 */

// ════════════════════════════════════════════════════════════
// 🔟 ESTRUCTURA DE CARPETAS FINAL
// ════════════════════════════════════════════════════════════

/**
 * src/
 * ├── services/
 * │   ├── pushNotificationService.ts        (📲 NUEVO)
 * │   ├── Valentine14NotificationScheduler.ts (📲 NUEVO)
 * │   ├── mercadoPagoService.ts             (EXISTENTE)
 * │   ├── voiceCallService.ts               (EXISTENTE)
 * │   └── referralService.ts                (EXISTENTE)
 * ├── screens/
 * │   ├── SubscriptionScreen.tsx            (Deep link destino)
 * │   └── ... otras screens
 * └── App.tsx                               (Setup push notifications)
 */

// ════════════════════════════════════════════════════════════
// RESUMEN
// ════════════════════════════════════════════════════════════

/**
 * 📝 QUÉ SE CREÓ:
 * 
 * 1. pushNotificationService.ts
 *    - Enviar notificaciones push
 *    - Registrar dispositivos
 *    - Trackear clicks en Supabase
 *    - Obtener estadísticas
 * 
 * 2. Valentine14NotificationScheduler.ts
 *    - Programar envío para 14 de febrero
 *    - Tarea de fondo (expo-background-fetch)
 *    - Seleccionar usuarios elegibles
 *    - Dashboard de campaña
 * 
 * 3. notifications_logs TABLE
 *    - tracking completo de cada notificación
 *    - Click tracking (is_clicked, clicked_at)
 *    - Campaign analytics
 *    - RLS seguro
 * 
 * 🎯 OBJETIVO:
 * Vender Tanguito Oro con 50% descuento el 14 de febrero
 * a las 10:00 AM con push notifications atractivas
 * 
 * 💰 MONETIZACIÓN:
 * - Notificación del 14 Feb: "¡Cupido no espera! 🔥"
 * - Descuento: 50%
 * - Plan: Tanguito Oro (5 nuevos likes)
 * - Redirect: SubscriptionScreen
 * - Tracking: notifications_logs
 * 
 * 📊 ANALYTICS:
 * - Total enviados
 * - Total clicks (CTR%)
 * - Compras realizadas
 * - Horas pico
 */
