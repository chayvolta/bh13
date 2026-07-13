import { createClient } from '@supabase/supabase-js';

// supabaseUrl: URL del proyecto Supabase obtenida de las variables de entorno de Vite (.env)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';

// supabaseAnonKey: Clave anónima pública para interactuar con la base de datos y autenticación
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Advertencia en consola de desarrollo si no se han configurado las claves
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️ Credenciales de Supabase no configuradas. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en tu archivo .env'
  );
}

const fallbackUrl = 'https://placeholder.supabase.co';
const fallbackKey = 'placeholder-key';

export const supabase = createClient(
  supabaseUrl || fallbackUrl,
  supabaseAnonKey || fallbackKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'implicit',
    },
  }
);

export default supabase;
