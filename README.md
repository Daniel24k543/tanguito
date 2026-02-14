# Tanguito - App de Citas con Sorteos y Comunidades

Una aplicación de citas moderna con características únicas: sorteos diarios, comunidades monetizables, sistema de referidos y verificación DNI para máxima seguridad.

## Características principales

✨ **Matches en tiempo real** - Descubre perfiles con efectos deslizables tipo Tinder  
🎁 **Sorteos diarios** - Gana premios: cine, restaurante, cenas  
👥 **Comunidades** - Únete a máximo 3 grupos o crea los tuyos  
💰 **Sistema de monedas** - Compra, gana, referir amigos  
🔐 **Verificación DNI** - Seguridad frente a fraudes  
🔗 **Programa referidos** - Gana 100 monedas por amigo  
💳 **Mercado Pago integrado** - Pagos en tiempo real

## Tecnologías

- **React Native + Expo** - Cross-platform (iOS, Android)
- **Firebase** - Autenticación, RTDB, Storage
- **Supabase** - Base de datos adicional
- **Mercado Pago** - Procesamiento de pagos
- **Zustand** - Estado global
- **React Navigation** - Navegación

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/tanguito
cd tanguito
npm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```
FIREBASE_API_KEY=AIzaSyARs87GzRmKrLGMPxSBIIkZw9b3mIYaRBo
FIREBASE_AUTH_DOMAIN=tabbup-148b1.firebaseapp.com
FIREBASE_DATABASE_URL=https://tabbup-148b1-default-rtdb.firebaseio.com
FIREBASE_PROJECT_ID=tabbup-148b1
FIREBASE_STORAGE_BUCKET=tabbup-148b1.firebasestorage.app

SUPABASE_URL=https://vaqekzmmxftyedvpxlhw.supabase.co
SUPABASE_KEY=sb_publishable_s93rB3Aa08pd3KexE2joFA_hTDuCNJo

MERCADO_PAGO_PUBLIC_KEY=pk_test_xxx
MERCADO_PAGO_ACCESS_TOKEN=dev_xxx
```

### 3. Instalar Expo CLI globalmente

```bash
npm install -g expo-cli
```

### 4. Ejecutar el proyecto

```bash
# En desarrollo
expo start

# Para Android
expo start --android

# Para iOS
expo start --ios

# Para web
expo start --web
```

### 5. Buildear y distribuir con Expo

```bash
# Crear cuenta en Expo
expo login

# Buildear para Android
eas build --platform android --profile preview

# Buildear para iOS
eas build --platform ios --profile preview

# Publicar
expo publish
```

## Estructura del proyecto

```
tanguito/
├── src/
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── DNIVerificationScreen.tsx
│   │   ├── EditProfileScreen.tsx
│   │   ├── MatchesScreen.tsx
│   │   ├── SorteosScreen.tsx
│   │   ├── ComunidadesScreen.tsx
│   │   ├── MonedasScreen.tsx
│   │   ├── ReferidosScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── services/
│   │   ├── authService.ts
│   │   ├── userService.ts
│   │   ├── matchService.ts
│   │   ├── sorteoService.ts
│   │   ├── grupoService.ts
│   │   ├── transactionService.ts
│   │   └── securityService.ts
│   ├── store/
│   │   ├── authStore.ts
│   │   ├── matchStore.ts
│   │   └── appStore.ts
│   ├── config/
│   │   ├── firebase.ts
│   │   └── supabase.ts
│   └── types/
│       └── index.ts
├── App.tsx
├── app.json
├── package.json
└── tsconfig.json
```

## Flujo de la aplicación

1. **Autenticación** → Login/Registro
2. **Verificación DNI** → Seguridad obligatoria
3. **Perfil** → Completar información + fotos
4. **Pantalla principal** → Tab navigator con 6 secciones

### Pantallas principales

| Pantalla       | Función                           |
| -------------- | --------------------------------- |
| ❤️ Descubre    | Matches con efectos deslizables   |
| 🎁 Sorteos     | Participar en sorteos con premios |
| 👥 Comunidades | Unirse/crear grupos (máx. 3)      |
| 🪙 Tienda      | Comprar monedas o suscripciones   |
| 🔗 Referir     | Programa de referidos con códigos |
| ⚙️ Ajustes     | Perfil, seguridad, cuenta         |

## Seguridad

### Sistema de bloqueos

- **Sin DNI verificado**: No acceso a sorteos, referidos, monetización
- **Verificado**: Acceso completo a todas las funciones
- **Premium**: Funciones VIP desbloqueadas

### Validaciones de fraude

- Verificación de identidad obligatoria
- Rate limiting en transacciones
- Límites por transacción: $0.01 - $1,000
- Detección de duplicados

## API Firebase

### Rutas principales

```
users/{userId}
  - fullName, email, age, gender
  - dniVerified, dniNumber
  - coins, isPremium
  - referralCode, referralCount

matches/{matchId}
  - userId1, userId2
  - status, createdAt
  - messages[]

sorteos/{sorteoId}
  - title, description
  - prizes[], participants[]
  - winners[], active

grupos/{grupoId}
  - name, description
  - creator, members[]
  - isMonetized, monthlyPrice

transactions/{transactionId}
  - userId, type, amount
  - status, description, createdAt
```

## API Supabase

### Tablas

- `users` - Perfil completo
- `transactions` - Historial de pagos
- `subscriptions` - Suscripciones activas
- `referrals` - Registro de referidos

## Mercado Pago Integration

El sistema está preparado para:

- Compra de monedas (50, 150, 350, 800, 2000)
- Suscripciones mensuales (Basic, Plus, Premium)
- Comisión: 5-10% según plan
- Webhook para confirmación de pagos

## Testing

```bash
# Ejecutar tests
npm test

# Ejecutar linter
npm run lint

# Build final
npm run build
```

## Usuarios de prueba

```
Email: test@tanguito.app
Password: Test123456

Email: demo@tanguito.app
Password: Demo123456
```

## Crear APK para distribución

```bash
# Android APK
eas build --platform android --profile preview

# Descargar desde Expo Dashboard
# https://expo.dev/
```

## Troubleshooting

### "Module not found"

```bash
npm install
expo prebuild --clean
```

### "Firebase auth not initializing"

- Verificar config/firebase.ts
- Comprobar permisos en Firebase Console

### "Navegación no funciona"

- Verificar AppNavigator.tsx
- Comprobar store/authStore.ts

## Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Proyecto privado - Todos los derechos reservados © 2026 Tanguito

## Contacto

Para dudas o sugerencias:

- Email: info@tanguito.app
- Discord: [Canal Tanguito]
- Twitter: @TanguitoApp

---

**Versión**: 1.0.0  
**Estado**: En desarrollo  
**Última actualización**: 13 de febrero de 2026
