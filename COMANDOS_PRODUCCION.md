/**
 * ════════════════════════════════════════════════════
 * QUICK START - TANGUITO PRODUCCIÓN
 * ════════════════════════════════════════════════════
 * Comandos y pasos esenciales para pasar a producción
 * COPIA Y PEGA directamente en terminal
 */

// ════════════════════════════════════════════════════
// 1. SETUP SUPABASE CLI (PRIMERA VEZ)
// ════════════════════════════════════════════════════

/*
# Instalar CLI de Supabase
npm install -g @supabase/cli

# Loguear (te abrirá navegador)
supabase login

# Conectar a proyecto (reemplaza [ID])
supabase link --project-ref [tu-proyecto-id]

# Verificar que funciona
supabase status
*/

// ════════════════════════════════════════════════════
// 2. DEPLOY EDGE FUNCTION MERCADO PAGO (CRÍTICO)
// ════════════════════════════════════════════════════

/*
PASO 1: Agregar MP access token (PRODUCCIÓN)
─────────────────────────────────────────────
supabase secrets set MP_ACCESS_TOKEN="sk_live_[tu-token-aqui]"

PASO 2: Deployar función
─────────────────────────────────────────────
supabase functions deploy mercadopago-webhook --no-verify-jwt

PASO 3: Verificar en dashboard
─────────────────────────────
1. Abre https://supabase.co > Tu proyecto
2. Ve a Functions > mercadopago-webhook
3. Debe estar en color VERDE (deployed)
4. Copia su URL
*/

// ════════════════════════════════════════════════════
// 3. EJECUTAR SCHEMA EN SUPABASE (CRÍTICO)
// ════════════════════════════════════════════════════

/*
PASO 1: Abre Supabase Dashboard
──────────────────────────────
https://supabase.co/dashboard

PASO 2: Tu proyecto > SQL Editor
──────────────────────────────────
Click: "New Query" (botón azul)

PASO 3: Copiar SCHEMA_PRODUCCION.sql
──────────────────────────────────────
1. Abre archivo: ./SCHEMA_PRODUCCION.sql
2. Ctrl+A para seleccionar todo
3. Ctrl+C para copiar

PASO 4: Pegar en SQL Editor
────────────────────────────
Pega en el editor de texto en Supabase

PASO 5: Ejecutar
────────────────
Click botón "Run" (triángulo verde ▶️)

PASO 6: Verificar
────────────────
Debe mostrar: "Query executed successfully"
En sidebar izquierdo deberían aparecer las 8 tablas:
  ✓ profiles
  ✓ user_streaks
  ✓ content_reports
  ✓ referrals
  ✓ likes
  ✓ matches
  ✓ premium_subscriptions
  ✓ notifications_logs
*/

// ════════════════════════════════════════════════════
// 4. CONFIGURAR WEBHOOK EN MERCADO PAGO
// ════════════════════════════════════════════════════

/*
PASO 1: Abre Mercado Pago Dashboard
────────────────────────────────────
https://www.mercadopago.com.pe/dashboard

PASO 2: Ve a Configuración > Webhooks
──────────────────────────────────────
(O busca "Webhooks" en el menú)

PASO 3: Click "Agregar nuevo webhook" (botón azul)
────────────────────────────────────────────────────

PASO 4: Ingresa los datos:
────────────────────────────
URL: https://[tu-proyecto].supabase.co/functions/v1/mercadopago-webhook
(Reemplaza [tu-proyecto] con tu ID de Supabase)

Evento: payment.updated

PASO 5: Guardar
─────────────────
Click botón "Guardar"

PASO 6: Probar webhook (OPCIONAL)
──────────────────────────────────
Click en el webhook creado
Botón "Reintentar envío" o "Test"
Recibirás webhook de prueba
*/

// ════════════════════════════════════════════════════
// 5. ACTUALIZAR app.json CON TUS CREDENCIALES
// ════════════════════════════════════════════════════

/*
Abre: app.json

Busca la sección "extra" (está al final):

"extra": {
  "eas": {
    "projectId": "tu_eas_project_id"  ← CAMBIAR
  },
  "supabaseUrl": "https://tu_proyecto.supabase.co", ← CAMBIAR
  "supabaseAnonKey": "tu_supabase_anon_key", ← CAMBIAR
  "mercadoPagoPublicKey": "tu_mp_public_key", ← CAMBIAR
  "webhookUrl": "https://tu_proyecto.supabase.co/functions/v1/mercadopago-webhook", ← CAMBIAR
  "deepLinkBase": "tanguito://"
}

DÓNDE ENCONTRAR CADA VALOR:

1. Supabase URL:
   Dashboard > Tu proyecto > Settings > API
   Busca: "Project URL"

2. Supabase Anon Key:
   Dashboard > Tu proyecto > Settings > API
   Busca: "anon (public)" key

3. Mercado Pago Public Key:
   https://www.mercadopago.com.pe/dashboard
   Settings > API Credentials
   Busca: "Public key"

4. EAS Project ID:
   $ eas init
   O si ya existe: $ eas project info
*/

// ════════════════════════════════════════════════════
// 6. TESTING DEL FLUJO COMPLETO
// ════════════════════════════════════════════════════

/*
TEST 1: ¿Supabase conecta?
──────────────────────────
1. En terminal: npm start
2. En tu app, deberías ver usuarios autenticados
3. Si falla: Verifica supabaseUrl y supabaseAnonKey en app.json

TEST 2: ¿Schema existe?
──────────────────────
Panel Supabase > Table Editor
Deberías ver las 8 tablas listadas

TEST 3: ¿Edge Function existe?
──────────────────────────────
Panel Supabase > Functions > mercadopago-webhook
Debería estar en color VERDE

TEST 4: ¿Deep links funcionan?
─────────────────────────────

iOS (Simulador):
────────────────
xcrun simctl openurl booted "tanguito://payment-success"

Android (Emulador):
───────────────────
adb shell am start -W -a android.intent.action.VIEW \
  -d "tanguito://payment-success" com.tanguito.app

TEST 5: ¿Mercado Pago responde?
────────────────────────────────
En SubscriptionScreen.tsx, antes de "Comprar":

const plans = await mercadoPagoPeruService.getAvailablePlans();
console.log('Plans:', plans);

Deberías ver 3 planes en consola
*/

// ════════════════════════════════════════════════════
// 7. CONSTRUIR PARA PRODUCCIÓN
// ════════════════════════════════════════════════════

/*
PASO 1: Instalar EAS CLI
────────────────────────
npm install -g eas-cli

PASO 2: Login en EAS
──────────────────
eas login

PASO 3: Build para iOS (LARGA - 15-20 minutos)
──────────────────────────────────────────────
eas build --platform ios --auto-submit

PASO 4: Build para Android (LARGA - 15-20 minutos)
───────────────────────────────────────────────────
eas build --platform android --auto-submit

PASO 5: Enviar a tiendas
─────────────────────────
# iOS
eas submit --platform ios

# Android
eas submit --platform android

NOTA: Necesitarás:
- Developer Account en Apple ($99/año)
- Google Play Developer ($25 de una sola vez)
- Screenshots, descripción, términos de servicio
*/

export default {};
