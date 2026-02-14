import React from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Linking, ActivityIndicator, View } from 'react-native';

// Contexto
import { useAuth } from '../context/AuthContext';

// Pantallas
import LoginScreen from '../screens/LoginScreen';
import SubscriptionScreen from '../screens/SubscriptionScreen';
import {
  PaymentSuccessScreen,
  PaymentFailureScreen,
  PaymentPendingScreen,
} from '../screens/PaymentScreens';
import HomeScreen from '../screens/HomeScreen';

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
    'exp://',
  ],
  config: {
    screens: {
      Home: 'home',
      SubscriptionScreen: 'subscription',
      SubscriptionWithDiscount: 'subscription/:discount/:plan',
      PaymentSuccess: 'payment-success',
      PaymentFailure: 'payment-failure',
      PaymentPending: 'payment-pending',
      NotFound: '*',
    },
  },
};

/**
 * ════════════════════════════════════════════════════
 * AUTH STACK - Solo Login
 * ════════════════════════════════════════════════════
 */
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardShadowEnabled: false,
        gestureEnabled: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}

/**
 * ════════════════════════════════════════════════════
 * APP STACK - Pantallas autenticadas
 * ════════════════════════════════════════════════════
 */
function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        cardShadowEnabled: true,
        gestureEnabled: true,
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
        }}
      />

      {/* PANTALLA DE SUSCRIPCIÓN */}
      <Stack.Screen
        name="SubscriptionScreen"
        component={SubscriptionScreen}
        options={{
          title: 'Premium',
          headerBackTitle: 'Atrás',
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
          headerLeft: () => null,
          gestureEnabled: false,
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
 * NAVEGADOR RAÍZ CON LÓGICA CONDICIONAL
 * ════════════════════════════════════════════════════
 * Si user existe → AppStack, Si no → AuthStack
 */
export function NavigationStack() {
  const { user, loading } = useAuth();
  const navigationRef = React.useRef(null);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#1a1a2e',
        }}
      >
        <ActivityIndicator size="large" color="#FF1493" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} linking={linking} fallback={null}>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

export default NavigationStack;

/**
 * ════════════════════════════════════════════════════
 * HOOK PARA MANEJAR DEEP LINKS EN TIEMPO DE EJECUCIÓN
 * ════════════════════════════════════════════════════
 * Se ejecuta cuando la app ya está abierta y recibe un link
 */
export function useDeepLinkHandler(navigation: any) {
  React.useEffect(() => {
    const subscription = Linking.addEventListener('url', handleDeepLink);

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

      const parsed = url.replace(/.*?:\/\//g, '');
      const path = parsed.split('/')[0];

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
