import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { supabase } from '../lib/supabase';

/**
 * Contexto global de autenticación de la aplicación.
 * Permite acceder a los datos del usuario logueado en Supabase, su perfil y las funciones de sesión.
 */
const AuthContext = createContext(null);

/**
 * AuthProvider - Componente proveedor del estado de autenticación.
 * Gestiona el ciclo de vida del usuario con Supabase Auth y sincroniza la tabla 'profiles'.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {React.ReactNode} props.children - Componentes hijos.
 */
export const AuthProvider = ({ children }) => {
  // user: Datos del usuario activo provistos directamente por Supabase Auth (ej: email, id, metadata)
  const [user, setUser] = useState(null);
  
  // profile: Datos adicionales cargados de la tabla 'profiles' (ej: nombre de pantalla, puntos, insignias)
  const [profile, setProfile] = useState(null);
  
  // loading: Estado booleano para retrasar el renderizado de la UI mientras se verifica la sesión inicial
  const [loading, setLoading] = useState(true);
  
  // error: Almacena mensajes de error surgidos durante el registro, login o logout
  const [error, setError] = useState(null);

  /**
   * fetchProfile - Obtiene el perfil complementario del usuario desde la base de datos de Supabase.
   * 
   * @param {string} userId - ID único del usuario a consultar.
   */
  const fetchProfile = useCallback(async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      // PGRST116 es el código de error de Supabase para "cero registros devueltos".
      // Lo ignoramos aquí por si el perfil aún se está creando.
      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setProfile(data);
    } catch (err) {
      console.error('Error al obtener el perfil del usuario:', err);
    }
  }, []);

  /**
   * Inicialización del estado de autenticación.
   * Verifica la sesión persistente al cargar la app y se suscribe a cambios de sesión (login/logout).
   */
  useEffect(() => {
    const initAuth = async () => {
      try {
        const hash = window.location.hash.substring(1);
        const queryString = window.location.search;

        const params = new URLSearchParams(hash);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');
        
        // También verificar si hay un code en la query string (PKCE flow)
        const queryParams = new URLSearchParams(queryString);
        const code = queryParams.get('code');

        if (accessToken) {
          // Establecer la sesión con los tokens del OAuth redirect
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken || '',
          });
          if (!error && data?.session?.user) {
            setUser(data.session.user);
            await fetchProfile(data.session.user.id);
          }
          window.history.replaceState(null, '', window.location.pathname);
        } else if (code) {
          // Intercambiar código PKCE por sesión
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (!error && data?.session?.user) {
            setUser(data.session.user);
            await fetchProfile(data.session.user.id);
          }
          window.history.replaceState(null, '', window.location.pathname);
        } else {
          // Obtener sesión activa almacenada en localStorage/cookies
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            setUser(session.user);
            await fetchProfile(session.user.id);
          }
        }
      } catch (err) {
        // Ignorar errores de abort (ocurren al navegar durante una solicitud)
        if (err?.name !== 'AbortError') {
          console.error('Error al inicializar la sesión:', err);
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Timeout de seguridad: Forzar 'loading' a falso después de 2 segundos
    // para evitar que la UI se quede congelada en caso de fallos de red con Supabase
    const safetyTimeout = setTimeout(() => {
      setLoading(false);
    }, 2000);

    // Escucha eventos de autenticación de Supabase (SIGNED_IN, SIGNED_OUT, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false); // Detener el loading ante cualquier cambio de estado
      }
    );

    return () => {
      subscription.unsubscribe();
      clearTimeout(safetyTimeout);
    };
  }, [fetchProfile]);

  /**
   * signUp - Registra un nuevo usuario con correo, contraseña y nombre en Supabase.
   * Crea adicionalmente un registro en la tabla de perfiles ('profiles') para gamificación.
   * 
   * @param {string} email - Correo electrónico.
   * @param {string} password - Contraseña.
   * @param {string} displayName - Nombre de pantalla que desea el usuario.
   */
  const signUp = useCallback(async (email, password, displayName = '') => {
    setError(null);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
          },
        },
      });

      if (error) throw error;

      // Crear el perfil correspondiente tras el registro
      if (data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          display_name: displayName || email.split('@')[0],
          total_points: 0,
          badges: [],
        });
      }

      return data;
    } catch (err) {
      console.error('Error de registro:', err);
      // Mensaje amigable para límites de tasa (rate limiting) comunes en Supabase (status 429)
      if (err.message?.includes('Rate limit') || err.status === 429) {
        setError('Límite de envíos excedido. Por favor espera unos minutos antes de intentar registrarte de nuevo.');
      } else {
        setError(err.message);
      }
      throw err;
    }
  }, []);

  /**
   * signIn - Inicia sesión usando credenciales de correo y contraseña.
   * 
   * @param {string} email - Correo electrónico.
   * @param {string} password - Contraseña.
   */
  const signIn = useCallback(async (email, password) => {
    setError(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  /**
   * signOut - Cierra la sesión activa del usuario y limpia los estados globales correspondientes.
   */
  const signOut = useCallback(async () => {
    setError(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      setProfile(null);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  /**
   * signInWithGoogle - Inicia sesión utilizando el proveedor OAuth de Google en Supabase.
   */
  const signInWithGoogle = useCallback(async () => {
    setError(null);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          skipBrowserRedirect: true,
        },
      });
      if (error) throw error;
      // Forzar redirección en la misma ventana (evita popups)
      if (data?.url) {
        window.location.href = data.url;
      }
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Memoriza los valores expuestos del contexto para evitar renderizados redundantes
  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      error,
      isAuthenticated: !!user,
      signUp,
      signIn,
      signOut,
      signInWithGoogle,
    }),
    [user, profile, loading, error, signUp, signIn, signOut, signInWithGoogle]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * useAuth - Hook de utilidad para consumir el estado de autenticación.
 * 
 * @returns {Object} El estado y métodos de sesión de Supabase Auth.
 * @throws {Error} Si se usa fuera del árbol de AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }
  return context;
}
