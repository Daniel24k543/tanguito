#!/bin/bash
# Instalación rápida de Tanguito Flutter

echo ""
echo "==================================="
echo "Tanguito Flutter - Setup"
echo "==================================="
echo ""

echo "[1/4] Verificando Flutter..."
if ! command -v flutter &> /dev/null; then
    echo "❌ Flutter no está instalado"
    echo "Descargalo desde: https://flutter.dev/docs/get-started/install/linux"
    exit 1
fi
flutter --version

echo ""
echo "[2/4] Instalando dependencias (pub get)..."
flutter pub get
if [ $? -ne 0 ]; then
    echo "❌ Error en flutter pub get"
    exit 1
fi

echo ""
echo "[3/4] Clean build..."
flutter clean

echo ""
echo "[4/4] Build APK Release..."
flutter build apk --release
if [ $? -ne 0 ]; then
    echo "❌ Error en flutter build"
    exit 1
fi

echo ""
echo "==================================="
echo "✅ APK compilado exitosamente!"
echo ""
echo "Ubicacion: build/app/outputs/flutter-apk/app-release.apk"
echo ""
echo "Para instalar en dispositivo:"
echo "  flutter install"
echo ""
echo "==================================="
echo ""
