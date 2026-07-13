import { useState, useEffect, useCallback } from 'react';

/**
 * readHashSiteId - Lee el ID del sitio histórico directamente desde el hash de la URL actual.
 * Busca patrones del tipo `#site=123`.
 * 
 * @returns {number|null} ID numérico del sitio si existe en la URL, o null si no se encuentra.
 */
function readHashSiteId() {
  const hash = (window.location.hash || '').replace('#', '');
  const match = hash.match(/site=(\d+)/);
  return match ? Number(match[1]) : null;
}

/**
 * useHashState - Gancho personalizado para gestionar el enrutamiento y estado basado en Hash (`#site=ID`).
 * Implementa enlaces profundos (*deep linking*) permitiendo que los usuarios compartan URLs que abren
 * directamente un sitio específico del mapa al cargar la página.
 * 
 * @returns {Object} Contiene el siteId actual y funciones para actualizar o limpiar el hash de la URL.
 */
export const useHashState = () => {
  // Inicializa el estado leyendo directamente el hash presente en la carga inicial de la página
  const [siteId, setSiteId] = useState(() => readHashSiteId());

  /**
   * writeHashSiteId - Escribe/actualiza el ID del sitio en el hash de la barra de direcciones del navegador.
   * Utiliza replaceState para evitar contaminar el historial del navegador con demasiados pasos de navegación.
   * 
   * @param {string|number} id - ID del sitio a fijar en la URL.
   */
  const writeHashSiteId = useCallback((id) => {
    const nextHash = `#site=${id}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, []);

  /**
   * clearHash - Remueve por completo el hash de la URL, restaurando la barra de direcciones.
   */
  const clearHash = useCallback(() => {
    if (window.location.hash) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  }, []);

  /**
   * Suscripción al evento global 'hashchange' para mantener sincronizado
   * el estado interno de React si el usuario modifica el hash manualmente
   * o si se cambia externamente.
   */
  useEffect(() => {
    const handleHashChange = () => {
      setSiteId(readHashSiteId());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return {
    siteId,
    writeHashSiteId,
    clearHash,
  };
};

