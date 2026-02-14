# 🚀 COMANDOS EXACTOS - COPY & PASTE

Ejecuta estos comandos en orden en PowerShell (como administrador si es necesario).

---

## 1️⃣ INSTALAR SUPABASE CLI

```powershell
npm install -g @supabase/supabase-cli
```

**Verificar:**

```powershell
supabase --version
```

Deberías ver: `Supabase CLI 1.x.x` ✅

---

## 2️⃣ AUTENTICARSE

```powershell
supabase login
```

Se abrirá un navegador. Login con tu cuenta de Supabase.
Copia el token que aparece y pégalo en PowerShell.

**Verificar:**

```powershell
supabase projects list
```

Deberías ver tus proyectos ✅

---

## 3️⃣ LINKAR TU PROYECTO

**Primero, obtén tu PROJECT_REF:**

1. Ir a: https://supabase.co/dashboard
2. Selecciona tu proyecto
3. Settings → General → URL
4. Copia el ID entre `/supabase.co/` y `/rest`
   - Ej: `abcdefg123456`

```powershell
# Reemplaza: tu_project_ref_aqui
supabase link --project-ref tu_project_ref_aqui
```

**Verificar:**

```powershell
supabase status
```

Deberías ver tu proyecto linkeado ✅

---

## 4️⃣ SETEAR SECRET (Mercado Pago Token)

```powershell
supabase secrets set MP_ACCESS_TOKEN=bdb6df2754ccb3d9f83e489cb14b076368b0d676148632ac55b7c6abb0711899
```

**Verificar:**

```powershell
supabase secrets list
```

Deberías ver:

```
NAME                 VALUE
MP_ACCESS_TOKEN      bdb6df2...
```

✅

---

## 5️⃣ DEPLOY LA FUNCIÓN

```powershell
supabase functions deploy mercadopago-webhook --no-verify-jwt
```

**Éxito esperado:**

```
✅ Function deployed successfully
📍 Reference ID: xxxx
   URL: https://tu_proyecto.supabase.co/functions/v1/mercadopago-webhook
```

✅

---

## ✅ VERIFICACIÓN FINAL

```powershell
supabase functions list
```

Deberías ver:

```
- mercadopago-webhook (deployed)
```

---

## 📲 COPIAR URL DE LA FUNCIÓN

La URL que sale del deploy (#5):

```
https://tu_proyecto.supabase.co/functions/v1/mercadopago-webhook
```

**Agregar a Mercado Pago:**

1. Dashboard MP → Settings → Webhooks
2. Click en "Agregar Webhook"
3. URL: `https://tu_proyecto.supabase.co/functions/v1/mercadopago-webhook`
4. Eventos: payment.created, payment.updated
5. Click Guardar

---

## 🧪 TEST RÁPIDO (Power Shell)

```powershell
# Copiar la URL de tu función del paso 5
# Reemplaza: YOUR_FUNCTION_URL

$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    id   = "test-event-123"
    type = "payment.updated"
    data = @{ id = 999999999 }
} | ConvertTo-Json

Invoke-WebRequest -Uri "YOUR_FUNCTION_URL" -Method POST -Headers $headers -Body $body

# Deberías ver: {"ok":true,"message":"..."}
```

---

## 🔧 TROUBLESHOOTING RÁPIDO

### Error: "Command not found"

```powershell
# Instalar de nuevo
npm install -g @supabase/supabase-cli

# Cerrar y reabre PowerShell
```

### Error: "Not authenticated"

```powershell
supabase logout
supabase login
```

### Error: "Project not found"

```powershell
# Ver tus proyectos
supabase projects list

# Luego linkar con el ref correcto
supabase link --project-ref abc123xyz
```

### Error al hacer deploy

```powershell
# Verificar estructura
dir supabase/functions/mercadopago-webhook/

# Debe mostrar:
# index.ts
# deno.json

# Si no están, crearlos de nuevo (ver archivos creados)
```

---

## 📝 NOTAS

- El token `MP_ACCESS_TOKEN` está almacenado securo en Supabase
- No aparece en logs ni en scripts
- Solo accesible desde dentro de la Edge Function
- Valid apenas deployes la función

---

**Cuando todo esté verde (✅), tu webhook está LIVE** 🚀

Próximo: Configurar notificaciones del 14 de febrero.
