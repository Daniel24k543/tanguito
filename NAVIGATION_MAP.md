# 🗺️ MAPA DE NAVEGACIÓN - TANGUITO

## Flujo General

```
┌─────────────────────────────────────────────────────────────────┐
│                      INICIO (App.tsx)                           │
└──────────────────┬──────────────────────────────────────────────┘
                   │
        ¿Usuario autenticado?
                   │
        ┌──────────┴──────────┐
        │                     │
       NO                    SÍ
        │                     │
        ▼                     │
   ┌─────────────┐            │
   │ AUTH STACK  │            │
   └─────────────┘            │
        │                     │
        ├─→ LoginScreen       │
        │   (Email/Password)  │
        │                     │
        ├─→ RegisterScreen    │
        │   (Datos + Términos)│
        │                     │
        └─→ DNIVerificationScreen
            (Fotos DNI)─────→ ¿DNI Verificado?
                                    │
                            ┌───────┴───────┐
                            │               │
                           NO              SÍ
                            │               │
        ┌─────────────────────┘               │
        │                                     │
        └─────────────────┬───────────────────┘
                          │
                          ▼
        ┌──────────────────────────────────┐
        │   MAIN APP (6-Tab Navigator)     │
        └──────────────────────────────────┘
                    │
         ┌──────────┼──────────┬──────────┬──────────┬──────────┐
         │          │          │          │          │          │
         ▼          ▼          ▼          ▼          ▼          ▼
        ❤️         🎁         👥         🪙         🔗         ⚙️
     MATCHES   SORTEOS   COMUNIDADES  TIENDA   REFERIDOS  AJUSTES
```

---

## 📍 PANTALLA: LOGIN

```
┌─────────────────────────┐
│   TANGUITO LOGIN        │
├─────────────────────────┤
│                         │
│  Email: [_____________] │
│  Pass:  [_____________] │
│                         │
│  [ENTRAR]  [Registrar]  │
│                         │
│  ¿Olvidaste contraseña? │
│                         │
└─────────────────────────┘
        │
    ┌───┴────────────────┐
    │                    │
  ERROR               SUCCESS
    │                    │
    ▼                    ▼
  Alert            DNI Verification?
                         │
                    ┌────┴────┐
                    │         │
                   NO        SÍ
                    │         │
    ─────────────────┘         │
    │              ┌───────────┘
    │              │
    ▼              ▼
EditProfile   MainApp
```

---

## 📍 PANTALLA: REGISTRO

```
┌──────────────────────────┐
│   CREAR CUENTA           │
├──────────────────────────┤
│                          │
│ Nombre: [______________] │
│ Email:  [______________] │
│ Pass:   [______________] │
│ Confirmar: [____________]│
│                          │
│ ☐ Acepto términos        │
│                          │
│  [REGISTRAR]   [Volver]  │
│                          │
└──────────────────────────┘
        │
    ┌───┴─────────────┐
    │                 │
  ERROR            SUCCESS
    │                 │
    ▼                 ▼
  Alert         DNI Screen
```

---

## 📍 PANTALLA: VERIFICACIÓN DNI

```
┌──────────────────────────────┐
│   VERIFICA TU IDENTIDAD      │
├──────────────────────────────┤
│                              │
│ Número DNI: [_____________]  │
│                              │
│ 📷 Foto FRENTE               │
│ [Seleccionar]                │
│                              │
│ 📷 Foto DORSO                │
│ [Seleccionar]                │
│                              │
│ [VERIFICAR] [Omitir por ahora]│
│                              │
│ ⚠️ Nota: Sin DNI, no habrá   │
│ sorteos, referidos ni premium │
│                              │
└──────────────────────────────┘
        │
    ┌───┴──────────────┐
    │                  │
  OMIT              VERIFY
    │                  │
    ▼                  ▼
EditProfile     Alert
                  │
                  └──→ EditProfile
```

---

## 📍 PANTALLA: EDITAR PERFIL

```
┌──────────────────────────────┐
│   COMPLETA TU PERFIL         │
├──────────────────────────────┤
│                              │
│ [👤 Foto Perfil]             │
│                              │
│ Nombre: [________________]    │
│ Edad:   [_] Género: [Sel]    │
│ Ubicación: [_____________]   │
│ Biografía: [_____________]   │
│           [_____________]    │
│                              │
│ 📷 Mis Fotos (máx 6):        │
│ [+ Agregar] [Foto] [x]       │
│             [Foto] [x]       │
│                              │
│ [Guardar]   [Continuar después] │
│                              │
└──────────────────────────────┘
        │
    ┌───┴──────────────┐
    │                  │
  LATER            GUARDAR
    │                  │
    ▼                  ▼
MainApp          MainApp
                 (Alert: Guardado)
```

---

## 📍 PANTALLA: ❤️ MATCHES

```
┌─────────────────────────────────┐
│   ❤️ DESCUBRE                    │
├─────────────────────────────────┤
│                                 │
│  ┌──────────────────────────┐   │
│  │     [JOSEFINA, 24]       │   │ ◄─ Card deslizable
│  │     📍 Buenos Aires      │   │
│  │  [Foto principal]        │   │
│  │                          │   │
│  │  "Abogada | Sushi lover" │   │
│  └──────────────────────────┘   │
│         │     │     │            │
│         │     │     │            │
│      (i)│     ▼     │            │
│      Info  PASS   LIKE           │
│                                 │
│  Perfil 1 de 47                  │
│                                 │
└─────────────────────────────────┘
        │          │         │
        │    ┌─────┘         │
        │    │               │
      INFO  PASS           LIKE
        │    │               │
        │    │               ▼
        │    │          ✅ ¡MATCH!
        │    │          [MODAL]
        │    │               │
        │    └───────┬───────┘
        │            │
      Info       Siguiente
        │        perfil
        ▼        SWIPE
     Modal
  [Foto]
  [Nombre]
  [Bio]
  [Cerrar]
```

---

## 📍 PANTALLA: 🎁 SORTEOS

```
┌──────────────────────────────────┐
│   🎁 SORTEOS DIARIOS              │
├──────────────────────────────────┤
│                                  │
│ ⚠️ Debes estar verificado para   │
│ participar en sorteos            │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ 🎬 Entradas Cine & Palomitas │ │
│ │ Premios: 5 entradas          │ │
│ │ Participantes: 243           │ │
│ │ Próx. sorteo: 18:00          │ │
│ │  [GIRAR RUEDA] -10 monedas   │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ 🍽️ Cena Restaurante Premium   │ │
│ │ Premios: 3 cenas (2 personas) │ │
│ │ Participantes: 156           │ │
│ │ Próx. sorteo: 20:00          │ │
│ │  [PARTICIPAR] -10 monedas    │ │
│ └──────────────────────────────┘ │
│                                  │
└──────────────────────────────────┘
        │
    ┌───┴─────────────────┐
    │                     │
  GIRAR                PARTICIPAR
    │                     │
    ▼                     ▼
Rueda        Deducir monedas
Animación         │
  2 seg      Recalcular odds
    │             │
    ▼             ▼
¡GANADOR!   Siguiente
 Modal      vista
```

---

## 📍 PANTALLA: 👥 COMUNIDADES

```
┌──────────────────────────────────┐
│   👥 COMUNIDADES (3/3)            │
├──────────────────────────────────┤
│                                  │
│ MIS GRUPOS:                      │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ 👑 Abogados Latam            │ │
│ │ 247 miembros                 │ │
│ │ $9.99/mes • Monetizada       │ │
│ │ [Salir]                      │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Fans de Anime                │ │
│ │ 1.2k miembros                │ │
│ │ Gratis                       │ │
│ │ [Salir]                      │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Runners BA                   │ │
│ │ 534 miembros                 │ │
│ │ Gratis                       │ │
│ │ [Salir]                      │ │
│ └──────────────────────────────┘ │
│                                  │
│ [+] CREAR GRUPO                  │
│                                  │
│ ─────────────────────────────────│
│ EXPLORAR:                        │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Diseñadores Web              │ │
│ │ 43 miembros • Gratis         │ │
│ │ [Unirse]                     │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Yoga & Meditación            │ │
│ │ 156 miembros • $4.99/mes     │ │
│ │ [Unirse]                     │ │
│ └──────────────────────────────┘ │
│                                  │
└──────────────────────────────────┘
        │           │        │
     CREAR         UNIRSE   SALIR
        │           │        │
        ▼           ▼        ▼
    Modal      Deducir     Alert
   [Nombre]   monedas    [¿Confirmar?]
   [Desc]     (si pago)      │
   [Toggle   Add to       ┌───┴───┐
    Monetizar] friends    │       │
   [Precio]              SÍ       NO
   [Crear]               │        │
                         ▼        ▼
                    Actualizar  Cancelar
                    lista
```

---

## 📍 PANTALLA: 🪙 TIENDA

```
┌──────────────────────────────┐
│   🪙 TIENDA                    │
├──────────────────────────────┤
│                              │
│ SALDO: 1.250 🪙              │
│ [Historial de compras]       │
│                              │
│ ─────────────────────────────│
│ PAQUETES:                    │
│                              │
│ ┌────────────────────────────┐│
│ │ 50 monedas       $4.99     ││
│ │ [Comprar]                  ││
│ └────────────────────────────┘│
│                              │
│ ┌────────────────────────────┐│
│ │ 150 monedas      $9.99     ││
│ │ [Comprar]                  ││
│ └────────────────────────────┘│
│                              │
│ ┌────────────────────────────┐│
│ │ 350 monedas      $19.99    ││
│ │ -10% 💰                    ││
│ │ [Comprar]                  ││
│ └────────────────────────────┘│
│                              │
│ ┌────────────────────────────┐│
│ │ 800 monedas      $39.99    ││
│ │ -20% 💰💰                   ││
│ │ [Comprar]                  ││
│ └────────────────────────────┘│
│                              │
│ ┌────────────────────────────┐│
│ │ 2000 monedas     $79.99    ││
│ │ -25% 💰💰💰                  ││
│ │ [Comprar]                  ││
│ └────────────────────────────┘│
│                              │
│ ─────────────────────────────│
│ PLANES PREMIUM:              │
│                              │
│ ┌────────────────────────────┐│
│ │ BASIC: $4.99/mes           ││
│ │ • 50 monedas/mes           ││
│ │ • Anuncios limitados        ││
│ │ [Suscribir]                ││
│ └────────────────────────────┘│
│                              │
│ ┌────────────────────────────┐│
│ │ PLUS: $9.99/mes            ││
│ │ • 150 monedas/mes          ││
│ │ • Sin anuncios             ││
│ │ • Sorteos mayores          ││
│ │ [Suscribir]                ││
│ └────────────────────────────┘│
│                              │
│ ┌────────────────────────────┐│
│ │ PREMIUM: $19.99/mes        ││
│ │ • 500 monedas/mes          ││
│ │ • Sin anuncios             ││
│ │ • Crear grupos (monetizar) ││
│ │ • Prioridad en sorteos     ││
│ │ [Suscribir]                ││
│ └────────────────────────────┘│
│                              │
│ ─────────────────────────────│
│ CÓMO GANAR GRATIS:           │
│ 📍 Referir amigo: +100       │
│ 📍 Amigo registra: +50       │
│ 📍 Login diario: +2          │
│ 📍 Ganar sorteo: Varía       │
│                              │
└──────────────────────────────┘
        │
        ▼
      PAGAR
        │
        ▼
    Modal Pago:
   [Monto: $XX]
   [Método: MP]
   [PAGAR]
        │
    ┌───┴─────────┐
    │             │
  ERROR        SUCCESS
    │             │
    ▼             ▼
  Alert      Alert
             Monedas
             sumadas
```

---

## 📍 PANTALLA: 🔗 REFERIDOS

```
┌──────────────────────────────────┐
│   🔗 REFERIDOS                     │
├──────────────────────────────────┤
│                                  │
│ ESTADÍSTICAS:                    │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Referidos: 12                │ │
│ │ Monedas ganadas: 1.200       │ │
│ │ Bonificación: 12 x 100       │ │
│ └──────────────────────────────┘ │
│                                  │
│ ─────────────────────────────────│
│ MI CÓDIGO PERSONAL:              │
│                                  │
│ REF_A7X9K2M5N4                   │
│                                  │
│ [COPIAR CÓDIGO]                  │
│ ✓ ¡Copiado!                      │
│                                  │
│ ─────────────────────────────────│
│ COMPARTIR:                       │
│                                  │
│ [📱 WhatsApp]                    │
│ [📧 Email]                       │
│ [🔗 Copiar enlace]               │
│ [📢 Otros]                       │
│                                  │
│ ─────────────────────────────────│
│ CÓMO FUNCIONA:                   │
│                                  │
│ 1️⃣ Comparte tu código            │
│ 2️⃣ Tu amigo se registra          │
│ 3️⃣ Ambos reciben monedas         │
│                                  │
│ TÚ GANAS: +100 monedas           │
│ TU AMIGO: +50 monedas (BONO)     │
│                                  │
│ ⚠️ Necesitas DNI verificado       │
│ para usar referidos              │
│                                  │
└──────────────────────────────────┘
        │
    ┌───┴─────────────────────────┐
    │                             │
  COPIAR          COMPARTIR       ENLACE
    │                 │               │
    ▼                 ▼               ▼
Notif            Native          Copy &
"¡Copiado!"      Share            Share
                Provider
```

---

## 📍 PANTALLA: ⚙️ AJUSTES

```
┌──────────────────────────────────┐
│   ⚙️ AJUSTES                       │
├──────────────────────────────────┤
│                                  │
│ PERFIL:                          │
│ Email: mi@email.com              │
│ Nombre: Nombre Completo          │
│ [Editar perfil]                  │
│                                  │
│ SEGURIDAD:                       │
│ ✓ DNI Verificado                 │
│ ⭐ Premium activo (30 días)      │
│ [Cambiar contraseña]             │
│                                  │
│ PRIVACIDAD:                      │
│ ☑ Notificaciones ON              │
│ ☑ Ubicación ON                   │
│ ☐ Perfil público                 │
│                                  │
│ INFORMACIÓN:                     │
│ [Términos y condiciones]         │
│ [Política de privacidad]         │
│ [Sobre Tanguito]                 │
│ Versión: 1.0.0                   │
│                                  │
│ SESIÓN:                          │
│ [Cerrar sesión]                  │
│                                  │
│ PELIGRO:                         │ ◄─ Zona roja
│ [Desactivar cuenta]              │
│ [ELIMINAR PERMANENTEMENTE]       │
│                                  │
└──────────────────────────────────┘
        │         │            │
      EDIT     CAMBIAR      LOGOUT
      PROF.    PASS.          │
        │        │            ▼
        │        ▼           Alert
        │      Modal      [¿Confirmar
        │    [Pass actual] sesión?]
        │    [Pass nuevo]   │
        │    [Guardar]   ┌──┴──┐
        │               SÍ    NO
        ▼               │     │
      Edit          Logout  Cancel
      Form          App
```

---

## 🔄 FLUJO DE DATOS

```
┌──────────────────────────────────┐
│          REACT NATIVE             │
│          (Screens/UI)             │
└────────────┬─────────────────────┘
             │
             ├──────────────────────────────────┐
             │                                  │
             ▼                                  ▼
      ┌────────────┐                   ┌────────────┐
      │   ZUSTAND  │                   │ NAVIGATION │
      │  Stores    │                   │            │
      └────┬───────┘                   └────────────┘
           │
    ┌──────┼──────┐
    │      │      │
AUTHSTORE MATCH APPSTORE
    │      │      │
    ▼      ▼      ▼
┌──────────────────────────┐
│   SERVICES LAYER         │
├──────────────────────────┤
│ • authService            │
│ • userService            │
│ • matchService           │
│ • sorteoService          │
│ • grupoService           │
│ • transactionService     │
│ • securityService        │
└────────┬─────────────────┘
         │
    ┌────┴────────────────┐
    │                     │
    ▼                     ▼
┌─────────────┐    ┌─────────────┐
│  FIREBASE   │    │  SUPABASE   │
│ Real-time   │    │  Backup DB  │
│ Database    │    │             │
└──────┬──────┘    └───────┬─────┘
       │                   │
       ▼                   ▼
┌─────────────┐    ┌─────────────┐
│ users/      │    │ usuarios tb │
│ matches/    │    │ transac. tb │
│ sorteos/    │    │ suscripcs.  │
│ grupos/     │    │             │
│ transact.   │    │             │
└─────────────┘    └─────────────┘
```

---

## 📲 CICLO DE VIDA DE USUARIO

```
┌─────────────┐
│   DESCARGA  │
│  APP EXPO   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────┐
│  LOGIN SCREEN            │
├──────────────────────────┤
│ ¿Usuario nuevo?          │
│ ↓                        │
│ → Registrar              │
│   → Email                │
│   → Contraseña           │
│   → Términos             │
│   → CREAR CUENTA         │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ DNI VERIFICATION         │
├──────────────────────────┤
│ ↓ Cargar DNI             │
│ → Frente + Dorso         │
│ → VERIFICAR              │
│ (o OMITIR)               │
│ ↓ Bloqueado: Sorteos,    │
│   Referidos, Premium     │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ EDITAR PERFIL            │
├──────────────────────────┤
│ • Foto perfil            │
│ • Datos personales       │
│ • Hasta 6 fotos          │
│ • Bio                    │
│ → GUARDAR                │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ MAIN APP TABS            │
├──────────────────────────┤
│ ❤️ Matches               │
│     → Like/Pass          │
│     → Messages           │
│     → Perfil             │
│                          │
│ 🎁 Sorteos               │
│     → Participar         │
│     → Girar rueda        │
│     → Ver premios        │
│                          │
│ 👥 Comunidades           │
│     → Crear grupo        │
│     → Unirse             │
│     → Participar         │
│                          │
│ 🪙 Tienda                │
│     → Comprar monedas    │
│     → Planes             │
│     → Historial          │
│                          │
│ 🔗 Referidos             │
│     → Compartir código   │
│     → Ver ganancias      │
│     → Bonos              │
│                          │
│ ⚙️ Ajustes               │
│     → Perfil             │
│     → Contraseña         │
│     → Privacidad         │
│     → Desactivar         │
│     → Eliminar           │
└──────────────────────────┘
       │
       ▼
┌──────────────────────────┐
│ PAGO VÍA MERCADO PAGO    │
├──────────────────────────┤
│ • Mercado Pago           │
│ • Tarjeta de crédito     │
│ • Transferencia          │
│ • E-wallet               │
│ → PROCESAR PAGO          │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ MONEDAS RECIBIDAS        │
├──────────────────────────┤
│ ✓ Saldo actualizado      │
│ ✓ Transacción guardada   │
│ ✓ Premium activado       │
│ ✓ Grupo monetizado       │
└──────────────────────────┘
```

---

## 🔐 MATRIZ DE PERMISOS

| Feature     | Sin DNI      | Con DNI |
| ----------- | ------------ | ------- |
| Matches     | ⚠️ Limitado  | ✅ Full |
| Mensajes    | ✅ Full      | ✅ Full |
| Sorteos     | ❌ BLOQUEADO | ✅ Full |
| Comunidades | ✅ Ver       | ✅ Full |
| Referidos   | ❌ BLOQUEADO | ✅ Full |
| Tienda      | ✅ Ver       | ✅ Full |
| Monetizar   | ❌ BLOQUEADO | ✅ Full |
| Premium     | ✅ Comprar   | ✅ Full |

---

**¡LISTO PARA EMPEZAR!** 🚀
