import React, { useEffect } from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { Linking } from 'react-native';
import { useAuth } from '../context/AuthContext';

// Pantallas
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import SubscriptionScreen from '../screens/SubscriptionScreen';
import {
  PaymentSuccessScreen,
  PaymentFailureScreen,
  PaymentPendingScreen,
} from '../screens/PaymentScreens';

const Stack = createNativeStackNavigator();

/**
 * ════════════════════════════════════════════════════
 * CONFIGURACIÓN DE DEEP LINKING
 * ════════════════════════════════════════════════════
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
 * AUTH STACK - Cuando NOT logged in
 * ════════════════════════════════════════════════════
 */
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ gestureEnabled: false }}
      />
    </Stack.Navigator>
  );
}

/**
 * ════════════════════════════════════════════════════
 * APP STACK - Cuando logged in
 * ════════════════════════════════════════════════════
 */
function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        animationEnabled: true,
        headerTitleStyle: { fontWeight: 'bold' },
        headerTintColor: '#FF1493',
      }}
    >
      {/* HOME - Main Discovery Screen */}
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Tanguito',
          headerStatusBarHeight: 0,
        }}
      />

      {/* SUSCRIPCIÓN */}
      <Stack.Screen
        name="SubscriptionScreen"
        component={SubscriptionScreen}
        options={{
          title: '👑 Premium',
          headerBackTitle: 'Atrás',
        }}
      />

      {/* SUSCRIPCIÓN CON DESCUENTO */}
      <Stack.Screen
        name="SubscriptionWithDiscount"
        component={SubscriptionScreen}
        options={{
          title: '🎉 Oferta Especial',
          headerBackTitle: 'Atrás',
        }}
      />

      {/* PAGO EXITOSO */}
      <Stack.Screen
        name="PaymentSuccess"
        component={PaymentSuccessScreen}
        options={{
          title: '✅ ¡Éxito!',
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />

      {/* PAGO FALLIDO */}
      <Stack.Screen
        name="PaymentFailure"
        component={PaymentFailureScreen}
        options={{
          title: '❌ Pago Rechazado',
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />

      {/* PAGO PENDIENTE */}
      <Stack.Screen
        name="PaymentPending"
        component={PaymentPendingScreen}
        options={{
          title: '⏳ Procesando...',
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
}

/**
 * ════════════════════════════════════════════════════
 * ROOT NAVIGATOR - Main Navigation Logic
 * ════════════════════════════════════════════════════
 */
function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a0a0a' }}>
        <ActivityIndicator size="large" color="#FF1493" />
      </View>
    );
  }

  return user ? <AppStack /> : <AuthStack />;
}

/**
 * ════════════════════════════════════════════════════
 * NAVIGATION CONTAINER - Main App Navigation
 * ════════════════════════════════════════════════════
 */
export default function NavigationContainer_() {
  const navigationRef = React.useRef(null);

  return (
    <NavigationContainer ref={navigationRef} linking={linking} fallback={null}>
      <RootNavigator />
    </NavigationContainer>
  );
}
