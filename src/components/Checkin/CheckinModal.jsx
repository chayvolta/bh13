import { useState, memo } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../../context/AuthContext';
import { useCheckins } from '../../hooks/useCheckins';

/**
 * CheckinModal - Componente modal memoizado que permite al usuario registrar una visita (hacer "check-in")
 * en un sitio histórico de Acapulco. Registra la visita en Supabase si el usuario está autenticado,
 * otorgándole 10 puntos, o redirige al modal de login si no ha iniciado sesión.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {boolean} props.isOpen - Bandera que controla si el modal de check-in está abierto.
 * @param {Function} props.onClose - Callback disparada para cerrar el modal.
 * @param {Object} props.feature - Objeto GeoJSON que representa el hito histórico activo.
 * @param {Function} [props.onLoginRequired] - Callback opcional para disparar el flujo de inicio de sesión si es requerido.
 */
const CheckinModal = memo(({ isOpen, onClose, feature, onLoginRequired }) => {
  const { isAuthenticated } = useAuth();
  const { checkin, hasVisited, loading } = useCheckins();
  
  // success: Estado local para indicar si el check-in se guardó exitosamente
  const [success, setSuccess] = useState(false);
  
  // error: Captura y muestra errores de red o base de datos locales
  const [error, setError] = useState(null);

  if (!isOpen || !feature) return null;

  const siteName = feature.properties.__label;
  const siteId = feature.id;
  
  // alreadyVisited: Bandera que comprueba en caché si el usuario ya ha registrado este sitio anteriormente
  const alreadyVisited = hasVisited(siteId);

  /**
   * handleCheckin - Ejecuta el registro del check-in, validando primero si el usuario está autenticado.
   */
  const handleCheckin = async () => {
    if (!isAuthenticated) {
      onLoginRequired?.();
      return;
    }

    try {
      setError(null);
      await checkin(siteId, siteName);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    }
  };

  /**
   * handleClose - Cierra el modal y restablece todos los estados locales de error/éxito.
   */
  const handleClose = () => {
    setSuccess(false);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Fondo translúcido (Backdrop) */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Ventana Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 animate-in fade-in zoom-in duration-200">
        {/* Botón de cerrado */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition text-gray-500"
          aria-label="Cerrar"
        >
          ✕
        </button>

        {success ? (
          // Vista de Éxito (Success State)
          <div className="text-center py-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-5xl">🎉</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              ¡Check-in Exitoso!
            </h3>
            <p className="text-gray-600 mb-4">
              Has registrado tu visita a <strong>{siteName}</strong>
            </p>
            <div className="flex items-center justify-center gap-2 text-lg font-bold text-primary">
              <span>+10</span>
              <span className="text-sm font-normal text-gray-500">puntos</span>
            </div>
            <button
              onClick={handleClose}
              className="mt-6 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition"
            >
              ¡Genial!
            </button>
          </div>
        ) : alreadyVisited ? (
          // Vista de ya visitado (Already Visited State)
          <div className="text-center py-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-5xl">✅</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Ya Visitaste Este Sitio
            </h3>
            <p className="text-gray-600 mb-4">
              Registraste tu visita a <strong>{siteName}</strong> anteriormente.
            </p>
            <button
              onClick={handleClose}
              className="mt-4 px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              Cerrar
            </button>
          </div>
        ) : (
          // Vista de Confirmación de Check-in (Check-in Prompt)
          <div className="text-center py-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-5xl">📍</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              ¿Estás en {siteName}?
            </h3>
            <p className="text-gray-600 mb-4">
              Confirma tu visita y gana <strong>10 puntos</strong>.
            </p>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-2.5 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleCheckin}
                disabled={loading}
                className="flex-1 py-2.5 px-4 bg-primary text-white rounded-lg hover:bg-primary-light transition disabled:opacity-50"
              >
                {loading ? 'Guardando...' : 'Hacer Check-in'}
              </button>
            </div>

            {!isAuthenticated && (
              <p className="mt-4 text-xs text-gray-500">
                Necesitas iniciar sesión para registrar tu visita
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

CheckinModal.displayName = 'CheckinModal';

CheckinModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  feature: PropTypes.object,
  onLoginRequired: PropTypes.func,
};

export default CheckinModal;
