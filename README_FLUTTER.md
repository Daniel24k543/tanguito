# Tanguito Flutter - README

## Instalación rápida

### 1. Instalar Flutter
```bash
# Windows
# Descarga desde: https://flutter.dev/docs/get-started/install/windows
# O usa Chocolatey: choco install flutter

flutter --version
```

### 2. Descargar dependencias
```bash
flutter pub get
```

### 3. Ejecutar en modo desarrollo
```bash
# En emulador o dispositivo conectado
flutter run
```

## Build Production APK
```bash
flutter build apk --release
# APK disponible en: build/app/outputs/flutter-apk/app-release.apk
```

## Build AAB (Google Play)
```bash
flutter build appbundle --release
# AAB disponible en: build/app/outputs/bundle/release/app-release.aab
```

## Estructura del Proyecto

```
lib/
├── main.dart              # Punto de entrada
├── models/                # Modelos de datos
│   ├── user.dart
│   ├── profile.dart
│   ├── message.dart
│   └── interaction.dart
├── screens/               # Pantallas
│   ├── splash_screen.dart
│   ├── login_screen.dart
│   ├── home_screen.dart
│   ├── swipe_screen.dart
│   ├── chat_screen.dart
│   └── premium_screen.dart
├── services/              # Servicios backend
│   ├── supabase_service.dart
│   ├── auth_service.dart
│   └── database_service.dart
├── providers/             # Riverpod state management
│   ├── service_provider.dart
│   ├── auth_provider.dart
│   └── database_provider.dart
└── widgets/               # Componentes reutilizables
    ├── gradient_button.dart
    ├── profile_card.dart
    └── chat_bubble.dart
```

## Características Implementadas

✅ **Auth**: Login/Signup con email + Google
✅ **Swipe Deck**: Tinder-style discovery con Likes/Passes
✅ **Chat Real-time**: Mensajes en tiempo real con Supabase Realtime
✅ **Monetización**: Pantalla de Tanguito Oro + Mercado Pago integration
✅ **Premium Status**: Streamingde estado con auto-actualización de Webhooks
✅ **State Management**: Riverpod para gestión de estado global

## Credenciales Supabase

Proyecto: vaqekzmmxftyedvpxlhw
- URL: https://vaqekzmmxftyedvpxlhw.supabase.co
- Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

## Monetización Mercado Pago

Link: https://mpago.la/2gWQ9Nw
Precio: $9.99/mes
Webhook de automatización gestiona activación premium

---

**¡Lista para producción! 🚀**
