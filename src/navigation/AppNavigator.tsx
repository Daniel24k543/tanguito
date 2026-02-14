import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { auth } from './config/firebase';
import { useAuthStore } from './store/authStore';
import { authService } from './services/authService';

// Screens
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { DNIVerificationScreen } from './screens/DNIVerificationScreen';
import { EditProfileScreen } from './screens/EditProfileScreen';
import { MatchesScreen } from './screens/MatchesScreen';
import { SorteosScreen } from './screens/SorteosScreen';
import { ComunidadesScreen } from './screens/ComunidadesScreen';
import { MonedasScreen } from './screens/MonedasScreen';
import { ReferidosScreen } from './screens/ReferidosScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="RegisterScreen"
        component={RegisterScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="DNIScreen"
        component={DNIVerificationScreen}
        options={{ gestureEnabled: false }}
      />
    </Stack.Navigator>
  );
};

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#ff4458',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#f0f0f0',
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          marginTop: -4,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen
        name="Matches"
        component={MatchesScreen}
        options={{
          tabBarLabel: 'Descubre',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 20, color }}>❤️</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Sorteos"
        component={SorteosScreen}
        options={{
          tabBarLabel: 'Sorteos',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 20, color }}>🎁</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Comunidades"
        component={ComunidadesScreen}
        options={{
          tabBarLabel: 'Comunidades',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 20, color }}>👥</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Monedas"
        component={MonedasScreen}
        options={{
          tabBarLabel: 'Tienda',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 20, color }}>🪙</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Referidos"
        component={ReferidosScreen}
        options={{
          tabBarLabel: 'Referir',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 20, color }}>🔗</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Ajustes',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: 20, color }}>⚙️</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { user, setUser, isLoading, setLoading } = useAuthStore();
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (authUser) => {
      if (authUser) {
        try {
          const userData = await authService.getUser(authUser.uid);
          setUser(userData);
        } catch (error) {
          console.error('Error loading user:', error);
        }
      } else {
        setUser(null);
      }
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#ff4458" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        user.dniVerified ? (
          <MainTabNavigator />
        ) : (
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen
              name="DNIVerificationScreen"
              component={DNIVerificationScreen}
            />
            <Stack.Screen
              name="EditProfileScreen"
              component={EditProfileScreen}
            />
            <Stack.Screen
              name="MainApp"
              component={MainTabNavigator}
              options={{ gestureEnabled: false }}
            />
          </Stack.Navigator>
        )
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};

export default AppNavigator;

const { Text } = require('react-native');
