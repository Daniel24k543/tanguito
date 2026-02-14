# Instrucciones de instalación y ejecución

## 🎯 PASO 1: Instalación (5 minutos)

### Opción A: Comando rápido (RECOMENDADO)

```powershell
# 1. Abrir PowerShell
cd "c:\Users\magis\Pictures\Tanguito"

# 2. Instalar dependencias
npm install

# 3. Listo!
```

### Opción B: Instalación manual

```powershell
# Verificar que Node.js está instalado
node --version    # Debe ser v18+
npm --version     # Debe ser v9+

# Si no tienes Node.js:
# Descargar de https://nodejs.org/

# 1. Navegar a la carpeta
cd "c:\Users\magis\Pictures\Tanguito"

# 2. Instalar dependencias
npm install

# Esperar a que termine (2-5 minutos)
```

---

## 🚀 PASO 2: Ejecutar la app

### Opción A: En tu teléfono (MEJOR)

```powershell
# 1. Inicia Expo
expo start

# 2. Verás algo como:
# ┌─────────────────────────────────────────┐
# │  Expo Go                    QR CODE      │
# │  Ready at http://localhost:19000        │
# └─────────────────────────────────────────┘

# 3. En tu teléfono:
#    - Descarga "Expo Go" (Play Store o App Store)
#    - Escanea el código QR
#    - ¡La app abre automáticamente!
```

### Opción B: Emulador Android

```powershell
# 1. Abre Android Studio
# 2. Crea un emulador AVD
# 3. Ejecuta:
expo start --android

# O si Android Studio ya está corriendo:
# Presiona "A" en la terminal de Expo
```

### Opción C: Web (desarrollo)

```powershell
expo start --web

# Se abre en http://localhost:19006
# ⚠️ Funcionalidad limitada sin teléfono
```

---

## 📲 PASO 3: Probar la app

### Cuenta de prueba:

```
Email: test@tanguito.app
Contraseña: Test123456
```

### Primera vez:

1. Login con datos de arriba
2. Verificación DNI → Usar cualquier número (ej: 12345678)
3. Sube dos fotos (cualquiera)
4. Completa perfil
5. ¡Ya puedes usar todas las funciones!

### Lo que puedes probar:

- ❤️ Matches (desliza tarjetas)
- 🎁 Sorteos (participa y gira rueda)
- 👥 Comunidades (crea o únete a grupos)
- 🪙 Tienda (compra monedas - simulado)
- 🔗 Referir (copia tu código)
- ⚙️ Ajustes (cambia configuración)

---

## 🏗️ PASO 4: Buildear APK para compartir

### Método 1: Direct APK (sin Expo)

```powershell
# 1. Limpiar y prebuilder
expo prebuild --clean

# 2. Buildear APK
npm run build

# 3. El APK estará en: android/app/build/outputs/apk/
```

### Método 2: Expo EAS (RECOMENDADO)

```powershell
# 1. Login en Expo
expo login
# Ingresa:
# - Email
# - Contraseña

# 2. Buildear para Android
eas build --platform android --profile preview

# 3. Esperar (5-10 minutos)

# 4. Ir a https://expo.dev/
# 5. Descargar el APK
# 6. Compartir o instalar en teléfono
```

---

## 🔧 Comandos útiles

```powershell
# Iniciar Expo (modo desarrollo)
expo start

# Limpiar caché
expo start --clear

# Resetear metro bundler
expo start --no-cache

# Ver logs en tiempo real
expo logs

# Instalar paquete específico
npm install [nombre-paquete]

# Actualizar todo
npm update

# Eliminar node_modules (si algo no funciona)
rmdir node_modules /s /q
npm install
```

---

## ⚙️ Configuración de variables

### Crear archivo .env (OPCIONAL)

```powershell
# 1. Copia el archivo
copy ".env.example" ".env"

# 2. Abre .env y edita los valores (si tienes claves propias)

# 3. Listo - Expo cargará automáticamente
```

---

## 🐛 Si algo sale mal

### "expo: command not found"

```powershell
npm install -g expo-cli
expo --version  # Verificar
```

### "Module not found"

```powershell
rmdir node_modules /s /q
npm install
expo prebuild --clean
```

### "Puerto en uso"

```powershell
expo start --port 19001
```

### "Android emulator no funciona"

```powershell
# Asegúrate que Android Studio esté abierto
# Y que has creado un AVD (emulador)
expo start --android
```

### "Firebase no se conecta"

```powershell
# Verificar que tienes internet
# Resetear app:
expo start --clear

# Si persiste: revisar src/config/firebase.ts
```

---

## 📊 Estructura después de instalar

```
Tanguito/
├── node_modules/            ← Dependencias (creado por npm install)
├── src/                      ← Código fuente
├── App.tsx                   ← Archivo principal
├── app.json                  ← Config Expo
├── package.json              ← Dependencias listadas
├── README.md                 ← Documentación
├── INSTALLATION_GUIDE.md     ← Esta guía
├── RESUMEN_FINAL.md
└── .env                      ← Variables (si lo creaste)
```

---

## ✅ Checklist de instalación

- [ ] Node.js v18+ instalado
- [ ] npm install ejecutado sin errores
- [ ] Expo Go descargado en teléfono
- [ ] expo start funciona
- [ ] Código QR se escanea correctamente
- [ ] App abre en tu teléfono
- [ ] Puedes hacer login
- [ ] Verificación DNI funciona
- [ ] Todas las 6 tabs están accesibles

---

## 🎉 ¡LISTO!

Si todo funcionó, ¡tu app está corriendo!

### Próximos pasos:

1. Explora todas las pantallas
2. Prueba crear un grupo
3. Participa en un sorteo
4. Invita amigos (código referido)
5. ¡Disfruta!

---

**Versión**: 1.0.0  
**Última actualización**: 13 de febrero de 2026  
**Estado**: ✅ Listo para usar

Para más info ver **README.md**
