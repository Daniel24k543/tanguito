# ✅ VERIFICADOR DE INSTALACIÓN - TANGUITO

## Copia y pega ESTO en PowerShell para verificar que todo esté correcto

```powershell
# 🔍 VERIFICADOR DE ARCHIVO COMPLETACIÓN PARA TANGUITO

# Ir a carpeta
cd "c:\Users\magis\Pictures\Tanguito"

# Verificar archivos críticos
Write-Host "🔍 Verificando archivos..." -ForegroundColor Cyan

$requiredFiles = @(
    "App.tsx",
    "app.json",
    "package.json",
    "tsconfig.json",
    "src/config/firebase.ts",
    "src/config/supabase.ts",
    "src/types/index.ts",
    "src/store/authStore.ts",
    "src/store/matchStore.ts",
    "src/store/appStore.ts",
    "src/services/authService.ts",
    "src/services/userService.ts",
    "src/services/matchService.ts",
    "src/services/sorteoService.ts",
    "src/services/grupoService.ts",
    "src/services/transactionService.ts",
    "src/services/securityService.ts",
    "src/screens/LoginScreen.tsx",
    "src/screens/RegisterScreen.tsx",
    "src/screens/DNIVerificationScreen.tsx",
    "src/screens/EditProfileScreen.tsx",
    "src/screens/MatchesScreen.tsx",
    "src/screens/SorteosScreen.tsx",
    "src/screens/ComunidadesScreen.tsx",
    "src/screens/MonedasScreen.tsx",
    "src/screens/ReferidosScreen.tsx",
    "src/screens/SettingsScreen.tsx",
    "src/navigation/AppNavigator.tsx",
    "README.md",
    "QUICK_START.md",
    "START_HERE.md"
)

$missing = @()
$found = 0

foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "✅ $file" -ForegroundColor Green
        $found++
    } else {
        Write-Host "❌ $file - FALTA" -ForegroundColor Red
        $missing += $file
    }
}

Write-Host ""
Write-Host "📊 RESUMEN:" -ForegroundColor Cyan
Write-Host "Archivos encontrados: $found / $($requiredFiles.Count)" -ForegroundColor Green

if ($missing.Count -gt 0) {
    Write-Host ""
    Write-Host "⚠️ ARCHIVOS FALTANTES:" -ForegroundColor Yellow
    foreach ($file in $missing) {
        Write-Host "  - $file" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "✨ ¡TODO LISTO! Todos los archivos están presentes" -ForegroundColor Green
}

# Verificar node_modules
Write-Host ""
Write-Host "🔍 Verificando dependencias..." -ForegroundColor Cyan

if ((Test-Path "node_modules") -and (Get-ChildItem "node_modules" | Measure-Object).Count -gt 0) {
    Write-Host "✅ node_modules encontrado" -ForegroundColor Green
    $moduleCount = (Get-ChildItem "node_modules" | Measure-Object).Count
    Write-Host "   ~$moduleCount módulos instalados" -ForegroundColor Green
} else {
    Write-Host "❌ node_modules no instalado" -ForegroundColor Yellow
    Write-Host "   Ejecuta: npm install" -ForegroundColor Yellow
}

# Verificar package.json integrity
Write-Host ""
Write-Host "🔍 Verificando package.json..." -ForegroundColor Cyan

if (Test-Path "package.json") {
    $packageJson = Get-Content "package.json" | ConvertFrom-Json

    Write-Host "Nombre: $($packageJson.name)" -ForegroundColor Green
    Write-Host "Versión: $($packageJson.version)" -ForegroundColor Green

    $criticalDeps = @("react-native", "firebase", "zustand", "@react-navigation/native")

    foreach ($dep in $criticalDeps) {
        if ($packageJson.dependencies.PSObject.Properties.Name -contains $dep) {
            Write-Host "✅ $dep" -ForegroundColor Green
        } else {
            Write-Host "❌ $dep - FALTA" -ForegroundColor Red
        }
    }
}

# Mostrar comandos útiles
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "📌 PRÓXIMOS PASOS:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

Write-Host ""
Write-Host "1️⃣ Si falta node_modules:" -ForegroundColor Yellow
Write-Host "   npm install" -ForegroundColor White

Write-Host ""
Write-Host "2️⃣ Iniciar app:" -ForegroundColor Yellow
Write-Host "   expo start" -ForegroundColor White

Write-Host ""
Write-Host "3️⃣ En tu teléfono:" -ForegroundColor Yellow
Write-Host "   • Abre Expo Go" -ForegroundColor White
Write-Host "   • Escanea el código QR" -ForegroundColor White

Write-Host ""
Write-Host "4️⃣ Crear APK:" -ForegroundColor Yellow
Write-Host "   eas build --platform android --profile preview" -ForegroundColor White

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

Write-Host ""
Write-Host "📚 Documentación:" -ForegroundColor Cyan
Write-Host "   • START_HERE.md        ← Lee esto primero!" -ForegroundColor Green
Write-Host "   • QUICK_START.md       ← Setup rápido" -ForegroundColor Green
Write-Host "   • TROUBLESHOOTING.md   ← Problemas comunes" -ForegroundColor Green
Write-Host "   • NAVIGATION_MAP.md    ← Mapa de pantallas" -ForegroundColor Green

Write-Host ""
Write-Host "✨ ¡LISTO PARA DESARROLLAR!" -ForegroundColor Green
```

---

## 🧪 TEST DE FUNCIONALIDAD BÁSICA

Después de `npm install` y antes de `expo start`, ejecuta esto para verificar imports:

```bash
# Verificar que TypeScript compila sin errores:
npx tsc --noEmit

# Si hay errores, mostrará línea y tipo de error
# Solucionar cualquier import faltante
```

---

## 🚀 FLUJO COMPLETO DE VERIFICACIÓN

### Paso 1: Verificar archivos (arriba)

```powershell
# Ejecuta el script de verificación de PowerShell
```

### Paso 2: Instalar dependencias

```bash
cd "c:\Users\magis\Pictures\Tanguito"
npm install

# Debería tomar 2-3 minutos
# Verifica que NO haya errores en rojo
```

### Paso 3: Compilar TypeScript

```bash
npx tsc --noEmit

# Si todo está bien: SIN OUTPUT = ÉXITO ✅
# Si hay error: Mostrará el archivo y línea
```

### Paso 4: Iniciar app

```bash
expo start

# Verifica que salga:
# ✅ Expo DevTools running at http://localhost:19002
# ✅ Tunnel ready

# Si funciona, presiona:
# - 'w' para web
# - 'a' para Android emulator
# - 'i' para iOS simulator (macOS)
# - Escanea QR con tu teléfono (Expo Go)
```

### Paso 5: Probar en pantalla

1. **Login**
   - Email: `test@tanguito.app`
   - Password: `Test123456`
   - Debe permitir entrar

2. **DNI Verification**
   - Ingresa cualquier número (8-10 dígitos)
   - Sube fotos (si tienes)
   - O selecciona "Omitir por ahora"

3. **Edit Profile**
   - Completa datos
   - Elige foto (si tienes)
   - Dale a Guardar
   - Debe navegar al main app

4. **Main App**
   - Verifica que vea los 6 tabs: ❤️ 🎁 👥 🪙 🔗 ⚙️
   - Intenta hacer click en cada uno
   - No debe crashear

5. **Test Features**
   - En Matches: ¿Ves perfiles? (Probablemente no, poca data)
   - En Sorteos: ¿Ves botón?
   - En Tienda: ¿Ves monedas?
   - En Referidos: ¿Ves código?
   - En Ajustes: ¿Ves email?

---

## 🐛 SI NO FUNCIONA

### Error: "Module not found"

```bash
# Reinstala críticamente:
npm cache clean --force
del node_modules
del package-lock.json
npm install

# Rehaz el start:
expo start --clear
```

### Error: "Can't find firebase..."

```bash
# Reinstala Firebase específicamente:
npm install --save firebase@9.23.0

# Verifica firebase.ts tiene correctamente:
import { initializeApp } from 'firebase/app';
```

### Error: "Red screen of death"

```bash
# Revisa que app.json tenga keys válidas:
cat app.json | grep firebase

# Si está vacío, revisa como está en el archivo
```

### La app abre pero crashea al tocar botón

```bash
# En terminal donde corre expo, verás el error exacto
# Búscalo arriba en TROUBLESHOOTING.md
```

---

## 📋 LISTA DE VERIFICACIÓN FINAL

```markdown
## Antes de compartir la app:

✅ Archivos: npm run files-check (arriba)
✅ TypeScript: npx tsc --noEmit (sin errores)
✅ Instancias: npm ls firebase (mostrará versión)
✅ Expo: expo --version (v48+)
✅ Node: node --version (v18+)
✅ Login: Funciona con test@...
✅ Navegación: Puedo navegar 6 tabs
✅ Sin crashes: Presiono todo, nada se cae
✅ Documentación: Leí START_HERE.md
✅ Builds: Entiendo cómo hacer APK
✅ Debug: Sé leer los logs en terminal
```

---

## 🎯 ÍNDICE DE DOCUMENTOS

1. **START_HERE.md** ← 🌟 PRIMERO
   - Qué se creó
   - Cómo ejecutar
   - Usuarios de prueba

2. **QUICK_START.md** ← 🚀 SEGUNDO
   - Installation paso a paso
   - Build APK
   - Troubleshooting rápido

3. **NAVIGATION_MAP.md** ← 🗺️ SI PIERDES rumbo
   - Flujos de pantallas
   - Qué hace cada pantalla
   - Permisos por DNI

4. **TROUBLESHOOTING.md** ← 🔧 SI HAY errores
   - 10 problemas comunes
   - 10 optimizaciones
   - Pre-producción checklist

5. **FILES_INVENTORY.md** ← 📋 SI NECESITAS estar seguro
   - Árbol completo
   - Líneas de código
   - Estatísticas

6. **README.md** ← 📚 Documentación técnica
   - API completa
   - Schema database
   - Deployment

7. **ESTE ARCHIVO** ← ✅ Verificación final

---

## ⚡ COMANDOS RÁPIDOS

```bash
# DEV:
expo start

# BUILD APK:
eas build --platform android --profile preview

# LIMPIAR CACHÉ:
expo start --clear

# VERIFICAR TIPOS:
npx tsc --noEmit

# LISTAR MÓDULOS:
npm ls

# TEST EN WEB:
expo start --web

# DEBUG EN ANDROID EMULATOR:
expo start --android
```

---

## 🆘 SOPORTE RÁPIDO

| Problema         | Solución                           |
| ---------------- | ---------------------------------- |
| App no abre      | `expo start --clear`               |
| No conecta       | Misma WiFi + `expo start --tunnel` |
| Module not found | `npm install`                      |
| Firebase error   | Verifica keys en app.json          |
| Tipo error       | `npx tsc --noEmit`                 |
| Crashea random   | Ver logs en terminal               |
| Muy lento        | Reduce tamaño imágenes             |
| APK no instala   | Borra app anterior primero         |

---

**VERIFICACIÓN COMPLETADA ✅**

Ahora simplemente:

1. Abre PowerShell
2. Copia el script de verificación arriba
3. Ejecuta en: `c:\Users\magis\Pictures\Tanguito`
4. Verifica que diga: ✨ ¡TODO LISTO!
5. Ejecuta: `npm install`
6. Ejecuta: `expo start`
7. Escanea QR en tu teléfono

¡LISTO! 🚀
