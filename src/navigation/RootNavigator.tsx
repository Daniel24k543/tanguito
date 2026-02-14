import React, { useEffect } from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Linking } from 'react-native';
import * as Notifications from 'expo-notifications';

// Pantallas
import SubscriptionScreen from '../screens/SubscriptionScreen';
import {
  PaymentSuccessScreen,
  PaymentFailureScreen,
  PaymentPendingScreen,
} from '../screens/PaymentScreens';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
// Importar más pantallas según sea necesario

const Stack = createNativeStackNavigator();

/**
 * ════════════════════════════════════════════════════
 * CONFIGURACIÓN DE DEEP LINKING
 * ════════════════════════════════════════════════════
 * Mapear URLs profundas a rutas de la app
 */
const linking: LinkingOptions<any> = {
  prefixes: [
    'tanguito://',
    'https://tanguito.app/',
    'https://*.tanguito.app/',
    // Para desarrollo local (si es necesario)
    'exp://',
  ],
  config: {
    screens: {
      // Inicio
      Home: 'home',
      Profile: 'profile/:userId',

      // Pantallas de suscripción
      SubscriptionScreen: 'subscription',
      SubscriptionWithDiscount: 'subscription/:discount/:plan',

      // Pantallas de pago (Deep links desde Mercado Pago)
      PaymentSuccess: 'payment-success',
      PaymentFailure: 'payment-failure',
      PaymentPending: 'payment-pending',

      // Fallback (rutas no especificadas van a Home)
      NotFound: '*',
    },
  },
};

/**
 * ════════════════════════════════════════════════════
 * HOOK PARA MANEJAR DEEP LINKS EN TIEMPO DE EJECUCIÓN
 * ════════════════════════════════════════════════════
 * Se ejecuta cuando la app ya está abierta y recibe un link
 */
export function useDeepLinkHandler(navigation: any) {
  useEffect(() => {
    // Escuchar eventos de deep links
    const subscription = Linking.addEventListener('url', handleDeepLink);

    // Manejar link que abrió la app
    Linking.getInitialURL().then((url) => {
      if (url != null) {
        handleDeepLinkUrl(url);
      }
    });

    return () => {
      subscription.remove();
    };

    function handleDeepLink({ url }: { url: string }) {
      handleDeepLinkUrl(url);
    }

    function handleDeepLinkUrl(url: string) {
      console.log('[Deep Link] URL recibida:', url);

      // Parsear URL
      const parsed = url.replace(/.*?:\/\//g, '');
      const path = parsed.split('/')[0];

      // Navegar según la ruta
      if (path === 'payment-success') {
        console.log('[Deep Link] Navegando a PaymentSuccess');
        navigation.navigate('PaymentSuccess');
      } else if (path === 'payment-failure') {
        console.log('[Deep Link] Navegando a PaymentFailure');
        navigation.navigate('PaymentFailure');
      } else if (path === 'payment-pending') {
        console.log('[Deep Link] Navegando a PaymentPending');
        navigation.navigate('PaymentPending');
      } else if (path === 'subscription') {
        console.log('[Deep Link] Navegando a SubscriptionScreen');
        navigation.navigate('SubscriptionScreen');
      }
    }
  }, [navigation]);
}

/**
 * ════════════════════════════════════════════════════
 * NAVEGADOR RAÍZ
 * ════════════════════════════════════════════════════
 * Contiene todas las rutas de la aplicación
 */
export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        animationEnabled: true,
        cardShadowEnabled: true,
        gestureEnabled: true,
        gestureResponseDistance: 50,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerTintColor: '#FF1493',
      }}
    >
      {/* PANTALLA DE INICIO */}
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Tanguito',
          headerStatusBarHeight: 0,
          headerTitleAllowFontScaling: false,
        }}
      />

      {/* PANTALLA DE PERFIL */}
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Mi Perfil',
          headerBackTitle: 'Atrás',
        }}
      />

      {/* PANTALLA DE SUSCRIPCIÓN */}
      <Stack.Screen
        name="SubscriptionScreen"
        component={SubscriptionScreen}
        options={{
          title: 'Premium',
          headerBackTitle: 'Atrás',
          animationEnabled: true,
        }}
      />

      {/* PANTALLA DE SUSCRIPCIÓN CON DESCUENTO */}
      <Stack.Screen
        name="SubscriptionWithDiscount"
        component={SubscriptionScreen}
        options={{
          title: 'Oferta Especial',
          headerBackTitle: 'Atrás',
        }}
      />

      {/* PANTALLA DE ÉXITO DE PAGO */}
      <Stack.Screen
        name="PaymentSuccess"
        component={PaymentSuccessScreen}
        options={{
          title: '¡Éxito!',
          headerBackTitle: '',
          headerLeft: () => null, // No mostrar botón atrás
          gestureEnabled: false,  // No permitir gesture para atrás
        }}
      />

      {/* PANTALLA DE FALLO DE PAGO */}
      <Stack.Screen
        name="PaymentFailure"
        component={PaymentFailureScreen}
        options={{
          title: 'Pago Rechazado',
          headerBackTitle: '',
          gestureEnabled: false,
        }}
      />

      {/* PANTALLA DE PAGO PENDIENTE */}
      <Stack.Screen
        name="PaymentPending"
        component={PaymentPendingScreen}
        options={{
          title: 'Procesando...',
          headerBackTitle: '',
          gestureEnabled: false,
          headerLeft: () => null,
        }}
      />
    </Stack.Navigator>
  );
}

/**
 * ════════════════════════════════════════════════════
 * CONTENEDOR DE NAVEGACIÓN PRINCIPAL
 * ════════════════════════════════════════════════════
 * Envuelve toda la navegación con soporte para deep links
 */
export function NavigationStack() {
  const navigationRef = React.useRef(null);

  /**
   * Manejador de deep links
   * Se ejecuta cuando NavigationContainer detecta un URL change
   */
  const handleDeepLink = (state: any) => {
    console.log('[Navigation] State cambió:', state);
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      linking={linking}
      fallback={null}
      onStateChange={handleDeepLink}
    >
      <RootNavigator />
    </NavigationContainer>
  );
}

/**
 * ════════════════════════════════════════════════════
 * USO EN APP.TSX
 * ════════════════════════════════════════════════════
 * 
 * import { NavigationStack, useDeepLinkHandler } from './src/navigation/RootNavigator';
 * 
 * export default function App() {
 *   return (
 *     <AuthProvider>
 *       <NavigationStack />
 *     </AuthProvider>
 *   );
 * }
 */

/**
 * ════════════════════════════════════════════════════
 * NOTAS IMPORTANTES PARA PRODUCCIÓN
 * ════════════════════════════════════════════════════
 * 
 * 1. DEEP LINKING EN iOS:
 *    - Configurar en app.json: scheme: 'tanguito'
 *    - App Links automáticamente para entitlements
 * 
 * 2. DEEP LINKING EN Android:
 *    - Configurar intent filters en app.json
 *    - Para https://tanguito.app necesita:
 *      a) Verificación de dominio (Digital Asset Links)
 *      b) Archivo .wellknown/assetlinks.json
 * 
 * 3. MERCADO PAGO DEEP LINKS:
 *    - Configurar URLs de retorno en MP Dashboard:
 *      - Éxito: tanguito://payment-success
 *      - Fallo: tanguito://payment-failure
 *      - Pendiente: tanguito://payment-pending
 * 
 * 4. TESTING DE DEEP LINKS:
 *    
 *    iOS (desde terminal):
 *    xcrun simctl openurl booted "tanguito://payment-success"
 *    
 *    Android (desde terminal):
 *    adb shell am start -W -a android.intent.action.VIEW \
 *      -d "tanguito://payment-success" com.tanguito.app
 * 
 * 5. CERTIFICADOS & DOMINIOS:
 *    - Para producción, tanguito.app debe tener certificado SSL válido
 *    - Para iOS: Agregar Associated Domains en entitlements
 *    - Para Android: Generar Digital Asset Links y alojar en .well-known/
 */
