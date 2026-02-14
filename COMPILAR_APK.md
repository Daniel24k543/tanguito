# 🚀 Compilar APK con GitHub Actions (SIN INSTALAR FLUTTER LOCALMENTE)

## Opción Recomendada: Compilación en la Nube (5 minutos) ⚡

GitHub Actions compila GRATIS directamente en servidores de GitHub. El APK estará listo en 10-15 minutos sin instalar nada localmente.

### Pasos:

1. **Push del código a GitHub**:
   ```powershell
   git remote add origin https://github.com/TU_USUARIO/tanguito.git
   git branch -M main
   git push -u origin main
   ```

2. **Accede a GitHub Actions**:
   - Ve a tu repositorio en GitHub
   - Click en **Actions** tab
   - El workflow `Flutter Build APK` se ejecutará automáticamente
   - Espera 10-15 minutos a que termine

3. **Descarga el APK**:
   - Una vez completado, click en el workflow completado
   - Click en **Artifacts**
   - Descarga `tanguito-apk`
   - Extrae `app-release.apk`

---

## Opción B: Compilación Local (si tienes Android SDK instalado)

### Prerequisitos:
```powershell
# 1. Java
java -version

# 2. Android SDK
# Descarga desde: https://developer.android.com/studio

# 3. Flutter (ya descargado en C:\Users\magis\flutter)
```

### Compilar:
```powershell
cd C:\Users\magis\Pictures\Tanguito

# Actualizar PATH
$env:PATH += ";C:\Users\magis\flutter\bin;C:\Program Files\Java\jdk-11\bin"

# Get dependencies
flutter pub get

# Build
flutter build apk --release

# APK en: build/app/outputs/flutter-apk/app-release.apk
```

---

## Opción C: Compilación Manual Online (EAS Build - Expo)

```bash
eas build --platform android --release
```

---

## 📱 Instalar APK en tu dispositivo

### Método 1: Por USB
```powershell
# Conecta el dispositivo Android (USB Debug ON)
flutter install build/app/outputs/flutter-apk/app-release.apk
```

### Método 2: Compartir archivo
1. Descarga `app-release.apk`
2. Comparte por correo, Drive, etc.
3. Abre en el dispositivo Android
4. Confirma instalar

### Método 3: Desde PC Windows
```powershell
# Con ADB (Android Debug Bridge)
adb install -r build/app/outputs/flutter-apk/app-release.apk
```

---

## ✅ Recomendación para HOY:

**Usa GitHub Actions** (opción A):
- ✅ 0 configuración local
- ✅ Termina en 15 minutos
- ✅ APK descargable directamente
- ✅ Gratis
- ✅ Automático en cada push

---

**¿Necesitas ayuda?** Dime en qué paso estás.
