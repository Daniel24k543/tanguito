@echo off
REM Instalación rápida de Tanguito Flutter

echo.
echo ===================================
echo Tanguito Flutter - Setup
echo ===================================
echo.

echo [1/4] Verificando Flutter...
flutter --version
if errorlevel 1 (
    echo ❌ Flutter no está instalado
    echo Descargalo desde: https://flutter.dev/docs/get-started/install/windows
    echo Luego ejecuta este script nuevamente
    exit /b 1
)

echo.
echo [2/4] Instalando dependencias (pub get)...
call flutter pub get
if errorlevel 1 (
    echo ❌ Error en flutter pub get
    exit /b 1
)

echo.
echo [3/4] Clean build...
call flutter clean

echo.
echo [4/4] Build APK Release...
call flutter build apk --release
if errorlevel 1 (
    echo ❌ Error en flutter build
    exit /b 1
)

echo.
echo ===================================
echo ✅ APK compilado exitosamente!
echo.
echo Ubicacion: build\app\outputs\flutter-apk\app-release.apk
echo.
echo Para instalar en dispositivo:
echo   flutter install
echo.
echo ===================================
echo.
pause
