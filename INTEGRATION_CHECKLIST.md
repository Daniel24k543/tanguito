# 🎯 CHECKLIST DE INTEGRACIÓN - TANGUITO FASE 2

Sigue estos pasos en orden para integrar todos los screens y services nuevos.  
Tiempo estimado: **30-45 minutos**

---

## ✅ PASO 1: Actualizar AppNavigator.tsx

### 1.1 - Agregar imports en la parte superior

```typescript
// Imports existentes...
import { useAuthStore } from "../store/authStore";

// NEW IMPORTS - Chat & Terms
import ChatScreen from "../screens/ChatScreen";
import StreaksScreen from "../screens/StreaksScreen";
import TermsScreen from "../screens/TermsScreen";

// NEW IMPORTS - Admin Screens
import AdminPanelScreen from "../screens/AdminPanelScreen";
import AdminStreaksConfigScreen from "../screens/AdminStreaksConfigScreen";
import AdminTermsScreen from "../screens/AdminTermsScreen";
import AdminUsersScreen from "../screens/AdminUsersScreen";
import AdminModerationScreen from "../screens/AdminModerationScreen";
import AdminAnalyticsScreen from "../screens/AdminAnalyticsScreen";
import AdminSorteosScreen from "../screens/AdminSorteosScreen";
```

✅ **GUARDAR** (Ctrl+S)

---

### 1.2 - Agregar Tab "🔥 Streaks" en MainTabNavigator

Encuentra la función `MainTabNavigator()` y agrega:

```typescript
export function MainTabNavigator() {
  const { user } = useAuthStore();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#ff4458',
      }}
    >
      {/* Existing tabs... */}

      {/* NEW TAB: Streaks */}
      <Tab.Screen
        name="StreaksTab"
        component={StreaksScreen}
        options={{
          tabBarLabel: '🔥 Racha',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>🔥</Text>,
        }}
      />

      {/* Admin Tab - Only if user is admin */}
      {user?.role === 'admin' && (
        <Tab.Screen
          name="AdminTab"
          component={AdminPanelScreen}
          options={{
            tabBarLabel: '👨‍💼 Admin',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>👨‍💼</Text>,
          }}
        />
      )}

      {/* Rest of existing tabs... */}
    </Tab.Navigator>
  );
}
```

✅ **GUARDAR** (Ctrl+S)

---

### 1.3 - Agregar Screens a AppStack Navigator

Encuentra la función `AppStack()` y agrega en `Stack.Group`:

```typescript
export function AppStack() {
  const { user } = useAuthStore();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Group>
        {/* Existing screens... */}

        {/* NEW: Chat Screen */}
        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          options={{
            headerShown: true,
            headerTitle: 'Chat',
            headerTitleAlign: 'center',
          }}
        />

        {/* NEW: Terms & Privacy */}
        <Stack.Screen
          name="Terms"
          component={TermsScreen}
          options={{
            headerShown: true,
            headerTitle: 'Términos y Privacidad',
          }}
        />
      </Stack.Group>

      {/* NEW: Admin Group - Only if admin */}
      {user?.role === 'admin' && (
        <Stack.Group screenOptions={{ presentation: 'modal' }}>
          <Stack.Screen
            name="AdminStreaksConfig"
            component={AdminStreaksConfigScreen}
          />
          <Stack.Screen
            name="AdminTerms"
            component={AdminTermsScreen}
          />
          <Stack.Screen
            name="AdminUsers"
            component={AdminUsersScreen}
          />
          <Stack.Screen
            name="AdminModeration"
            component={AdminModerationScreen}
          />
          <Stack.Screen
            name="AdminAnalytics"
            component={AdminAnalyticsScreen}
          />
          <Stack.Screen
            name="AdminSorteos"
            component={AdminSorteosScreen}
          />
        </Stack.Group>
      )}

      {/* Rest of existing stacks... */}
    </Stack.Navigator>
  );
}
```

✅ **GUARDAR** (Ctrl+S)

---

## ✅ PASO 2: Actualizar types/index.ts

Encuentra la interfaz `User` y agrega estos campos:

```typescript
export interface User {
  id: string;
  email: string;
  fullName: string;
  age?: number;
  bio?: string;
  gender?: string;
  location?: string;
  photo?: string;
  verified?: boolean;

  // NEW FIELDS
  role?: "user" | "admin" | "moderator"; // Para acceso admin
  coins?: number; // Para racha y sorteos
  currentStreak?: number; // Racha actual
  acceptedTermsVersion?: string; // Versión de términos aceptada
  lastStreakUpdate?: string; // YYYY-MM-DD

  createdAt?: string;
  updatedAt?: string;
}
```

✅ **GUARDAR** (Ctrl+S)

---

## ✅ PASO 3: Agregar trigger de recordStreakAction

### 3.1 - En MatchesService (después de crear match)

```typescript
// Encuentra donde se crea un match y agrega:

import { recordStreakAction } from "../services/streakService";

// Después de createMatch exitoso:
const match = await createMatch(userId1, userId2);
if (match.id) {
  // Trigger racha para ambos usuarios
  await recordStreakAction(userId1, "match");
  await recordStreakAction(userId2, "match");
}
```

### 3.2 - En ChatScreen (después de enviar mensaje)

Ya está en ChatScreen.tsx - busca la línea:

```typescript
// ya existe en handleSendMessage():
await recordStreakAction(currentUserId, "message");
```

✅ Confirmado

### 3.3 - Opcional: En ProfileScreen (al interactuar)

```typescript
// Cuando usuario ve un perfil:
import { recordStreakAction } from "../services/streakService";

useEffect(() => {
  recordStreakAction(currentUserId, "interact");
}, [route.params?.userId]);
```

✅ **GUARDAR** todos los cambios

---

## ✅ PASO 4: Configurar Firebase Security Rules

Ve a: **Firebase Console > Realtime Database > Rules**

Reemplaza con esto:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth.uid === $uid || root.child('users').child(auth.uid).child('role').val() === 'admin'",
        ".write": "auth.uid === $uid || root.child('users').child(auth.uid).child('role').val() === 'admin'",
        "role": {
          ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'"
        }
      }
    },
    "streaks": {
      ".read": true,
      "$uid": {
        ".write": "auth.uid === $uid || root.child('users').child(auth.uid).child('role').val() === 'admin'"
      }
    },
    "streaksConfig": {
      ".read": true,
      ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'"
    },
    "chats": {
      ".read": true,
      "$chatId": {
        ".write": "root.child('chats').child($chatId).child('participants').hasChild(auth.uid) || root.child('users').child(auth.uid).child('role').val() === 'admin'"
      }
    },
    "legal": {
      ".read": true,
      ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'"
    },
    "reports": {
      ".read": "root.child('users').child(auth.uid).child('role').val() === 'admin'",
      "$reportId": {
        ".write": "auth.uid !== null || root.child('users').child(auth.uid).child('role').val() === 'admin'"
      }
    }
  }
}
```

✅ CLICK EN "PUBLICAR"

---

## ✅ PASO 5: Crear usuario Admin en Firebase

Ve a: **Firebase Console > Realtime Database > Data**

Haz click en el botón **"+"** y crea:

**Ruta:** `users / admin123` (o tu ID de admin)

**Contenido:**

```json
{
  "id": "admin123",
  "email": "admin@tanguito.app",
  "fullName": "Admin Tanguito",
  "role": "admin",
  "verified": true,
  "coins": 999999,
  "currentStreak": 0
}
```

✅ GUARDAR

---

## ✅ PASO 6: Inicializar Configuración Default de Streaks

Ve a: **Firebase Console > Realtime Database > Data**

Haz click en **"+"** en la raíz y crea:

**Ruta:** `streaksConfig`

**Contenido:**

```json
{
  "levels": [
    {
      "day": 1,
      "minCoins": 8,
      "maxCoins": 15,
      "badge": "🔥",
      "description": "Primer día",
      "action": "match"
    },
    {
      "day": 3,
      "minCoins": 40,
      "maxCoins": 60,
      "badge": "🔥🔥",
      "description": "¡3 días seguidos!",
      "action": "message"
    },
    {
      "day": 7,
      "minCoins": 150,
      "maxCoins": 250,
      "badge": "🔥🔥🔥",
      "description": "Una semana en fuego",
      "action": "match"
    },
    {
      "day": 14,
      "minCoins": 400,
      "maxCoins": 600,
      "badge": "⚡🔥⚡",
      "description": "2 semanas imparable",
      "action": "interact"
    },
    {
      "day": 30,
      "minCoins": 1800,
      "maxCoins": 2500,
      "badge": "👑",
      "description": "¡Leyenda del mes!",
      "action": "match"
    }
  ]
}
```

✅ GUARDAR

---

## ✅ PASO 7: Inicializar Documentos Legales

Ve a: **Firebase Console > Realtime Database > Data**

**Ruta 1:** `legal / terms`

```json
{
  "id": "terms",
  "title": "Términos y Condiciones",
  "version": "1.0",
  "language": "es",
  "lastUpdated": "2026-02-13",
  "content": "TÉRMINOS Y CONDICIONES DE TANGUITO\n\n1. ACEPTACIÓN DE TÉRMINOS\nAl usar Tanguito aceptas estos términos. Si no estás de acuerdo, no uses la app.\n\n2. RESPONSABILIDADES DEL USUARIO\nEres responsable por:\n- Mantener contraseña confidencial\n- Actividad en tu cuenta\n- Cumplir todas las leyes\n\n3. CONTENIDO Y CONDUCTA\nNo está permitido:\n- Contenido sexual explícito\n- Acoso o bullying\n- Spam o suplantación\n- Contenido discriminatorio\n\n4. PROPIEDAD INTELECTUAL\nTodo contenido de Tanguito está protegido. No puedes copiar sin permiso.\n\n5. LIMITACIÓN DE RESPONSABILIDAD\nTanguito se proporciona \"tal cual\". No garantizamos resultados.\n\n6. CAMBIOS A TÉRMINOS\nPodemos modificar estos términos notificándote con antelación.\n\n7. TERMINACIÓN\nPodemos cancelar tu cuenta por violar estos términos.\n\n8. LEY APLICABLE\nAplicable leyes de Argentina.\n\nÚltima actualización: 13 de febrero de 2026"
}
```

**Ruta 2:** `legal / privacy`

```json
{
  "id": "privacy",
  "title": "Política de Privacidad",
  "version": "1.0",
  "language": "es",
  "lastUpdated": "2026-02-13",
  "content": "POLÍTICA DE PRIVACIDAD - TANGUITO\n\n1. INFORMACIÓN QUE RECOPILAMOS\nRecopilamos:\n- Información de perfil (nombre, edad, fotos)\n- Historial de matches\n- Mensajes\n- Ubicación aproximada\n- Información de dispositivo\n\n2. CÓMO USAMOS TU INFORMACIÓN\n- Para proporcionar el servicio\n- Mejorar la app\n- Seguridad y prevención de fraude\n- Comunicaciones\n- Marketing (si lo autorizas)\n\n3. PROTECCIÓN DE DATOS\n- Encriptamos datos en tránsito\n- Acceso limitado a personal autorizado\n- Controles de seguridad modernos\n\n4. COMPARTIR INFORMACIÓN\nNo compartimos datos con terceros excepto:\n- Proveedores de servicios\n- Requerimientos legales\n- Consentimiento tuyo\n\n5. DERECHOS SOBRE TUS DATOS (GDPR)\nTienes derecho a:\n- Acceder tus datos\n- Corregir información\n- Solicitar eliminación\n- Portabilidad de datos\n\n6. RETENCIÓN DE DATOS\nMantemos datos mientras uses la app, luego los eliminamos en 30 días.\n\n7. CAMBIOS A PRIVACIDAD\nNotificaremos cambios importantes.\n\n8. CONTACTO\nPara consultas: privacy@tanguito.app\n\nÚltima actualización: 13 de febrero de 2026"
}
```

✅ GUARDAR ambos

---

## ✅ PASO 8: Testing Básico

### Test 1: Chat Real-time ✔️

```bash
1. Abre la app en iOS y Android simulador
2. Login con 2 usuarios diferentes
3. Van a Matches
4. Ambos dan match
5. Uno abre Chat
6. El otro envía mensaje
→ Debe aparecer instantáneamente sin refresh
```

### Test 2: Streaks ✔️

```bash
1. Login como usuario normal
2. Ve al tab "🔥 Racha"
3. Deberías ver racha = 0 al inicio
4. Haz un match
5. Racha deberías pasar a 1
→ Monedas deberían aumentar
```

### Test 3: Admin Panel ✔️

```bash
1. Login como admin@tanguito.app
2. Deberías ver tab "👨‍💼 Admin"
3. Haz click
4. Deberías ver el menu con 6 opciones
5. Abre "AdminStreaksConfig"
6. Edita un nivel, guarda
7. Vuelve a usuario normal, recarga
→ Cambio debe estar reflejado
```

### Test 4: Legal Docs ✔️

```bash
1. Usuario novo ve Terms en Settings
2. Lee términos
3. Hace click "Acepto"
4. Admin abre AdminTerms
5. Edita contenido, guarda
6. Usuario nuevo ve nuevo contenido
→ Cambio debe reflejarse en nuevo usuario
```

---

## ✅ PASO 9: Build & Deploy

### iOS

```bash
cd /tu/proyecto
eas build --platform ios
eas submit --platform ios
```

### Android

```bash
eas build --platform android
eas submit --platform android
```

### Web (opcional)

```bash
npm run build
npm run start
```

---

## 🎯 CHECKLIST FINAL

- [ ] Todos los imports agregados en AppNavigator
- [ ] Tabs y Stacks actualizado
- [ ] types/index.ts actualizado con User fields
- [ ] Firebase Security Rules publicadas
- [ ] Admin user creado en Firebase
- [ ] streaksConfig inicializado
- [ ] legal docs creados (terms + privacy)
- [ ] recordStreakAction integrado en 2+ lugares
- [ ] Test 1: Chat real-time ✓
- [ ] Test 2: Streaks funcionan ✓
- [ ] Test 3: Admin panel accesible ✓
- [ ] Test 4: Legal docs editables ✓
- [ ] Build iOS exitoso
- [ ] Build Android exitoso
- [ ] App enviada a stores

---

## ⏱️ TIMELINE

| Paso                      | Tiempo         |
| ------------------------- | -------------- |
| 1-3: AppNavigator + Types | 10-15 min      |
| 4-7: Firebase Setup       | 10-15 min      |
| 8: Testing                | 10-15 min      |
| 9: Build & Deploy         | 30-60 min      |
| **TOTAL**                 | **60-105 min** |

---

## 🚨 TROUBLESHOOTING

### Error: "Screen not found"

→ Verifica imports en AppNavigator, asegúrate de que la ruta es correcta

### Error: "Cannot read property 'role' of undefined"

→ Verifica que user?.role está siendo usado con optional chaining (?.)

### Streaks no se actualizan

→ Revisa que `recordStreakAction()` esté siendo llamado
→ Verifica Firebase listener en StreaksScreen

### Chat no muestra mensajes

→ Revisa que users estén en participants[]
→ Verifica `subscribeToChatMessages()` en ChatScreen

### Admin panel no aparece

→ Verifica que user.role = 'admin' en Firebase
→ Recarga la app después de cambiar role

---

## ✅ COMPLETADO

Una vez termines todos los pasos:

✨ **Tu app tiene:**

- ✅ Chat real-time
- ✅ Sistema de racha (streaks)
- ✅ Admin panel completo
- ✅ Documentos legales
- ✅ Moderación
- ✅ Analytics
- ✅ Gestión de usuarios
- ✅ TODO en PRODUCCIÓN

🎉 **LISTO PARA DEPLOYAR A USUARIOS**

---

Creado: 13 de febrero de 2026  
Por: GitHub Copilot  
Para: Tanguito v2.0.0 Production Release
