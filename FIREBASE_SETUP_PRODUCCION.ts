/**
 * 🔒 FIREBASE SECURITY & ARCHITECTURE v2.0
 * ============================================
 * Estructura completa de base de datos para Tanguito Premium
 * 
 * TABLAS REQUERIDAS EN FIREBASE REALTIME DATABASE
 */

// ============================================
// 1. ESTRUCTURA DE TABLAS A CREAR
// ============================================

/*
Copiar esta estructura en Firebase Console:
Database > + button > Create new reference on root

RUTAS A CREAR:

1. users/ ✅ EXISTE
   {userId}/
     - id, email, fullName, role, coins, currentStreak
     - isPremium: boolean
     - premiumExpiresAt: timestamp
     - referralCode: string
     - referredBy: string (userId who invited them)
     - referralStats: { usersReferred: 5, coinsEarned: 50, ticketsEarned: 2 }

2. premium/ 🆕 CREAR
   {premiumId}/
     - userId: string
     - transactionId: string (Mercado Pago)
     - planType: 'monthly' | 'yearly' | 'lifetime'
     - coinsAmount: number
     - purchasedAt: timestamp
     - expiresAt: timestamp
     - status: 'active' | 'expired' | 'cancelled'
     - price: number (ARS)
     - paymentMethod: 'mercadopago'

3. referrals/ 🆕 CREAR
   {referralId}/
     - referrerUserId: string (quien invita)
     - referredUserId: string (quien es invitado)
     - coinsRewarded: number
     - ticketsRewarded: number
     - createdAt: timestamp
     - status: 'pending' | 'completed' | 'expired'

4. moderationLogs/ 🆕 CREAR
   {logId}/
     - userId: string
     - messageId: string
     - originalText: string
     - flaggedWords: string[]
     - severity: 'low' | 'medium' | 'high'
     - action: 'flagged' | 'deleted' | 'warned' | 'blocked'
     - timestamp: number
     - reason: string

5. voiceCallsSessions/ 🆕 CREAR
   {sessionId}/
     - userId1: string
     - userId2: string
     - startTime: timestamp
     - endTime: timestamp
     - duration: number (segundos)
     - status: 'active' | 'ended' | 'failed'
     - twillioSessionId: string

6. mercadopagoWebhooks/ 🆕 CREAR
   {webhookId}/
     - mpEventId: string
     - userId: string
     - transactionId: string
     - status: string
     - amount: number
     - processedAt: timestamp
     - rawData: {} (JSON completo de Mercado Pago)

7. securityLogs/ 🆕 CREAR
   {logId}/
     - userId: string
     - action: 'login' | 'logout' | 'suspicious' | 'blocked'
     - ipAddress: string
     - userAgent: string
     - timestamp: number
     - details: string

8. blockedUsers/ 🆕 CREAR
   {blockId}/
     - blockedUserId: string
     - reason: string
     - blockType: 'temporary' | 'permanent'
     - expiresAt: timestamp (null si permanent)
     - blockingReason: string
     - blockedAt: timestamp

9. fraudDetection/ 🆕 CREAR
   {fraudId}/
     - userId: string
     - action: 'suspicious' | 'confirmed' | 'false_alarm'
     - riskScore: number (0-100)
     - details: string
     - timestamp: number
     - manualReview: boolean
*/

// ============================================
// 2. FIREBASE SECURITY RULES COMPLETAS
// ============================================

const SECURITY_RULES = `{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth.uid === $uid || root.child('users').child(auth.uid).child('role').val() === 'admin'",
        ".write": "auth.uid === $uid || root.child('users').child(auth.uid).child('role').val() === 'admin'",
        "isPremium": {
          ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'"
        },
        "role": {
          ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'"
        },
        "referralCode": {
          ".read": true
        }
      }
    },
    
    "premium": {
      ".read": "root.child('users').child(auth.uid).child('role').val() === 'admin'",
      "$premiumId": {
        ".read": "root.child('premium').child($premiumId).child('userId').val() === auth.uid || root.child('users').child(auth.uid).child('role').val() === 'admin'",
        ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'"
      }
    },
    
    "referrals": {
      ".read": "auth.uid !== null",
      ".write": "auth.uid !== null",
      "$referralId": {
        ".read": true,
        ".write": "root.child('referrals').child($referralId).child('referrerUserId').val() === auth.uid || auth.uid !== null"
      }
    },
    
    "moderationLogs": {
      ".read": "root.child('users').child(auth.uid).child('role').val() === 'admin'",
      ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'"
    },
    
    "voiceCallsSessions": {
      ".read": "auth.uid !== null",
      ".write": "auth.uid !== null",
      "$sessionId": {
        ".read": "root.child('voiceCallsSessions').child($sessionId).child('userId1').val() === auth.uid || root.child('voiceCallsSessions').child($sessionId).child('userId2').val() === auth.uid",
        ".write": "auth.uid !== null"
      }
    },
    
    "mercadopagoWebhooks": {
      ".read": false,
      ".write": "data.child('mpEventId').val() !== null"
    },
    
    "securityLogs": {
      ".read": "root.child('users').child(auth.uid).child('role').val() === 'admin'",
      ".write": "auth.uid !== null || true"
    },
    
    "blockedUsers": {
      ".read": "auth.uid !== null",
      ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'"
    },
    
    "fraudDetection": {
      ".read": "root.child('users').child(auth.uid).child('role').val() === 'admin'",
      ".write": "auth.uid !== null"
    }
  }
}`;

// ============================================
// 3. ENVIRONMENT VARIABLES REQUERIDAS
// ============================================

const ENV_VARIABLES = {
  // Firebase (ya existe)
  FIREBASE_API_KEY: "process.env.FIREBASE_API_KEY",
  FIREBASE_AUTH_DOMAIN: "process.env.FIREBASE_AUTH_DOMAIN",
  FIREBASE_PROJECT_ID: "process.env.FIREBASE_PROJECT_ID",
  FIREBASE_DATABASE_URL: "process.env.FIREBASE_DATABASE_URL",

  // 🔴 NUEVAS - Mercado Pago
  MERCADO_PAGO_PUBLIC_KEY: "process.env.MERCADO_PAGO_PUBLIC_KEY",
  MERCADO_PAGO_ACCESS_TOKEN: "process.env.MERCADO_PAGO_ACCESS_TOKEN",
  MERCADO_PAGO_WEBHOOK_SECRET: "process.env.MERCADO_PAGO_WEBHOOK_SECRET",

  // 🔴 NUEVAS - Twilio (para llamadas/audio)
  TWILIO_ACCOUNT_SID: "process.env.TWILIO_ACCOUNT_SID",
  TWILIO_AUTH_TOKEN: "process.env.TWILIO_AUTH_TOKEN",
  TWILIO_TWIML_APP_SID: "process.env.TWILIO_TWIML_APP_SID",

  // 🔴 NUEVAS - Google Perspective API (moderación IA)
  GOOGLE_PERSPECTIVE_API_KEY: "process.env.GOOGLE_PERSPECTIVE_API_KEY",

  // 🔴 NUEVAS - JWT Secret (encriptación)
  JWT_SECRET: "process.env.JWT_SECRET",

  // 🔴 NUEVAS - Rate Limiting
  RATE_LIMIT_CALLS_PER_MINUTE: "5",
  RATE_LIMIT_MESSAGES_PER_MINUTE: "30",
};

// ============================================
// 4. INSTRUCCIONES .env
// ============================================

const ENV_TEMPLATE = `
# FIREBASE (existente)
FIREBASE_API_KEY=xxx
FIREBASE_AUTH_DOMAIN=xxx
FIREBASE_PROJECT_ID=xxx
FIREBASE_DATABASE_URL=https://xxx.firebasedatabase.app

# MERCADO PAGO (nuevo)
# Ve a: https://www.mercadopago.com.ar - Crea app de desarrollo
MERCADO_PAGO_PUBLIC_KEY=APP_USR-xxxxxxxxxxxxxxxxxx-yyyyyyyyyy
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-xxxxxxxxxxxxxxxxxxxx-yyyyyyyyyyyyyyyyyy
MERCADO_PAGO_WEBHOOK_SECRET=tu_webhook_secret_key

# TWILIO (nuevo - opcional, solo si quieres llamadas)
# Ve a: https://www.twilio.com - Crea cuenta
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_xxxxxxxxxxxxx
TWILIO_TWIML_APP_SID=APxxxxxxxxxxxxxxxxxxxxxxxxxx

# GOOGLE PERSPECTIVE API (nuevo - moderación IA)
# Ve a: https://console.cloud.google.com - Habilita Perspective API
GOOGLE_PERSPECTIVE_API_KEY=AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# SEGURIDAD (nuevo)
JWT_SECRET=tu_secret_muy_largo_y_aleatorio_xxxxxxxxxxxxx

# RATE LIMITING
RATE_LIMIT_CALLS_PER_MINUTE=5
RATE_LIMIT_MESSAGES_PER_MINUTE=30
`;

// ============================================
// 5. PASOS PARA CONFIGURAR
// ============================================

const SETUP_STEPS = `
📋 PASOS PARA CONFIGURAR TODO:

PASO 1: FIREBASE - Crear tablas extras
─────────────────────────────────────
1. Firebase Console > Realtime Database
2. Haz click en "+" button (add reference)
3. Crea estas rutas:
   - premium/
   - referrals/
   - moderationLogs/
   - voiceCallsSessions/
   - mercadopagoWebhooks/
   - securityLogs/
   - blockedUsers/
   - fraudDetection/

4. En "Rules" tab, reemplaza TODO el contenido con SECURITY_RULES (arriba)
5. Click "Publish"

PASO 2: MERCADO PAGO - Configurar
──────────────────────────────────
1. Ve a https://www.mercadopago.com.ar
2. Login con tu cuenta
3. Ir a "Configuración > Aplicaciones"
4. Crear nueva app: "Tanguito Premium"
5. Copiar:
   - Public Key → MERCADO_PAGO_PUBLIC_KEY
   - Access Token → MERCADO_PAGO_ACCESS_TOKEN
6. En "Integraciones > Webhooks"
   - Agregar webhook URL: https://tanguito.com/api/mercadopago/webhook
   - Copiar Secret → MERCADO_PAGO_WEBHOOK_SECRET

PASO 3: TWILIO - Configurar (opcional, solo para llamadas)
────────────────────────────────────────────────────────
1. Ve a https://www.twilio.com
2. Sign up → Free trial
3. Dashboard > Account Info
4. Copiar SID y Auth Token
5. Create TwiML App → Copiar APP SID

PASO 4: GOOGLE PERSPECTIVE - Configurar (moderación)
─────────────────────────────────────────────────────
1. Ve a https://console.cloud.google.com
2. Crear nuevo proyecto
3. Ir a "APIs & Services > Library"
4. Buscar "Perspective API"
5. Click "Enable"
6. Crear credenciales > API Key
7. Copiar API Key

PASO 5: ENVIRONMENT - Agregar a .env
─────────────────────────────────────
1. En tu proyecto root, crea .env.local
2. Copia el contenido de ENV_TEMPLATE (arriba)
3. Reemplaza xxx con tus valores reales
4. NO commits .env (agregar a .gitignore)

PASO 6: CREAR JWT_SECRET
────────────────────────
Genera string random aleatorio de 64 chars:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

Copiar resultado → JWT_SECRET=xxxxx
`;

export default {
  SECURITY_RULES,
  ENV_VARIABLES,
  ENV_TEMPLATE,
  SETUP_STEPS
};
