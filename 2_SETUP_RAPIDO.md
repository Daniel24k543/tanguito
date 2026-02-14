╔════════════════════════════════════════════════════════════════════════════╗
║              🚀 SETUP RÁPIDO SIN CRASHES - SIGUE EXACTAMENTE               ║
║                     Tanguito APK v1.0.0 Production Ready                   ║
╚════════════════════════════════════════════════════════════════════════════╝

## ⏱️ TIEMPO TOTAL: ~15 MINUTOS

---

# PASO 0️⃣: ANTES DE EMPEZAR

**Necesitas tener instalado:**
- Node.js 18+ → https://nodejs.org/
- Expo CLI → `npm install -g expo-cli`
- EAS CLI → `npm install -g eas-cli`
- Git (para commitear cambios)

**Verifica:**
```bash
node --version    # Debe ser v18.0.0 o mayor
npm --version     # Debe ser 9.0.0 o mayor
expo --version    # Debe ser 50.0.0 o mayor
eas --version     # Debe existir
```

---

# PASO 1️⃣: CREDENCIALES (3 MIN)

**FILE:** `app.json` (línea 95-105)

Reemplaza estos placeholders con TUS credenciales:

```json
"extra": {
  "eas": {
    "projectId": "REEMPLAZA_CON_TU_EAS_PROJECT_ID"
  },
  "supabaseUrl": "REEMPLAZA_CON_TU_SUPABASE_URL",
  "supabaseAnonKey": "REEMPLAZA_CON_TU_SUPABASE_ANON_KEY",
  "mercadoPagoPublicKey": "REEMPLAZA_CON_TU_MP_PUBLIC_KEY",
  "webhookUrl": "REEMPLAZA_CON_TU_WEBHOOK_URL",
  "deepLinkBase": "tanguito://"
}
```

**¿Dónde conseguirlas?**
→ VER: `1_CREDENCIALES_SETUP.md`

✅ **Verificación:**
- `projectId`: No debe contener "REEMPLAZA"
- `supabaseUrl`: Debe ser `https://XXXXX.supabase.co`
- `supabaseAnonKey`: Debe empezar con `eyJ`
- `mercadoPagoPublicKey`: Debe ser `APP_USR-`

---

# PASO 2️⃣: INSTALAR DEPENDENCIAS (2 MIN)

```bash
# Limpiar node_modules (IMPORTANTE)
rm -r node_modules
rm package-lock.json

# Instalar dependencias nuevas (sin Firebase!)
npm install

# Verificar que se instaló bien
npm list @supabase/supabase-js
```

⚠️ **Si hay errores:** Ver nota al final de este archivo

---

# PASO 3️⃣: SETUP EXPO (2 MIN)

```bash
# Login en Expo (necesita tu cuenta expo.dev)
expo login

# Link con tu proyecto EAS
eas init

# O si ya está linkeado:
eas project info
```

✅ Debe mostrar: "Project: tanguito"

---

# PASO 4️⃣: EJECUTAR LOCALMENTE (2 MIN)

```bash
# Limpiar cache (CRÍTICO para evitar crashes)
rm -rf node_modules/.cache
npm start -- --reset-cache
```

**Debería ver:**
```
Starting Metro Bundler
Tunnel URL: exp://...
 expo start --tunnel
```

**En tu teléfono:**
1. Abre app Expo Go
2. Escanea el QR que aparece en terminal
3. Debería ver HomeScreen SIN CRASHES ✅

**Si CRASHES:**
- Shake con el teléfono → Ver error en rojo
- Luego: Paso 5 (Debugging)

---

# PASO 5️⃣: BUILD PARA TESTING (3 MIN)

Una vez funciona localmente, build para testing:

```bash
# Build APK para testing (Android)
eas build --platform android --profile preview

# O iOS (requiere Mac)
eas build --platform ios --profile preview

# Ver progreso:
eas build:list
```

⏳ Espera ~5-10 minutos

---

# PASO 6️⃣: DOWNLOAD APK + TEST (2 MIN)

Una vez esté ready:

```bash
# Descargar build
eas build:list
# Click en el link del APK

# En teléfono Android:
# 1. Abre APK descargado
# 2. Install
# 3. Open Tanguito
# 4. Debe funcionar sin crashes
```

---

# PASO 7️⃣: BUILD PARA PRODUCCIÓN (1 MIN)

Una vez verificado, build production:

```bash
# Android Production
eas build --platform android --profile production

# iOS Production (si tienes Mac)
eas build --platform ios --profile production
```

---

# PASO 8️⃣: SUBMIT A STORES (variable)

```bash
# To Google Play
eas submit --platform android --latest

# To App Store (iOS, requiere Mac)
eas submit --platform ios --latest
```

---

# 🎯 RESULTADO FINAL

✅ APK descargable y funcional  
✅ Sin crashes al abrir  
✅ HomeScreen visible  
✅ Login/Registro funcionando  
✅ Conexión a Supabase verificada  

---

# ❌ TROUBLESHOOTING

## Error: "supabaseUrl is undefined"
**Solución:** Verificar app.json línea 98 tiene la URL correcta

## Error: "Cannot find native module"
**Solución:** 
```bash
npm install
npm start -- --reset-cache
```

## Error: "Metro bundler failed"
**Solución:**
```bash
rm -rf node_modules .expo
npm install
npm start -- --reset-cache --clear
```

## App crashea al abrirse
**Solución:** Ver logs:
```bash
npm start
# Shake en Android/iOS → ver error rojo
```

Busca palabra clave: "Firebase", "undefined" en los logs

---

# 📱 TESTING CHECKLIST

Una vez que app abre sin crashes:

- [ ] Pantalla de login muestra (si no está logged in)
- [ ] Puedo ver HomeScreen (swipe cards)
- [ ] Botón "Like" funciona
- [ ] Stats display muestra coins
- [ ] Botón "Premium" abre subscription
- [ ] App responde a gestos (no freezes)
- [ ] No hay warnings rojos en logs

---

# 🚀 DEPLOY A PRODUCCIÓN

Una vez todo funciona:

```bash
# Build final
eas build --platform android --profile production
eas build --platform ios --profile production

# Submit
eas submit --platform android --latest
eas submit --platform ios --latest

# Esperar aprobación (~1-24 horas)
```

---

# 📞 SOPORTE

Si hay problemas:

1. Ver logs en local:
   ```bash
   npm start
   ```

2. Ver build logs en cloud:
   ```bash
   eas build:list
   # Click en tu build
   # Scroll down → "View logs"
   ```

3. Revisar credenciales en app.json (NO pushear!)

---

**Listo? Empeza en PASO 0 arriba! 🚀**
