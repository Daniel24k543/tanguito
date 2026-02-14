╔════════════════════════════════════════════════════════════════════════════╗
║ 🚀 LANZAR BUILD DESDE EXPO WEB ║
║ ║
║ Método Alternativo: Web UI (MUCHO MÁS SIMPLE) ║
║ ✅ Sin problemas de CLI, ✅ Sin conflictos de permisos ║
║ ║
╚════════════════════════════════════════════════════════════════════════════╝

# 📝 PASOS PARA HACER BUILD DESDE WEB (TÚ PUEDES HACERLO!)

## PASO 1: Hacer Push a GitHub (Expo necesita git)

```bash
cd c:\Users\magis\Pictures\Tanguito

# Crear nuevo repo vacío en GitHub
# https://github.com/new

# O si tienes uno, linkear:
git remote add origin https://github.com/TU_USER/tanguito.git
git branch -M main
git push -u origin main
```

✅ **Resultado:** Tu código está en GitHub

---

## PASO 2: Ir a Expo Console Web

1. Ve a: https://expo.dev/projects
2. Click en tu proyecto "tanguito"
3. Tab "Builds"
4. Button "Create new build"

---

## PASO 3: Configurar Build

```
Platform:         Android
Build profile:    production
Git branch:       main
Autosubmit:      OFF (queremos solo APK, no submit a stores)
```

Click: **"Create Build"**

---

## PASO 4: Esperar a que Compile

```
Status: Queued
   ↓ (1-2 min)
Status: In Progress
   ↓ (5-10 min)
Status: Finished ✅
```

---

## PASO 5: Descargar APK

Cuando dice "Finished":

1. Click en el build
2. Busca button "Download APK"
3. APK descarga automáticamente
4. Guarda en tu teléfono

---

# 📱 INSTALAR EN TELÉFONO

1. Conecta teléfono a PC (USB o Bluetooth file transfer)
2. Copia APK a Downloads del teléfono
3. En teléfono: Abre file manager → Downloads
4. Click en APK → Install
5. Si pide permiso: "Install anyway"
6. Espera a terminarse
7. **OPEN** → ¡App abierta! ✅

---

# ✅ SI FUNCIONA (SIN CRASHES)

```
Verás:
  ├─ Splash screen (1-2 seg)
  ├─ Login/Registro
  ├─ HomeScreen (cards!)
  ├─ Swipe left/right
  ├─ Like + coins
  └─ ✅ TODO FUNCIONA!
```

---

# ❌ SI CRASHEA

Probablemente sea por falta de credenciales. Pero espera...

**NO debería crashear porque:**

- ✅ Firebase: ELIMINADO
- ✅ Supabase: Configurado
- ✅ app.json: Valid
- ✅ AuthContext: Activo

Si aún así falla, envíame screenshot del error que aparece.

---

# 🎯 LINKS ÚTILES

**Web Builds:**

- Ir a builds: https://expo.dev/projects/148ebbdc-bb06-4231-9e57-4e400a1bf986/builds

**Para ver logs si fallá:**

- Click en el build fallido
- Scroll down → "Build logs"
- Buscar palabra clave en rojo

---

# 🕐 TIMELINE

```
Ahora:          App lista para build
+2 min:         Build queued
+10 min:        Build finished
+5 min:         APK descargado
+5 min:         APK instalado
+1 min:         App abierto ✅

TOTAL:          ~25 minutos
```

---

**SIGUIENTE:** Sigue los 5 pasos arriba para hacer build desde web UI

🚀 ¡Mucho más simple que CLI! 🚀
