/**
 * ❤️ VALENTINE 14 - CÓDIGO LISTO PARA USAR
 * ════════════════════════════════════════════════════════════
 * Copiar y pegar estos ejemplos en tu proyecto
 */

// ════════════════════════════════════════════════════════════
// 1️⃣ APP.TSX - SETUP INICIAL
// ════════════════════════════════════════════════════════════

/**
 * Agregar al useEffect principal de tu App
 */

// ─── IMPORTS ───────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { pushNotificationService } from './src/services/pushNotificationService';
import { valentine14Scheduler } from './src/services/Valentine14NotificationScheduler';

// ─── EN LA FUNCIÓN APP ───────────────────────────

export default function App() {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Obtener usuario logeado
    const initUser = async () => {
      try {
        // TODO: obtener del auth context/redux
        const currentUserId = 'your-user-id-here';
        setUserId(currentUserId);

        // Setup push notifications
        const token = await pushNotificationService.registerForPushNotifications(
          currentUserId
        );
        console.log('Push token:', token);

        // Registrar tarea de fondo para 14 Feb
        await valentine14Scheduler.registerValentine14Task();
      } catch (error) {
        console.error('Error initializing:', error);
      }
    };

    initUser();

    // Cleanup
    return () => {
      pushNotificationService.cleanup();
      valentine14Scheduler.cleanup();
    };
  }, []);

  return (
    // Tu navegación aquí
    <View></View>
  );
}

// ════════════════════════════════════════════════════════════
// 2️⃣ MERCADO PAGO - INTEGRACIÓN DESCUENTO 50%
// ════════════════════════════════════════════════════════════

/**
 * En tu SubscriptionScreen.tsx
 */

import { mercadoPagoService } from './src/services/mercadoPagoService';

export function SubscriptionScreen({ route, navigation }: any) {
  const params = route.params; // { discount: 50, plan: 'tanguito-oro' }

  const handlePurchase = async (planId: string) => {
    try {
      const userId = 'user-id-here';
      const email = 'user@example.com';

      // Crear preferencia de pago CON DESCUENTO
      const preference = await mercadoPagoService.createPreference(
        userId,
        planId,
        email,
        `Tanguito Oro - 50% de descuento (Cupido no espera 🔥)`
      );

      // Calcular precio final con descuento
      const originalPrice = 599; // ARS
      const discount = params?.discount || 0; // 50%
      const finalPrice = originalPrice * (1 - discount / 100); // 299 ARS

      // Mostrar checkout
      if (preference?.initPoint) {
        // Redirigir a Mercado Pago
        Linking.openURL(preference.initPoint);

        // Registrar intento en analytics
        analytics.logEvent('valentine_purchase_initiated', {
          plan: planId,
          discount: discount,
          final_price: finalPrice,
          campaign: 'valentine14-2026',
        });
      }
    } catch (error) {
      console.error('Purchase error:', error);
      alert('Error al procesar pago');
    }
  };

  return (
    <ScrollView>
      <Text style={styles.title}>
        {params?.discount > 0 && (
          <Text style={styles.discountBadge}>
            🔥 {params.discount}% DESCUENTO 🔥
          </Text>
        )}
        Tanguito Oro
      </Text>

      <Text style={styles.originalPrice}>
        <Text style={styles.strikethrough}>$599 ARS</Text>
      </Text>

      <Text style={styles.finalPrice}>
        ${params?.discount > 0 ? Math.round(599 * (1 - params.discount / 100)) : 599} ARS
      </Text>

      <Button
        title="Desbloquear Ahora"
        onPress={() => handlePurchase('tanguito-oro')}
      />
    </ScrollView>
  );
}

// ════════════════════════════════════════════════════════════
// 3️⃣ TESTING - ENVIAR NOTIFICACIÓN MANUAL
// ════════════════════════════════════════════════════════════

/**
 * Crear botón en Dev Menu o Settings
 */

import { pushNotificationService } from './src/services/pushNotificationService';

export function TestPushNotificationButton() {
  const [loading, setLoading] = useState(false);

  const sendTestNotification = async () => {
    try {
      setLoading(true);
      const userId = 'your-user-id';
      const email = 'your-email@example.com';

      const success = await pushNotificationService.sendValentine14Promotion(
        userId,
        email
      );

      if (success) {
        Alert.alert(
          '✅ Éxito',
          'Notificación de testing enviada. Deberías recibirla en 1-3 segundos.'
        );
      } else {
        Alert.alert('❌ Error', 'No se pudo enviar la notificación');
      }
    } catch (error) {
      console.error('Test notification error:', error);
      Alert.alert('❌ Error', 'Algo salió mal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={sendTestNotification}
      disabled={loading}
      style={styles.testButton}
    >
      <Text style={styles.testButtonText}>
        {loading ? 'Enviando...' : '🧪 Probar Notificación'}
      </Text>
    </TouchableOpacity>
  );
}

// ════════════════════════════════════════════════════════════
// 4️⃣ DEEP LINKING - REACT NAVIGATION CONFIG
// ════════════════════════════════════════════════════════════

/**
 * En tu navigation/RootNavigator.tsx
 */

import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

type RootParamList = {
  SubscriptionScreen: { discount: number; plan: string; campaign: string };
  MainStack: undefined;
};

const Stack = createNativeStackNavigator<RootParamList>();

const linking: LinkingOptions<RootParamList> = {
  prefixes: ['tanguito://', 'https://tanguito.app/'],
  config: {
    screens: {
      SubscriptionScreen:
        'subscription/:discount/:plan/:campaign',
      MainStack: '*',
    },
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator>
        <Stack.Screen
          name="MainStack"
          component={MainNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SubscriptionScreen"
          component={SubscriptionScreen}
          options={{
            title: 'Planes Premium',
            headerShown: true,
            headerStyle: {
              backgroundColor: '#FF1493',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ════════════════════════════════════════════════════════════
// 5️⃣ BACKEND - NODE SCHEDULE JOB
// ════════════════════════════════════════════════════════════

/**
 * Archivo: backend/schedule-valentine.js
 * Ejecutar con: node backend/schedule-valentine.js
 */

// ─── IMPORTS ───────────────────────────────────────────────
const schedule = require('node-schedule');
const { Expo } = require('expo-server-sdk');
const { createClient } = require('@supabase/supabase-js');

// ─── SETUP ───────────────────────────────────────────────

const expo = new Expo({ accessToken: process.env.EXPO_ACCESS_TOKEN });

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// ─── JOB: 14 FEB 10:00 AM UTC ────────────────────────────

console.log('✅ Scheduler iniciado. Esperando 14 de febrero...');

schedule.scheduleJob('0 10 14 2 *', async () => {
  console.log('🚀🚀🚀 INICIANDO CAMPAÑA VALENTINE 14 🚀🚀🚀');

  try {
    // 1. OBTENER USUARIOS
    const { data: users, error: usersError } = await supabase
      .from('public.users')
      .select('id, email, display_name, metadata')
      .eq('is_premium', false)
      .is('is_banned', null)
      .limit(10000);

    if (usersError) throw usersError;

    console.log(`📍 Enviando a ${users.length} usuarios sin premium`);

    // 2. PREPARAR NOTIFICACIONES
    const messages = [];

    for (const user of users) {
      const expoPushToken = user.metadata?.expo_push_token;

      if (!Expo.isExpoPushToken(expoPushToken)) {
        console.log(`⚠️ Token inválido para ${user.email}`);
        continue;
      }

      messages.push({
        to: expoPushToken,
        sound: 'default',
        title: '¡Cupido no espera! 🏹🔥',
        body: 'No pases este 14 solo. Tienes 5 nuevos "Likes" esperando. ¡Desbloquea Tanguito Oro con 50% de descuento y haz match hoy!',
        data: {
          user_id: user.id,
          notification_type: 'promotional',
          campaign: 'Valentine14-2026',
          discount: 50,
          plan: 'Tanguito Oro',
          redirect: 'SubscriptionScreen',
        },
        badge: 1,
        // Android
        android: {
          channelId: 'promotional',
          priority: 'high',
          color: '#FF1493',
        },
        // iOS
        ios: {
          badge: 1,
          sound: true,
        },
      });
    }

    console.log(`📤 Preparadas ${messages.length} notificaciones`);

    // 3. ENVIAR EN LOTES
    let successCount = 0;
    let errorCount = 0;

    const chunks = expo.chunkPushNotifications(messages);

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      console.log(`📬 Enviando lote ${i + 1}/${chunks.length}...`);

      try {
        const ticketChunk = await expo.sendPushNotificationsAsync(chunk);

        ticketChunk.forEach((ticket, idx) => {
          if (ticket.ok) {
            successCount++;
          } else {
            errorCount++;
            console.error(`❌ Error en ticket ${idx}:`, ticket.error);
          }
        });

        // Delay entre lotes para no saturar
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) {
        console.error('❌ Error en lote:', error);
        errorCount += chunk.length;
      }
    }

    console.log(`
      ✅ Campañ completada:
      📤 Enviadas: ${successCount}
      ❌ Errores: ${errorCount}
      📊 Total usuarios: ${users.length}
    `);

    // 4. REGISTRAR EN SUPABASE LOGS
    const logsToInsert = messages.slice(0, 100).map((m) => ({
      title: m.title,
      body: m.body,
      campaign_name: 'Valentine14-2026',
      campaign_type: 'offer',
      offer_discount_percent: 50,
      offer_plan_name: 'Tanguito Oro',
      redirect_path: 'SubscriptionScreen',
      status: 'sent',
      scheduled_for: new Date().toISOString(),
    }));

    await supabase.from('notifications_logs').insert(logsToInsert);

    console.log('📊 Logs registrados en Supabase');
  } catch (error) {
    console.error('❌ ERROR CRÍTICO:', error);
  }
});

// ════════════════════════════════════════════════════════════
// 6️⃣ MONITOREO - DASHBOARD EN TIEMPO REAL
// ════════════════════════════════════════════════════════════

/**
 * En tu pantalla de Admin/Analytics
 */

import { valentine14Scheduler } from './src/services/Valentine14NotificationScheduler';

export function CampaignMonitoringScreen() {
  const [stats, setStats] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const dashboard = await valentine14Scheduler.getCampaignDashboard();
        setStats(dashboard);
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    };

    loadStats();

    // Actualizar cada 30 segundos
    const interval = setInterval(loadStats, 30000);

    return () => clearInterval(interval);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    const dashboard = await valentine14Scheduler.getCampaignDashboard();
    setStats(dashboard);
    setRefreshing(false);
  };

  if (!stats) {
    return <ActivityIndicator />;
  }

  return (
    <ScrollView
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.dashboardContainer}>
        <Text style={styles.title}>❤️ CAMPAÑA VALENTINE 14</Text>

        {/* MÉTRICA 1: ENVIADAS */}
        <MetricCard
          icon="📤"
          label="Notificaciones Enviadas"
          value={stats.total_sent}
        />

        {/* MÉTRICA 2: CLICKS */}
        <MetricCard
          icon="👆"
          label="Clicks Recibidos"
          value={stats.total_clicked}
        />

        {/* MÉTRICA 3: CTR */}
        <MetricCard
          icon="🎯"
          label="Click-Through Rate (CTR)"
          value={`${stats.ctr_percent}%`}
          color="#FF69B4"
        />

        {/* MÉTRICA 4: DELIVERED */}
        <MetricCard
          icon="✅"
          label="Entregas Confirmadas"
          value={stats.total_delivered}
        />

        {/* HORAS PICO */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Horas Pico de Clicks</Text>
          {Object.entries(stats.top_hours).map(([hour, count]: any) => (
            <View key={hour} style={styles.hourRow}>
              <Text style={styles.hourLabel}>{hour}:00 - {(parseInt(hour) + 1) % 24}:00</Text>
              <View style={styles.hourBar}>
                <View
                  style={[
                    styles.hourBarFill,
                    {
                      width: `${(count / Math.max(...Object.values(stats.top_hours))) * 100}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.hourCount}>{count} clicks</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

// COMPONENT: MetricCard
function MetricCard({
  icon,
  label,
  value,
  color = '#FF1493',
}: {
  icon: string;
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <View style={[styles.metricCard, { borderLeftColor: color }]}>
      <Text style={styles.metricIcon}>{icon}</Text>
      <View>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={[styles.metricValue, { color }]}>{value}</Text>
      </View>
    </View>
  );
}

// ════════════════════════════════════════════════════════════
// 7️⃣ STYLES
// ════════════════════════════════════════════════════════════

const styles = StyleSheet.create({
  dashboardContainer: {
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#FF1493',
  },
  metricCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
    alignItems: 'center',
  },
  metricIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  metricLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  hourRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  hourLabel: {
    fontSize: 12,
    width: 60,
  },
  hourBar: {
    flex: 1,
    height: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  hourBarFill: {
    height: '100%',
    backgroundColor: '#FF1493',
  },
  hourCount: {
    fontSize: 12,
    fontWeight: 'bold',
    width: 40,
    textAlign: 'right',
  },
});

// ════════════════════════════════════════════════════════════
// RESUMEN
// ════════════════════════════════════════════════════════════

/**
 * Los 7 bloques de código anteriores te permiten:
 * 
 * 1. ✅ Setup inicial en App.tsx
 * 2. ✅ Integración con Mercado Pago (50% OFF)
 * 3. ✅ Testing manual de notificaciones
 * 4. ✅ Deep linking a SubscriptionScreen
 * 5. ✅ Backend job automático (14 Feb 10 AM)
 * 6. ✅ Dashboard en tiempo real
 * 7. ✅ Estilos para componentes
 * 
 * TODO:
 * - [ ] Copiar cada bloque a tu proyecto
 * - [ ] Reemplazar 'your-user-id' con IDs reales
 * - [ ] Configurar variables de entorno
 * - [ ] Probar con botón 🧪
 * - [ ] Ejecutar SQL schema
 * - [ ] Lanzar backend job
 * - [ ] Monitorear el 14 de Feb
 * 
 * ¡Éxito en la campaña! ❤️🔥
 */
