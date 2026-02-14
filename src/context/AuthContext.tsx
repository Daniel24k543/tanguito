import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase, Profile } from '../services/supabaseClient';

/**
 * ════════════════════════════════════════════════════
 * AUTH CONTEXT
 * ════════════════════════════════════════════════════
 * Maneja autenticación y perfil del usuario con Supabase
 * CERO FIREBASE
 */

interface AuthContextType {
  user: any;
  userProfile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  loadUserProfile: (userId: string) => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Provider del contexto de autenticación
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Inicializar sesión al cargar la app
   */
  useEffect(() => {
    initializeAuth();
  }, []);

  /**
   * Escuchar cambios de autenticación
   */
  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('[Auth] Estado cambió:', event);

        if (session?.user) {
          setUser(session.user);
          await loadUserProfile(session.user.id);
        } else {
          setUser(null);
          setUserProfile(null);
        }
      }
    );

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  /**
   * Inicializar autenticación (restaurar sesión)
   */
  const initializeAuth = async () => {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) throw error;

      if (session?.user) {
        setUser(session.user);
        await loadUserProfile(session.user.id);
      }
    } catch (error) {
      console.error('[Auth] Error inicializando:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Registrar usuario
   */
  const signUp = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      // Crear perfil automáticamente
      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            email,
            display_name: email.split('@')[0],
            coins_balance: 100, // Bonus inicial
            is_premium: false,
            failed_login_attempts: 0,
            referral_code: generateReferralCode(),
          });

        if (profileError) throw profileError;
      }

      return true;
    } catch (error: any) {
      console.error('[Auth] Error en signUp:', error);
      Alert.alert('Error', error?.message || 'No se pudo registrar');
      return false;
    }
  };

  /**
   * Iniciar sesión
   */
  const signIn = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session?.user) {
        setUser(data.session.user);
        await loadUserProfile(data.session.user.id);
      }

      return true;
    } catch (error: any) {
      console.error('[Auth] Error en signIn:', error);
      Alert.alert('Error', error?.message || 'Credenciales incorrectas');
      return false;
    }
  };

  /**
   * Cerrar sesión
   */
  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setUser(null);
      setUserProfile(null);
    } catch (error: any) {
      console.error('[Auth] Error en signOut:', error);
      Alert.alert('Error', 'No se pudo cerrar sesión');
    }
  };

  /**
   * Cargar perfil del usuario
   */
  const loadUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      setUserProfile(data);
    } catch (error) {
      console.warn('[Auth] Error cargando perfil:', error);
    }
  };

  /**
   * Actualizar perfil del usuario
   */
  const updateProfile = async (updates: Partial<Profile>): Promise<boolean> => {
    try {
      if (!user?.id) return false;

      const { error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      // Recargar perfil
      await loadUserProfile(user.id);
      return true;
    } catch (error: any) {
      console.error('[Auth] Error actualizando perfil:', error);
      Alert.alert('Error', 'No se pudo actualizar el perfil');
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        signUp,
        signIn,
        signOut,
        loadUserProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook para usar el contexto de autenticación
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}

/**
 * Helper: Generar código referral único
 */
function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}
