import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

/**
 * useCheckins - Gancho personalizado para gestionar el historial de visitas (check-ins) del usuario.
 * Interactúa con la base de datos Supabase para consultar, validar e insertar visitas de sitios históricos.
 * 
 * @returns {Object} Un objeto con los estados de visitas y la función para hacer check-in.
 */
export const useCheckins = () => {
  const { user } = useAuth();
  
  // checkins: Lista de registros de visitas del usuario actual
  const [checkins, setCheckins] = useState([]);
  
  // loading: Estado de carga durante las consultas a base de datos
  const [loading, setLoading] = useState(false);
  
  // error: Almacena mensajes de error durante las operaciones de base de datos
  const [error, setError] = useState(null);

  /**
   * fetchCheckins - Obtiene todos los check-ins registrados para el usuario actual.
   * Se ordena por fecha de creación de forma descendente (los más recientes primero).
   */
  const fetchCheckins = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('checkins')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCheckins(data || []);
    } catch (err) {
      console.error('Error al obtener los check-ins:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * Efecto para cargar automáticamente el historial de check-ins
   * cada vez que cambie o se verifique el usuario logueado.
   */
  useEffect(() => {
    fetchCheckins();
  }, [fetchCheckins]);

  /**
   * hasVisited - Evalúa si un sitio histórico específico ya fue visitado por el usuario.
   * 
   * @param {string|number} siteId - ID del sitio a verificar.
   * @returns {boolean} True si ya se registró una visita en este sitio.
   */
  const hasVisited = useCallback(
    (siteId) => {
      return checkins.some((c) => c.site_id === siteId);
    },
    [checkins]
  );

  // visitedSiteIds: Array simple con los IDs de todos los sitios visitados por el usuario
  const visitedSiteIds = checkins.map((c) => c.site_id);

  /**
   * checkin - Inserta un nuevo registro de visita para el usuario actual.
   * Suma puntos de gamificación (15 puntos si se valida por código QR, 10 en caso contrario).
   * 
   * @param {string|number} siteId - ID único del sitio histórico.
   * @param {string} siteName - Nombre descriptivo del sitio.
   * @param {string|null} photoUrl - Enlace a la foto cargada por el usuario (opcional).
   * @param {boolean} qrValidated - Bandera que indica si la visita se validó escaneando el QR del sitio.
   * @returns {Promise<Object>} El objeto de registro de check-in creado.
   */
  const checkin = useCallback(
    async (siteId, siteName, photoUrl = null, qrValidated = false) => {
      if (!user) {
        throw new Error('Debes iniciar sesión para hacer check-in');
      }

      // Evitar duplicidades de check-ins en el mismo sitio
      if (hasVisited(siteId)) {
        throw new Error('Ya visitaste este sitio');
      }

      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase
          .from('checkins')
          .insert({
            user_id: user.id,
            site_id: siteId,
            site_name: siteName,
            photo_url: photoUrl,
            qr_validated: qrValidated,
            points_earned: qrValidated ? 15 : 10, // Bonificación especial por QR
          })
          .select()
          .single();

        if (error) throw error;

        // Añadir el nuevo check-in al inicio del estado local
        setCheckins((prev) => [data, ...prev]);
        
        return data;
      } catch (err) {
        console.error('Error al registrar check-in:', err);
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user, hasVisited]
  );

  return {
    checkins,
    visitedSiteIds,
    loading,
    error,
    checkin,
    hasVisited,
    refetch: fetchCheckins,
  };
};

export default useCheckins;
