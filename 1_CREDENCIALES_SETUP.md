╔════════════════════════════════════════════════════════════════════════════╗
║                     🔐 SETUP CREDENCIALES - PASO A PASO                     ║
║                     Para evitar CRASHES en la app                           ║
╚════════════════════════════════════════════════════════════════════════════╝

# 📋 NECESITAS 4 DATOS

## 1️⃣ SUPABASE URL

**Dónde conseguirla:**
1. Ve a → https://supabase.com/dashboard
2. Click en tu proyecto "Tanguito"
3. Vé a: Settings → API → Copy "Project URL"
   - Debe verse como: `https://XXXXX.supabase.co`

**Ejemplo:**
```
https://abcde12345.supabase.co
```

---

## 2️⃣ SUPABASE ANON KEY

**Dónde conseguirla:**
1. En el mismo lugar: Settings → API
2. Copy "anon public" key
   - Empieza con: `eyJhbGc...` (muy larga)

**Ejemplo:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY...
```

---

## 3️⃣ MERCADO PAGO PUBLIC KEY

**Dónde conseguirla:**
1. Ve a → https://www.mercadopago.com/developers/panel
2. Click en "Credentials" (Credenciales)
3. Asegúrate que estés en "PRODUCTION" (no Sandbox!)
4. Copy "Public key"
   - Empieza con: `APP_USR-` (importante!)

**Ejemplo:**
```
APP_USR-1234567890abcdefghijklmnop
```

---

## 4️⃣ EAS PROJECT ID

**Dónde conseguirlo:**
1. Opción A: Corre en terminal:
   ```bash
   eas project info
   ```
   Te va a mostrar el ID

2. Opción B: Ve a → https://expo.dev/projects
   Busca tu proyecto "tanguito"
   Copy el ID

**Ejemplo:**
```
a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

---

# 🔧 ACTUALIZAR ARCHIVO app.json

Una vez tengas los 4 datos, abre: **app.json**

Busca esta sección (línea ~95):
```json
"extra": {
  "eas": {
    "projectId": "tu_eas_project_id"
  },
  "supabaseUrl": "https://tu_proyecto.supabase.co",
  "supabaseAnonKey": "tu_supabase_anon_key",
  "mercadoPagoPublicKey": "tu_mp_public_key",
  "webhookUrl": "https://tu_proyecto.supabase.co/functions/v1/mercadopago-webhook",
  "deepLinkBase": "tanguito://"
}
```

**Reemplaza los placeholders:**

```json
"extra": {
  "eas": {
    "projectId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"  ← TU EAS ID
  },
  "supabaseUrl": "https://abcde12345.supabase.co",  ← TU SUPABASE URL
  "supabaseAnonKey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",  ← TU ANON KEY
  "mercadoPagoPublicKey": "APP_USR-1234567890abcdefghijklmnop",  ← TU MP KEY
  "webhookUrl": "https://abcde12345.supabase.co/functions/v1/mercadopago-webhook",
  "deepLinkBase": "tanguito://"
}
```

⚠️ **IMPORTANTE:**
- NO incluyas `https://` en el Anon Key
- NO compartas estas credenciales públicamente
- MP Public Key: Asegúrate que sea PRODUCTION, no Sandbox

---

# 🚀 SIGUIENTES PASOS

Una vez actualices app.json:

```bash
# 1. Instalar dependencias
npm install

# 2. Limpiar cache
npm start -- --reset-cache

# 3. Escanear QR en Expo Go
# (debería ver HomeScreen sin errores)
```

---

# ❌ SI AÚN HAY CRASHES

Verifica:
1. ¿No hay typos en las credenciales?
2. ¿app.json tiene sintaxis JSON válida? (sin vírgulas extras)
3. ¿Supabase está activo? (ve a supabase.com/dashboard)
4. ¿Mercado Pago cuenta está activa?

Ver logs:
```bash
npm start
# En Expo Go, shake para ver logs
```

---

**Hecho? ✅ Ahora:** npm install && npm start
