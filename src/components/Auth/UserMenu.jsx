import { memo, useState } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../../context/AuthContext';

/**
 * UserMenu - Componente de UI memoizado que se muestra en la cabecera cuando el usuario está autenticado.
 * Muestra el nombre de pantalla, los puntos acumulados y un menú desplegable
 * con enlaces para abrir el perfil, ver medallas y cerrar sesión.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {Function} [props.onOpenProfile] - Callback opcional para abrir el modal de perfil de usuario.
 */
const UserMenu = memo(({ onOpenProfile }) => {
  const { user, profile, isAuthenticated, signOut, loading } = useAuth();
  
  // isOpen: Estado local que controla si el menú desplegable está abierto
  const [isOpen, setIsOpen] = useState(false);

  // Muestra un esqueleto de carga rápido si la autenticación se está verificando
  if (loading) {
    return (
      <div className="w-8 h-8 rounded-full bg-gray-300 animate-pulse border border-gray-400 opacity-50" title="Cargando usuario..." />
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const displayName = profile?.display_name || user?.email?.split('@')[0] || 'Usuario';
  const initials = displayName.slice(0, 2).toUpperCase();
  const points = profile?.total_points || 0;

  /**
   * handleSignOut - Ejecuta la callback de cerrado de sesión en Supabase y cierra el dropdown local.
   */
  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    }
  };

  return (
    <div className="relative">
      {/* Botón de avatar flotante */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-black/5 transition"
        aria-label="Menú de usuario"
      >
        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shadow-sm">
          {initials}
        </div>
        <div className="flex flex-col items-start">
          <span className="text-gray-900 text-sm font-medium leading-tight">
            {displayName}
          </span>
          <span className="text-gray-600 text-xs leading-tight">
            {points} pts
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Menú Desplegable (Dropdown) */}
      {isOpen && (
        <>
          {/* Backdrop invisible para cerrar al hacer clic fuera */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Menú flotante */}
          <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-[1000]">
            {/* Cabecera del Menú con datos de la cuenta */}
            <div className="px-4 py-2 border-b border-gray-100 relative">
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition"
                aria-label="Cerrar menú"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <p className="text-sm font-medium text-gray-900">{displayName}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>

            {/* Enlace: Abrir Perfil */}
            <button
              onClick={() => {
                onOpenProfile?.();
                setIsOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <span>👤</span>
              Mi Perfil
            </button>

            {/* Enlace: Mostrar Medallas */}
            <button
              onClick={() => {
                onOpenProfile?.();
                setIsOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <span>🏆</span>
              Mis Badges ({profile?.badges?.length || 0})
            </button>

            <hr className="my-1 border-gray-100" />

            {/* Enlace: Cerrar Sesión */}
            <button
              onClick={handleSignOut}
              className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <span>🚪</span>
              Cerrar Sesión
            </button>
          </div>
        </>
      )}
    </div>
  );
});

UserMenu.displayName = 'UserMenu';

UserMenu.propTypes = {
  onOpenProfile: PropTypes.func,
};

export default UserMenu;
