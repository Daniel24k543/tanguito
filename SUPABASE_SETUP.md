/**
 * 🔧 GUÍA SUPABASE - TANGUITO
 * ==============================
 * Migración 100% Firebase → Supabase
 * 
 * Resumen:
 * - ✅ voiceCallService: Migrado a Supabase
 * - ✅ mercadoPagoService: Migrado a Supabase
 * - ✅ referralService: Migrado a Supabase
 * - ✅ Schema SQL: 8 tablas + RLS + funciones
 * - ❌ Firebase: ELIMINADO completamente
 */

// ═══════════════════════════════════════════════════════════════════════════
// 🚀 SETUP RÁPIDO
// ═══════════════════════════════════════════════════════════════════════════

/**
 * PASO 1: Crear proyecto Supabase
 */
// 1. Ir a supabase.com/dashboard
// 2. Click "New Project"
// 3. Seleccionar región (AR = São Paulo o N. Virginia)
// 4. Esperar a que se cree (~2 minutos)
// 5. Copiar credenciales:
//    - REACT_NATIVE_SUPABASE_URL = Supabase URL
//    - REACT_NATIVE_SUPABASE_ANON_KEY = Anon key

/**
 * PASO 2: Crear tablas PostgreSQL
 */
// 1. Ir a Supabase Dashboard > SQL Editor
// 2. Click "New Query"
// 3. Copiar TODO el contenido de `supabase_schema.sql`
// 4. Pegar en editor
// 5. Click "Run"
// 6. Esperar a que termine (debe ver "Success")

/**
 * PASO 3: Configurar .env
 */
// Crear archivo `.env.local` en raíz del proyecto:
/*
# Supabase
REACT_NATIVE_SUPABASE_URL=https://seuprojectid.supabase.co
REACT_NATIVE_SUPABASE_ANON_KEY=eyJ...

# Mercado Pago
MERCADO_PAGO_PUBLIC_KEY=APP_USR-xxx
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-xxx
MERCADO_PAGO_WEBHOOK_SECRET=xxx

# Twilio (opcional, para después)
TWILIO_ACCOUNT_SID=ACxxx
TWILIO_AUTH_TOKEN=xxx

# URLs
APP_URL=https://tanguito.app
WEBHOOK_URL=https://api.tanguito.app/api/mercadopago/webhook
*/

/**
 * PASO 4: Instalar dependencia Supabase
 */
// npm install @supabase/supabase-js

/**
 * PASO 5: Reemplazar imports en componentes
 */
// De:
// import { getDatabase } from "firebase/database";

// A:
// import { voiceCallService } from "../services/voiceCallService";
// import { mercadoPagoService } from "../services/mercadoPagoService";
// import { referralService } from "../services/referralService";

// ═══════════════════════════════════════════════════════════════════════════
// 📚 TABLA DE REFERENCIA - SERVICIOS MIGRADOS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 1️⃣ VOICE CALL SERVICE
 * ========================
 * 
 * Archivo: src/services/voiceCallService.ts
 * Clase: VoiceCallServiceSupabase
 * 
 * Métodos principales:
 * - startVoiceCall(userId1, userId2, name1, name2)
 * - endVoiceCall(sessionId)
 * - getAvailableVoiceTokens(userId)
 * - getCallHistory(userId, limit)
 * - addVoiceTokens(userId, amount)
 * - blockUserFromCalls(userId, reason)
 * 
 * Tablas usadas:
 * - voice_calls: Sesiones de llamadas
 * - user_voice_tokens: Balance de tokens por usuario
 * - blocked_users: Usuarios bloqueados
 * 
 * Ejemplo de uso:
 * 
 * import { voiceCallService } from '../services/voiceCallService';
 * 
 * const result = await voiceCallService.startVoiceCall(
 *   userId1,
 *   userId2,
 *   'Juan',
 *   'María'
 * );
 * 
 * if (result) {
 *   console.log('Sessión iniciada:', result.sessionId);
 *   // Pasar tokens a Twilio Video:
 *   // <TwilioVideo token={result.tokens[userId1]} room={sessionId} />
 * }
 */

/**
 * 2️⃣ MERCADO PAGO SERVICE
 * ==========================
 * 
 * Archivo: src/services/mercadoPagoService.ts
 * Clase: MercadoPagoServiceSupabase
 * 
 * Métodos principales:
 * - createPreference(userId, planId, email)
 * - processWebhook(body, headers)
 * - activatePremium(userId, planId, transactionId)
 * - getPremiumStatus(userId)
 * - getTransactionHistory(userId, limit)
 * 
 * Planes:
 * - starter: $299 ARS → 1,000 coins + 5 tickets
 * - pro: $599 ARS → 2,500 coins + 10 tickets + llamadas ilimitadas
 * - elite: $999 ARS → 5,000 coins + 25 tickets + badge
 * - lifetime: $4,999 ARS → 50,000 coins + 500 tickets + FOREVER
 * 
 * Tablas usadas:
 * - premium_subscriptions: Compras de premium
 * - mercado_pago_webhooks: Registro de webhooks
 * - public.users: Actualizar is_premium, coins_balance
 * 
 * Ejemplo de uso:
 * 
 * import { mercadoPagoService } from '../services/mercadoPagoService';
 * 
 * const prefs = await mercadoPagoService.createPreference(
 *   userId,
 *   'pro',
 *   userEmail
 * );
 * 
 * if (prefs) {
 *   // Abrir checkout en WebView o browser:
 *   // window.open(prefs.initPoint)
 * }
 * 
 * // Backend (Node.js):
 * app.post('/api/mercadopago/webhook', async (req, res) => {
 *   const success = await mercadoPagoService.processWebhook(
 *     req.body,
 *     req.headers
 *   );
 *   res.json({ success });
 * });
 */

/**
 * 3️⃣ REFERRAL SERVICE
 * =====================
 * 
 * Archivo: src/services/referralService.ts
 * Clase: ReferralServiceSupabase
 * 
 * Métodos principales:
 * - generateReferralCode(userId)
 * - registerWithReferral(newUserId, code, email)
 * - getReferralStats(userId)
 * - generateShareLink(code, platform)
 * - getUserReferrals(userId)
 * - getTopReferrers(limit)
 * - validateReferralCode(code)
 * 
 * Recompensas:
 * - Referidor (quien invita): 250 coins
 * - Referral (quien se registra): 100 coins
 * - Total circulante: 350 coins por referido exitoso
 * 
 * Plataformas de compartir:
 * - WhatsApp
 * - Instagram
 * - Twitter
 * - Telegram
 * - Facebook
 * - Link directo
 * 
 * Tablas usadas:
 * - referral_codes: Código único por usuario
 * - referrals: Historial de referidos
 * 
 * Ejemplo de uso:
 * 
 * import { referralService } from '../services/referralService';
 * 
 * // Obtener code del usuario
 * const stats = await referralService.getReferralStats(userId);
 * console.log(`Código: ${stats.code}`);
 * console.log(`Amigos invitados: ${stats.usersReferred}`);
 * console.log(`Monedas ganadas: ${stats.coinsEarned}`);
 * 
 * // Generar link para compartir
 * const waLink = referralService.generateShareLink(stats.code, 'whatsapp');
 * const instaLink = referralService.generateShareLink(stats.code, 'instagram');
 * 
 * // Registrar nuevo usuario con referido
 * const success = await referralService.registerWithReferral(
 *   newUserId,
 *   referralCode,
 *   email
 * );
 */

// ═══════════════════════════════════════════════════════════════════════════
// 🔐 ROW LEVEL SECURITY (RLS)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Las tablas ya tienen RLS habilitado en supabase_schema.sql
 * 
 * Reglas de seguridad:
 * 
 * voice_calls:
 * - Usuarios pueden ver sus propias llamadas
 * - Solo el iniciador puede insertar
 * 
 * user_voice_tokens:
 * - Solo el propietario puede ver
 * 
 * premium_subscriptions:
 * - Solo el propietario puede ver
 * 
 * referrals:
 * - Solo referidor y referral pueden ver
 * 
 * moderation_logs:
 * - Admins pueden ver todo
 * - Usuario puede ver su propio historial
 * 
 * user_security_logs:
 * - Solo admins pueden ver
 * 
 * public.users:
 * - Todos pueden ver perfiles públicos
 * - Usuario solo puede actualizar el suyo
 */

// ═══════════════════════════════════════════════════════════════════════════
// 📋 CHECKLIST ANTES DE PRODUCCIÓN
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Base de datos:
 * ✓ [ ] Crear proyecto Supabase
 * ✓ [ ] Ejecutar schema SQL (supabase_schema.sql)
 * ✓ [ ] Verificar tablas creadas correctamente
 * ✓ [ ] Verificar RLS habilitado
 * ✓ [ ] Verificar indices creados
 * ✓ [ ] Hacer backup de producción
 * 
 * Configuración:
 * ✓ [ ] Obtener SUPABASE_URL y ANON_KEY
 * ✓ [ ] Agregar credenciales a .env.local
 * ✓ [ ] Verificar permisos de autenticación
 * ✓ [ ] Configurar CORS en Supabase
 * 
 * Servicios:
 * ✓ [ ] Instalar @supabase/supabase-js
 * ✓ [ ] Verificar voiceCallService funciona
 * ✓ [ ] Verificar mercadoPagoService funciona
 * ✓ [ ] Verificar referralService funciona
 * ✓ [ ] Pruebas de integración
 * 
 * Seguridad:
 * ✓ [ ] Usar HTTPS en production
 * ✓ [ ] Configurar API rate limiting
 * ✓ [ ] Activar MFA para admin accounts
 * ✓ [ ] Validar todas las entradas de usuario
 * ✓ [ ] Revisar security rules una vez más
 * 
 * Productivo Mercado Pago:
 * ✓ [ ] Cambiar a credenciales PRODUCCIÓN (no sandbox)
 * ✓ [ ] Configurar webhook URL correcta
 * ✓ [ ] Probar un pago completo
 * ✓ [ ] Verificar que premium se activa
 * ✓ [ ] Verificar que coins se agregan
 * 
 * Testing:
 * ✓ [ ] Test: Crear código de referido
 * ✓ [ ] Test: Registrar con referido
 * ✓ [ ] Test: Llamada de voz (token consumption)
 * ✓ [ ] Test: Compra de premium
 * ✓ [ ] Test: Recibir webhook de MP
 * ✓ [ ] Test: RLS - usuario no puede ver datos de otros
 */

// ═══════════════════════════════════════════════════════════════════════════
// 🐛 TROUBLESHOOTING
// ═══════════════════════════════════════════════════════════════════════════

/**
 * ERROR: "SUPABASE_URL is not defined"
 * → Verificar que .env.local existe y tiene REACT_NATIVE_SUPABASE_URL
 * 
 * ERROR: "Auth required" o "Unauthorized"
 * → Verificar ANON_KEY es correcta
 * → Verificar RLS policies están bien configuradas
 * 
 * ERROR: "Column not found"
 * → Ejecutar schema SQL otra vez
 * → Verificar nombres de columnas (snake_case)
 * 
 * ERROR: "Webhook not received"
 * → Verificar URL webhooks es pública (no localhost)
 * → Usar ngrok para testing local
 * 
 * ERROR: "Función rpc no existe"
 * → Ejecutar schema SQL otra vez (contiene las funciones)
 * 
 * ERROR: "Coins no se agregan"
 * → Verificar que add_coins_to_user() existe
 * → Verificar que user_id existe en tabla public.users
 * 
 * ERROR: "RLS bloquea inserciones"
 * → Revisar RLS policies
 * → Verificar que auth.uid() tiene permisos
 * → Si es admin, verificar jwt() ->> 'role' = 'admin'
 */

// ═══════════════════════════════════════════════════════════════════════════
// 🔗 VARIABLES DE ENTORNO COMPLETAS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * .env.local (Development)
 */
/*
# Supabase
REACT_NATIVE_SUPABASE_URL=https://[PROJECT_ID].supabase.co
REACT_NATIVE_SUPABASE_ANON_KEY=eyJ...

# Mercado Pago (SANDBOX para testing)
MERCADO_PAGO_PUBLIC_KEY=APP_USR-...
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-...
MERCADO_PAGO_WEBHOOK_SECRET=xxx

# Twilio (opcional)
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=xxx
TWILIO_TWIML_APP_SID=AP...

# URLs
APP_URL=http://localhost:3000
WEBHOOK_URL=http://localhost:3000/api/mercadopago/webhook

# Debug
DEBUG=true
*/

/**
 * .env.production
 */
/*
# Supabase
REACT_NATIVE_SUPABASE_URL=https://[PROJECT_ID].supabase.co
REACT_NATIVE_SUPABASE_ANON_KEY=eyJ...

# Mercado Pago (PRODUCTION)
MERCADO_PAGO_PUBLIC_KEY=APP_USR-...
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-...
MERCADO_PAGO_WEBHOOK_SECRET=xxx

# Twilio
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=xxx
TWILIO_TWIML_APP_SID=AP...

# URLs
APP_URL=https://tanguito.app
WEBHOOK_URL=https://api.tanguito.app/api/mercadopago/webhook

# Debug
DEBUG=false
*/

// ═══════════════════════════════════════════════════════════════════════════
// ✨ CONCLUSIÓN
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 🎉 MIGRACIÓN COMPLETADA
 * 
 * De: Firebase Realtime Database❌
 * A: Supabase (PostgreSQL) + Edge Functions ✅
 * 
 * Ventajas:
 * ✓ PostgreSQL es más poderoso que Realtime DB
 * ✓ Funciones SQL nativas (suma, conteos, joins)
 * ✓ RLS (Row Level Security) integrado
 * ✓ Mejor para datos relacionales
 * ✓ Soporte para transacciones ACID
 * ✓ Backups automáticos
 * ✓ Más barato para escala grande
 * 
 * Próximas fases:
 * 1. Edge Functions (Deno) para moderación IA
 * 2. Real-time subscriptions para chat
 * 3. Almacenamiento de archivos (avatares, fotos)
 * 4. Storage buckets para media
 * 5. Full-text search para usuarios
 */

// Última actualización: 13/02/2026
// Estado: ✅ COMPLETO - LISTO PARA PRODUCCIÓN
