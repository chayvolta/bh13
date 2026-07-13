import { memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Header - Componente cabecera de la aplicación web.
 * Muestra el logotipo, el título del geoportal, un mensaje de estado dinámico y
 * aloja el menú de autenticación del usuario.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {string} props.statusText - Mensaje de estado dinámico (ej: número de sitios cargados).
 * @param {React.ReactNode} [props.authSlot] - Espacio reservado para renderizar el UserMenu o botón de login.
 */
const Header = memo(({ statusText, authSlot }) => {
  return (
    <header className="relative z-50 flex h-20 items-center justify-between border-b border-white/10 bg-stone-950/90 px-5 text-white shadow-2xl backdrop-blur-xl max-md:h-[6.5rem] max-md:px-3">
      {/* Logotipo y Títulos */}
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary via-tertiary to-secondary font-black text-stone-950 shadow-[0_14px_40px_rgba(250,94,89,0.35)]">
          14
        </div>
        <div>
          <div className="text-lg font-black tracking-tight">
            Acapulco Historico
          </div>
          <div className="text-xs font-medium uppercase tracking-[0.22em] text-secondary/75">
            Geoportal PVF
          </div>
        </div>
      </div>

      {/* Espacio del Estado de Carga y Acceso de Usuario */}
      <div className="flex items-center gap-3">
        <span className="hidden rounded-full border border-secondary/25 bg-secondary/10 px-3 py-2 text-xs font-bold text-secondary sm:inline-block">
          {statusText}
        </span>
        {authSlot}
      </div>
    </header>
  );
});

Header.displayName = 'Header';

Header.propTypes = {
  statusText: PropTypes.string.isRequired,
  authSlot: PropTypes.node,
};

export default Header;
