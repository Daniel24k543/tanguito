## 🚀 SUPABASE EDGE FUNCTIONS - SETUP CORRECTO

**Fecha:** 14 de febrero de 2026  
**Estado:** ✅ Función mercadopago-webhook creada

---

## ❌ ERRORES PREVIOS

```
❌ npx @supabase/cli functions deploy mercadopago-webhook --no-verify-jwt
   Error exit code 1

❌ npm install -g supabase
   Error exit code 1
```

**Causa:**

- Supabase CLI no esta instalado correctamente
- No hay autenticación configurada

---

## ✅ PASOS CORRECTOS (En orden)

### Paso 1: Instalar Supabase CLI (Global)

```bash
# En PowerShell (como administrador)
npm install -g @supabase/supabase-cli

# Verificar instalación
supabase --version
```

### Paso 2: Autenticarse con Supabase

```bash
supabase login
```

Te abrirá un navegador para autenticarte en Supabase  
Copia el access token y pégalo en terminal

### Paso 3: Conectar tu proyecto

```bash
# En la raíz de tu proyecto (C:\Users\magis\Pictures\Tanguito)
supabase link --project-ref tu_project_ref

# tu_project_ref lo encuentras en:
# https://supabase.co/dashboard → tu_proyecto → Configuración → URL
# Ej: abcdefg123456
```

### Paso 4: Setear el secret (MP_ACCESS_TOKEN)

```bash
supabase secrets set MP_ACCESS_TOKEN=bdb6df2754ccb3d9f83e489cb14b076368b0d676148632ac55b7c6abb0711899
```

**Verificar que se guardó:**

```bash
supabase secrets list
```

Deberías ver:

```
NAME                 VALUE
MP_ACCESS_TOKEN      bdb6df2...7899
```

### Paso 5: Deploy de la función

```bash
supabase functions deploy mercadopago-webhook --no-verify-jwt
```

**Éxito esperado:**

```
✅ Function deployed successfully
📍 URL: https://tuproyecto.supabase.co/functions/v1/mercadopago-webhook
```

---

## 🔗 VARIABLE DE ENTORNO FINAL

Copiar a tu `.env.local`:

```bash
# Webhook de Mercado Pago
MERCADOPAGO_WEBHOOK_URL=https://tu_proyecto.supabase.co/functions/v1/mercadopago-webhook
MERCADOPAGO_ACCESS_TOKEN=bdb6df2754ccb3d9f83e489cb14b076368b0d676148632ac55b7c6abb0711899
```

---

## 🧪 TESTING LA FUNCIÓN

### Test local (antes de deploy)

```bash
supabase functions serve

# En otra terminal, hacer POST:
curl -X POST http://localhost:54321/functions/v1/mercadopago-webhook \
  -H "Content-Type: application/json" \
  -d '{
    "id": "63d58c1f-f8b0-4b3f-a4f2-e8f9e8f9e8f9",
    "type": "payment.updated",
    "data": {
      "id": 123456789
    },
    "action": "payment.updated"
  }'
```

### Test en producción (después de deploy)

```bash
# Obtener la URL de tu función
supabase functions list

# Usar esa URL en Mercado Pago Dashboard:
# https://tuproyecto.supabase.co/functions/v1/mercadopago-webhook
```

---

## 📋 CHECKLIST

- [ ] Supabase CLI instalado (`supabase --version` funciona)
- [ ] Autenticado con Supabase (`supabase login`)
- [ ] Proyecto linkeado (`supabase link --project-ref xxx`)
- [ ] Secret guardado (`supabase secrets list` muestra MP_ACCESS_TOKEN)
- [ ] Función deployada (`supabase functions list` muestra mercadopago-webhook)
- [ ] URL de webhook copia-da a Mercado Pago Dashboard
- [ ] Test local exitoso (curl test)

---

## 🐛 TROUBLESHOOTING

### "Command not found: supabase"

```bash
# Solución
npm install -g @supabase/supabase-cli
# Cierra y reabre PowerShell
supabase --version
```

### "Not authenticated"

```bash
# Solución
supabase login
# Sigue el link en el navegador
```

### "Project not found"

```bash
# Solución - Verificar project ref
supabase projects list
# Luego:
supabase link --project-ref YOUR_PROJECT_REF
```

### "Invalid MP_ACCESS_TOKEN format"

```bash
# Solución - Verificar token
supabase secrets list
# Si no está, setear:
supabase secrets set MP_ACCESS_TOKEN=tu_token_aqui
```

### "Function not deployed"

```bash
# Solución - Verificar estructura
# Debe existir:
# supabase/
#   ├── functions/
#   │   └── mercadopago-webhook/
#   │       ├── index.ts
#   │       └── deno.json

# Luego deploy:
supabase functions deploy mercadopago-webhook --no-verify-jwt
```

---

## 📱 INTEGRACIÓN CON MERCADO PAGO

### 1. Obtener tu Access Token

- Ir a: https://www.mercadopago.com/mla/account/credentials
- Copiar: "Access Token" (producción)
- Es el token que usaste arriba

### 2. Configurar webhook en MP

- Dashboard → Settings → Webhooks
- URL: `https://tuproyecto.supabase.co/functions/v1/mercadopago-webhook`
- Eventos:
  - payment.created
  - payment.updated
  - payment.approved

### 3. Verificar recepción

- En Supabase SQL Editor:

```sql
SELECT * FROM notifications_logs
WHERE campaign_name = 'mercado_pago_payment'
ORDER BY created_at DESC
LIMIT 10;
```

Deberías ver los webhooks llegando en tiempo real ✅

---

## 🎯 QUÉ HACE LA FUNCIÓN

La Edge Function `mercadopago-webhook` procesa:

1. **Recibe webhook de Mercado Pago**

   ```json
   {
     "type": "payment.updated",
     "data": { "id": 123456 }
   }
   ```

2. **Obtiene detalles del pago**
   - Status: approved/pending/rejected
   - Monto, email, fecha
   - external_reference: "userId|planId|timestamp"

3. **Según el estado:**
   - ✅ APPROVED:
     - Activa premium para el usuario
     - Agrega coins (según plan)
     - Registra en notificaciones_logs
   - ⏳ PENDING: Registra y espera confirmación
   - ❌ REJECTED/CANCELLED: Registra el fallo

4. **Retorna respuesta:**
   ```json
   {
     "ok": true,
     "message": "Pago procesado exitosamente"
   }
   ```

---

## 🔐 SEGURIDAD

- ✅ MP_ACCESS_TOKEN guardado en secrets (no en código)
- ✅ SUPABASE_SERVICE_ROLE_KEY usado solo en servidor
- ✅ CORS habilitado para MP API
- ✅ external_reference validada

---

## 📞 RESUMEN

**Función creada:** ✅ `supabase/functions/mercadopago-webhook/index.ts`  
**Configuración:** ✅ `supabase/functions/mercadopago-webhook/deno.json`  
**Próximo paso:** Seguir pasos 1-5 arriba para deployar

---

**Cuando termines, la función estará LIVE y lista para recibir webhooks de Mercado Pago** 🚀
