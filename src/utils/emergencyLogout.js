import { supabase } from '../lib/supabase';

/**
 * emergencyLogout - Función utilitaria de emergencia para forzar el cierre de sesión.
 * Cierra la sesión en Supabase Auth, limpia localStorage/sessionStorage para eliminar tokens residuales
 * y recarga la página. Expuesta también en el objeto global `window` para depuración desde la consola del navegador.
 */
export async function emergencyLogout() {
  console.log('🚨 Cerrando sesión de emergencia...');
  
  // Cerrar sesión en Supabase
  await supabase.auth.signOut();
  
  // Limpiar toda la persistencia local
  localStorage.clear();
  
  // Limpiar almacenamiento de sesión
  sessionStorage.clear();
  
  console.log('✅ Sesión cerrada y almacenamiento limpio.');
  console.log('👉 Recargando la página...');
  
  // Recarga automática después de 1 segundo
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}

// Hace la función disponible globalmente en la consola del navegador
window.emergencyLogout = emergencyLogout;
