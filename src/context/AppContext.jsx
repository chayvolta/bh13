import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';

/**
 * Contexto global de la aplicación para compartir el estado del mapa, capas y selección de sitios.
 * Proporciona un "Single Source of Truth" (Única fuente de verdad) para componentes hermanos.
 */
const AppContext = createContext(null);

/**
 * AppProvider - Componente proveedor del estado global de la aplicación.
 * Gestiona estados geográficos, filtros, visibilidad de tarjetas de información y capas personalizadas.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {React.ReactNode} props.children - Componentes hijos que tendrán acceso al contexto.
 */
export const AppProvider = ({ children }) => {
  // allFeatures: Almacena todos los elementos (features) cargados desde sitios.geojson
  const [allFeatures, setAllFeatures] = useState([]);
  
  // filteredIds: Array de IDs de sitios que deben ser visibles en el mapa tras aplicar filtros
  const [filteredIds, setFilteredIds] = useState([]);
  
  // selectedId: ID del sitio histórico seleccionado actualmente
  const [selectedId, setSelectedId] = useState(null);
  
  // isCardVisible: Controla si la tarjeta detallada (DetailCard) del sitio seleccionado está expandida/visible
  const [isCardVisible, setIsCardVisible] = useState(false);
  
  // currentBasemap: ID del mapa base activo ('satellite' para satélite de Esri, 'streets' para calles de OSM)
  const [currentBasemap, setCurrentBasemap] = useState('satellite');
  
  // staticLayers: Capas de mapa fijas preestablecidas en la aplicación (ej: los 14 sitios prioritarios)
  const [staticLayers, setStaticLayers] = useState([
    { id: 'sites', name: '14 sitios prioritarios', visible: true, color: '#e11d48' },
  ]);
  
  // dynamicLayers: Capas importadas dinámicamente por el usuario (ej: desde archivos KML/KMZ locales)
  const [dynamicLayers, setDynamicLayers] = useState([]);
  
  // externalFeature: Almacena datos de un elemento geográfico que no es un sitio principal, abierto desde popups
  const [externalFeature, setExternalFeature] = useState(null);

  /**
   * layers - Memoizado que combina las capas estáticas y dinámicas.
   * Evita recalculaciones si las capas no han cambiado.
   */
  const layers = useMemo(() => [...staticLayers, ...dynamicLayers], [staticLayers, dynamicLayers]);

  /**
   * toggleLayer - Alterna la visibilidad (visible true/false) de una capa en el mapa.
   * Identifica si es dinámica (prefijo 'pvf-') o estática y actualiza el estado correspondiente.
   * 
   * @param {string} layerId - Identificador único de la capa a alternar.
   */
  const toggleLayer = useCallback((layerId) => {
    const isDynamic = layerId.startsWith('pvf-');
    
    if (isDynamic) {
      setDynamicLayers((prev) =>
        prev.map((layer) =>
          layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
        )
      );
    } else {
      setStaticLayers((prev) =>
        prev.map((layer) =>
          layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
        )
      );
    }
  }, []);

  /**
   * selectedFeature - Elemento GeoJSON completo que coincide con el ID seleccionado.
   * Memoizado para evitar búsquedas repetitivas en cada renderizado.
   */
  const selectedFeature = useMemo(() => {
    return allFeatures.find((f) => f.id === selectedId) || null;
  }, [allFeatures, selectedId]);

  /**
   * filteredFeatures - Subconjunto de elementos de allFeatures cuyos IDs están en filteredIds.
   * Utilizado para alimentar el renderizado filtrado de marcadores en el mapa.
   */
  const filteredFeatures = useMemo(() => {
    return allFeatures.filter((f) => filteredIds.includes(f.id));
  }, [allFeatures, filteredIds]);

  /**
   * selectSite - Selecciona un sitio por su ID y despliega automáticamente su tarjeta detallada.
   * 
   * @param {string|number} id - ID del sitio a seleccionar.
   */
  const selectSite = useCallback((id) => {
    setSelectedId(id);
    setIsCardVisible(true);
  }, []);

  /**
   * clearSelection - Limpia la selección de sitio activa y oculta la tarjeta detallada.
   */
  const clearSelection = useCallback(() => {
    setSelectedId(null);
    setIsCardVisible(false);
  }, []);

  /**
   * openFeatureCard - Abre una tarjeta detallada para una feature externa al GeoJSON principal.
   * 
   * @param {Object} feature - Objeto de datos geográficos externos.
   */
  const openFeatureCard = useCallback((feature) => {
    setExternalFeature(feature);
    setIsCardVisible(true);
  }, []);

  // Objeto de valores expuestos por el contexto, memoizado para prevenir re-renders innecesarios en componentes consumidores
  const value = useMemo(
    () => ({
      // Estados
      allFeatures,
      filteredFeatures,
      filteredIds,
      selectedId,
      selectedFeature,
      isCardVisible,
      currentBasemap,
      layers,
      staticLayers,
      dynamicLayers,
      externalFeature,

      // Funciones / Dispatchers
      setAllFeatures,
      setFilteredIds,
      selectSite,
      clearSelection,
      openFeatureCard,
      setExternalFeature,
      setCurrentBasemap,
      toggleLayer,
      setDynamicLayers,
    }),
    [
      allFeatures,
      filteredFeatures,
      filteredIds,
      selectedId,
      selectedFeature,
      isCardVisible,
      currentBasemap,
      layers,
      staticLayers,
      dynamicLayers,
      externalFeature,
      selectSite,
      clearSelection,
      openFeatureCard,
      toggleLayer,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

AppProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * useAppContext - Hook de utilidad para acceder al contexto global de la aplicación.
 * Implementa el principio "Fail Fast" lanzando un error si se consume fuera de un AppProvider.
 * 
 * @returns {Object} El valor del contexto global (estados y despachadores).
 * @throws {Error} Si se invoca fuera del árbol del proveedor de contexto.
 */
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext debe utilizarse dentro de un AppProvider');
  }
  return context;
}

