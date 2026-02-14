# Guía de ejecución - Tanguito

## ✅ Requisitos previos

- **Node.js** v18+ ([descargar](https://nodejs.org/))
- **npm** o **yarn**
- **Expo CLI** (`npm install -g expo-cli`)
- **Android Studio** (para emulador Android) - OPCIONAL
- **Xcode** (para iOS) - Solo en macOS

## 📱 Opción 1: Ejecutar en tu teléfono (RECOMENDADO)

### Paso 1: Instalar dependencias

```bash
cd c:\Users\magis\Pictures\Tanguito
npm install
```

### Paso 2: Iniciar Expo

```bash
expo start
```

Verás un código QR en la terminal.

### Paso 3: Abrir en tu teléfono

**En Android:**

- Descarga la app **"Expo Go"** desde Google Play
- Abre la app y escanea el código QR

**En iOS:**

- Abre Cámara → Escanea el código QR
- Toca el link "Open with Expo Go"

## 🖥️ Opción 2: Emulador Android local

### Paso 1: Instalar Android Studio

1. Descarga [Android Studio](https://developer.android.com/studio)
2. Instala la SDK de Android
3. Crea un emulador AVD

### Paso 2: Inicia el emulador

```bash
# Abre Android Studio y copia la ruta del emulador
# Luego ejecuta desde terminal:

expo start --android
```

## 🔨 Opción 3: Buildear APK para distribución

### Paso 1: Login en Expo

```bash
expo login
# Ingresa tu email y contraseña de Expo
```

### Paso 2: Buildear

```bash
eas build --platform android --profile preview
```

O directamente sin EAS:

```bash
expo prebuild --clean
npm run build
```

### Paso 3: Descargar APK

- Ve a tu dashboard de [Expo](https://expo.dev/)
- Busca el build completado
- Descarga el APK
- Comparte o instala en tu teléfono

## 📋 Pasos después de la instalación

### 1️⃣ Crear cuenta de prueba

```
Email: test@tanguito.app
Contraseña: Test123456
```

### 2️⃣ Verificación de DNI (prueba)

- Número: 12345678
- Sube cualquier imagen

### 3️⃣ Completar perfil

- Nombre completo
- Edad
- Bio
- Fotos (mínimo 1)

### 4️⃣ Explorar funciones

- **Descubre**: Ve los matches
- **Sorteos**: Participa en sorteos diarios
- **Comunidades**: Crea o únete a grupos
- **Tienda**: Compra monedas (simualado)
- **Referir**: Comparte tu código
- **Ajustes**: Gestiona tu cuenta

## 🚀 Comandos útiles

```bash
# Iniciar desarrollo
expo start

# Abrir en Android
expo start --android

# Abrir en iOS (solo macOS)
expo start --ios

# Abrir en web
expo start --web

# Limpiar caché
expo start --clear

# Cerrar proceso
CTRL + C

# Ver logs en tiempo real
expo logs

# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

## 🔐 Configuración de Firebase/Supabase

Las claves ya están configuradas en el proyecto:

**Firebase** → `src/config/firebase.ts`
**Supabase** → `src/config/supabase.ts`

No necesitas cambiar nada, todo está listo.

## 💳 Integración Mercado Pago (MANUAL)

Para integración REAL con Mercado Pago:

1. Crea cuenta en [Mercado Pago](https://www.mercadopago.com.ar/)
2. Consigue PUBLIC_KEY y ACCESS_TOKEN
3. Agrega en `.env`:

```
MERCADO_PAGO_PUBLIC_KEY=pk_test_xxx
MERCADO_PAGO_ACCESS_TOKEN=dev_xxx
```

4. Implementa el webhook en `src/services/transactionService.ts`

## 📊 Testing

### Verificar la app en Android Studio (emulador)

```bash
expo start --android
```

Selecciona el emulador y presiona A.

### Verificar en físico

1. Conecta teléfono por USB
2. Ejecuta: `expo start`
3. Escanea código QR con Expo Go

## 🐛 Solucionar problemas

### "Command not found: expo"

```bash
npm install -g expo-cli
```

### "Port already in use"

```bash
# Cambiar puerto
expo start --port 19001
```

### "Module not found"

```bash
rm -rf node_modules
npm install
expo prebuild --clean
```

### "Android emulator not found"

```bash
# Verifica que Android Studio esté abierto y emulador creado
expo start --android
```

### "Firebase not initializing"

- Verifica credenciales en `src/config/firebase.ts`
- Comprueba acceso a internet
- Resetea el emulador

## 📦 Generar APK final para Play Store

```bash
# Buildear versión producción
eas build --platform android --profile production

# Espera a que termine
# Descarga desde Expo Dashboard
```

## 📞 Soporte

Si tienes problemas:

1. Revisa el archivo `README.md`
2. Mira los logs con `expo logs`
3. Borra `node_modules` y reinstala
4. Contacta: info@tanguito.app

## ✨ Próximos pasos (después de testing)

1. Refinar UI/UX basado en feedback
2. Agregar más efectos visuales
3. Integrar notificaciones push
4. Optimizar rendimiento
5. Publicar en Play Store y App Store

---

**¡Listo! Tu app está funcionando** 🎉
