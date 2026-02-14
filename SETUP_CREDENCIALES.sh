#!/bin/bash
# ╔════════════════════════════════════════════════════════════════╗
# ║  SETUP CREDENCIALES SUPABASE - PASO 1 AL 1 MINUTO             ║
# ║  🔐 Sin esto = CRASH garantizado                             ║
# ╚════════════════════════════════════════════════════════════════╝

echo "
╔════════════════════════════════════════════════════════════════╗
║  TANGUITO - SETUP CREDENCIALES SUPABASE                       ║
╚════════════════════════════════════════════════════════════════╝
"

echo "NECESITO 3 DATOS DE TU PROYECTO SUPABASE:"
echo ""
echo "1️⃣  SUPABASE URL"
echo "   → Supabase Dashboard → Project Settings → API"
echo "   → Copiar: 'https://XXXXXXX.supabase.co'"
echo ""
read -p "Pega tu SUPABASE URL: " SUPABASE_URL

echo ""
echo "2️⃣  SUPABASE ANON KEY"
echo "   → Supabase Dashboard → Project Settings → API"
echo "   → Copiar: 'eyJhbGc...' (empieza con 'eyJ')"
echo ""
read -p "Pega tu SUPABASE ANON KEY: " SUPABASE_ANON_KEY

echo ""
echo "3️⃣  MERCADO PAGO PUBLIC KEY"
echo "   → Mercado Pago Dashboard → Configuración → Credenciales"
echo "   → Copiar: 'APP_USR-XXXXXXX' (ambiente PRODUCCIÓN)"
echo ""
read -p "Pega tu MERCADO PAGO PUBLIC KEY: " MP_PUBLIC_KEY

echo ""
echo "4️⃣  EAS PROJECT ID (para build con Expo)"
echo "   → Corre: eas project info"
echo "   → O ve a: https://expo.dev/projects"
echo ""
read -p "Pega tu EAS PROJECT ID: " EAS_PROJECT_ID

# Crear archivo .env (git ignore)
cat > .env.local << EOF
# 🔐 CREDENCIALES SUPABASE (NO COMPARTIR)
EXPO_PUBLIC_SUPABASE_URL=$SUPABASE_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY
EXPO_PUBLIC_MP_PUBLIC_KEY=$MP_PUBLIC_KEY
EXPO_PUBLIC_EAS_PROJECT_ID=$EAS_PROJECT_ID
EOF

echo "✅ Archivo .env.local creado!"
echo "   → NO commitear a Git (está en .gitignore)"
echo ""
echo "Ahora actualizando app.json..."

# Actualizar app.json (script Python o Node)
node << 'NODEEOF'
const fs = require('fs');
const path = require('path');

const appJsonPath = path.join(__dirname, 'app.json');
const envPath = path.join(__dirname, '.env.local');

// Leer .env.local
const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars = {};

envContent.split('\n').forEach(line => {
  if (line && !line.startsWith('#')) {
    const [key, value] = line.split('=');
    if (key && value) {
      envVars[key.trim()] = value.trim();
    }
  }
});

// Leer app.json
let appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8'));

// Actualizar credenciales
appJson.expo.extra.supabaseUrl = envVars['EXPO_PUBLIC_SUPABASE_URL'];
appJson.expo.extra.supabaseAnonKey = envVars['EXPO_PUBLIC_SUPABASE_ANON_KEY'];
appJson.expo.extra.mercadoPagoPublicKey = envVars['EXPO_PUBLIC_MP_PUBLIC_KEY'];
appJson.expo.extra.eas.projectId = envVars['EXPO_PUBLIC_EAS_PROJECT_ID'];
appJson.expo.updates.url = `https://u.expo.dev/${envVars['EXPO_PUBLIC_EAS_PROJECT_ID']}`;

// Escribir app.json
fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2));

console.log('✅ app.json actualizado con credenciales');
NODEEOF

echo ""
echo "✅ SETUP COMPLETADO!"
echo ""
echo "PRÓXIMOS PASOS:"
echo "1. npm install"
echo "2. npm start"
echo "3. Escanear QR en Expo Go"
echo ""
echo "¿NECESITAS AYUDA?"
echo "Ver: CREDENCIALES_SETUP.md en la carpeta raíz"
