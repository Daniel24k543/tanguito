# 🔧 TROUBLESHOOTING Y OPTIMIZACIÓN - TANGUITO

## ❌ PROBLEMAS COMUNES Y SOLUCIONES

### 1. "npm install no termina"

**Síntomas:**

```
npm WARN... stuck
Downloading packages...
```

**Soluciones:**

```bash
# Opción A: Limpiar caché
npm cache clean --force
npm install

# Opción B: Usar npm más reciente
npm install -g npm@latest
npm install

# Opción C: Instalación específica
npm install --legacy-peer-deps

# Opción D: Nuclear reset
del node_modules
del package-lock.json
npm install
```

---

### 2. "expo start no funciona"

**Síntomas:**

```
EADDRINUSE :::19000
Error: Metro bundler already running
```

**Soluciones:**

```bash
# Matar proceso existente
npx lsof -i :19000
kill -9 <PID>

# O reiniciar directamente:
expo start --clear

# Cambiar puerto
expo start -p 19001

# Reset total
expo prebuild --clean
expo start --clear
```

---

### 3. "No puedo conectarme desde el teléfono"

**Síntomas:**

```
Could not connect to development server
Network request failed
```

**Causas:**

- PC y teléfono en redes diferentes
- Firewall bloqueando
- Datos móviles en lugar de WiFi

**Soluciones:**

```bash
# 1. Verificar que estén en la misma red WiFi
ipconfig  # En Windows, busca "IPv4 Address"

# 2. En terminal, asegúrate que Expo usa tu IP:
expo start --tunnel  # Usa URL de Expo (más lento pero funciona sin WiFi)

# 3. O conecta con IP local (más rápido):
expo start
# Escanea QR, si no funciona usa: exp://192.168.1.100:19000

# 4. Si nada funciona, usa Expo Go Cloud:
expo start --web  # Prueba en navegador primero

# 5. Reinicia router WiFi:
- Desconecta 30 seg
- Reconecta
- Vuelve a conectar PC y teléfono
```

---

### 4. "App crashea al iniciar"

**Síntomas:**

```
Error: undefined is not an object (evaluating 'firebase.database')
Red screen of death
```

**Soluciones:**

```javascript
// Verificar que firebase.ts esté correcto:
// src/config/firebase.ts

import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "TU_API_KEY", // ← Debe tener valor
  authDomain: "TU_DOMAIN",
  databaseURL: "TU_URL",
  projectId: "TU_PROJECT",
  storageBucket: "TU_BUCKET",
  messagingSenderId: "TU_SENDER",
  appId: "TU_APP_ID",
};

export const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const auth = getAuth(app);
```

**Si sigue fallando:**

```bash
# 1. Limpia cache de Expo
expo start --clear

# 2. Borra archivos temporales
del .expo

# 3. Reinstala críticamente
npm install firebase zustand

# 4. Reinicia app Go
# - Cierra Expo Go completamente
# - Elimina app de memoria
# - Reabre Expo Go
# - Escanea código QR nuevo
```

---

### 5. "¿Cómo veo los logs de errores?"

```bash
# Terminal mostrará logs en vivo:
expo start

# Si needed, abre console en la app:
# En pantalla Expo, presiona 'j' para abrir dev menu

# En emulador:
adb logcat

# Revisa Android Studio:
# View → Tool Windows → Logcat
```

---

### 6. "Las imágenes del DNI no se guardan"

**Causa:** Permisos de cámara/galería

**Soluciones:**

```bash
# En Android: Con emulador abierto
adb shell pm grant com.company.tanguito android.permission.CAMERA
adb shell pm grant com.company.tanguito android.permission.READ_EXTERNAL_STORAGE
adb shell pm grant com.company.tanguito android.permission.WRITE_EXTERNAL_STORAGE

# En teléfono real:
# Ajustes → Aplicaciones → Tanguito → Permisos
# Activar: Cámara, Galería, Archivos

# Verificar app.json config:
{
  "plugins": [
    "expo-image-picker",
    "expo-document-picker"
  ],
  "permissions": [
    "CAMERA",
    "READ_EXTERNAL_STORAGE"
  ]
}
```

---

### 7. "Mercado Pago no funciona"

**Causa:** Test keys vs. Production keys

```javascript
// src/config/app.json - Verificar:
{
  "extra": {
    "mercadoPagoKey": "TEST_0b1234567890"  // ← Debe empezar con TEST_
  }
}

// En transactionService.ts:
const MP_TOKEN = Constants.expoConfig?.extra?.mercadoPagoKey;

if (!MP_TOKEN || !MP_TOKEN.startsWith('TEST_')) {
  console.error('❌ Mercado Pago key inválida');
}
```

**Para producción:**

```javascript
// Necesitas:
// 1. Cuenta vigente en Mercado Pago
// 2. Production key (NO empieza con TEST_)
// 3. Webhook configurado
// 4. Certificado SSL
```

---

### 8. "Firebase authentication no funciona"

**Síntomas:**

```
Error: Missing or invalid API Key
[auth/invalid-api-key]
```

**Solucionar:**

```bash
# 1. Ir a Firebase Console
# https://console.firebase.google.com/

# 2. Seleccionar proyecto
# 3. Izquierda: Autenticación
# 4. Seleccionar "Método de acceso": Email/Contraseña
# 5. Activar ✓

# 6. Copiar configuración correcta en firebase.ts:
# Proyecto settings → Configuración de la app → Web

# 7. Reiniciar app
npm install firebase
expo start --clear
```

---

### 9. "Las monedas no se actualizan en tiempo real"

**Causa:** Listeners de Firebase no activos

```javascript
// Verificar en authStore.ts:
import { ref, onValue } from "firebase/database";

const unsubscribe = onValue(ref(database, `users/${uid}/coins`), (snapshot) => {
  const coins = snapshot.val() || 0;
  setCoins(coins); // ← Esto debe ejecutarse
});

// Limpiar listener sin olvidar:
return unsubscribe; // En useEffect cleanup
```

---

### 10. "APK no instala / Error de firma"

**Soluciones:**

```bash
# Opción 1: Crear APK sin firma (DEBUG)
eas build --platform android --profile preview

# Descargar desde https://expo.dev/
# Instalar en teléfono

# Opción 2: Hacer build completo (RELEASE)
eas build --platform android --profile production
# Necesita cuenta EAS autenticada

# Opción 3: Build local (sin EAS)
expo prebuild --clean --platform android
# Necesita Android Studio + NDK
cd android && gradlew assembleDebug
# APK en: android/app/build/outputs/apk/
```

---

## 🚀 OPTIMIZACIONES

### 1. Renderizado más rápido

```javascript
// En MatchesScreen.tsx - Memoizar componentes
const Card = React.memo(({ profile }) => <View>{/* Card UI */}</View>);

// Lazy load imágenes
import FastImage from "react-native-fast-image";

<FastImage
  source={{ uri: profile.image }}
  style={{ width: 300, height: 400 }}
  cache="cacheOnly"
/>;
```

---

### 2. Reducir tamaño de bundle

```bash
# Ver qué consume espacio:
expo build:web --profile production

# Identificar módulos grandes:
npm ls react-native-svg
npm ls firebase

# Reemplazar si es posible con versiones lite:
npm install firebase@^9.23.0

# Eliminar código no usado:
npm install --save-dev tailwind-dedupe
```

---

### 3. Caché de datos

```javascript
// En matchService.ts:
const matchCache = new Map();
const CACHE_TTL = 60000; // 1 minuto

export async function getUserMatches(userId) {
  const now = Date.now();
  const cached = matchCache.get(userId);

  if (cached && now - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  const matches = await fetchMatches(userId);
  matchCache.set(userId, { data: matches, timestamp: now });
  return matches;
}
```

---

### 4. Lazy loading de pantallas

```javascript
// En AppNavigator.tsx:
import { lazy, Suspense } from "react";

const MatchesScreen = lazy(() => import("../screens/MatchesScreen"));
const SorteosScreen = lazy(() => import("../screens/SorteosScreen"));

// En renderización:
<Suspense fallback={<LoadingScreen />}>
  <MatchesScreen />
</Suspense>;
```

---

### 5. Animations optimizadas

```javascript
// En MatchesScreen.tsx - useNativeDriver para performance
<Animated.View
  style={{
    transform: [{ translateX: pan.x }, { rotate: spin }],
    // ← useNativeDriver: true (en Animated.createAnimatedComponent)
  }}
></Animated.View>

// useNativeDriver hace animaciones en thread nativo (más rápido)
```

---

### 6. Conexión Firebase optimizada

```javascript
// En firebase.ts:
import { enableLogging } from "firebase/database";

// Desactivar logs en producción:
if (!__DEV__) {
  enableLogging(false);
}

// Limitar listeners activos:
// En cada pantalla, desuscribir al salir:
useEffect(() => {
  const unsubscribe = onValue(ref(database, "path"), callback);

  return () => unsubscribe(); // Cleanup crítica
}, []);
```

---

### 7. Imágenes optimizadas

```javascript
// No cargar imágenes fullsize:
import * as ImageManipulator from "expo-image-manipulator";

async function optimizeImage(uri) {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 400, height: 600 } }],
    { compress: 0.8, format: "jpeg" },
  );

  return result.uri; // ← 80KB en lugar de 2MB
}
```

---

### 8. Estado predecible con Zustand

```javascript
// Evitar re-renders innecesarios:
export const useAuthStore = create((set) => ({
  user: null,

  // ✅ BIEN - Selector específico
  setUser: (user) => set({ user }),
}));

// En componente:
const user = useAuthStore((state) => state.user); // Solo re-render si user cambia

// ❌ MAL - Subscripción total
const { user, coins, premium } = useAuthStore(); // Re-render por cualquier cambio
```

---

### 9. Debugging con React DevTools

```bash
# Instalar extensión:
npm install --save-dev react-devtools

# Ejecutar:
react-devtools

# Mientras expo está corriendo:
# Abre "React" tab en Chrome DevTools
# Verás árbol de componentes
```

---

### 10. Performance monitoring

```javascript
// En App.tsx:
import { useEffect } from "react";
import { PerformanceView } from "react-native-performance";

export default function App() {
  useEffect(() => {
    if (__DEV__) {
      // Ver FPS y memory en dev
      console.log("Performance Monitoring Enabled");
    }
  }, []);

  return <AppNavigator />;
}

// En production, usa Firebase Performance:
import { initializePerformance } from "firebase/performance";
initializePerformance(app);
```

---

## 📊 MÉTRICAS A VIGILAR

| Métrica          | Meta    | Cómo medir                |
| ---------------- | ------- | ------------------------- |
| Tamaño APK       | < 50MB  | eas build logs            |
| Bundle JS        | < 500KB | expo build:web            |
| FPS              | 60      | React DevTools            |
| Memory           | < 100MB | adb shell dumpsys meminfo |
| Load time        | < 3 seg | Network tab Chrome        |
| Firebase latency | < 500ms | Console.time()            |

---

## 🎯 CHECKLIST PRE-PRODUCCIÓN

```markdown
## Antes de publicar:

[ ] Todos los keys de Firebase en variables de entorno
[ ] Mercado Pago en production mode (no TEST\_)
[ ] Firebase Security Rules restrictivas (no abierto)
[ ] Certificado SSL/HTTPS
[ ] Política de privacidad en privacy.md
[ ] Términos de servicio en terms.md
[ ] Email de soporte en README
[ ] Versión en package.json actualizada
[ ] Icons y splash screen personalizados
[ ] Android keystore configurado
[ ] iOS provisioning profile (si needed)
[ ] Comprobación de permisos en app.json
[ ] Test en dispositivo físico (no emulador)
[ ] Logs limpios (console.log removidos)
[ ] Performance profiling completado
[ ] Rate limiting activado
[ ] Backup de datos validado
[ ] Webhooks Mercado Pago activos
[ ] Notificaciones push configuradas (si usado)
```

---

## 📞 CONTACTO/AYUDA

Si sigue fallando:

1. **Logs completos:**

   ```bash
   expo start > debug.log 2>&1
   # Adjunta debug.log en un issue
   ```

2. **Firebase Console:**
   - Revisa que RTDB esté activa
   - Verifica Authentication métodos
   - Chequea quotas de Firebase

3. **Expo Support:**
   - https://expo.dev/help
   - Discord: https://chat.expo.dev

4. **Community:**
   - Stack Overflow tag [react-native]
   - GitHub Discussions en expo/expo

---

**¡Cualquier problema, primero intenta los 10 troubleshooting arriba!** 🔧
