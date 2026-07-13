import { useState, useEffect } from 'react';

// PVF_LAYERS: Definición de metadatos de las capas adicionales de apoyo (PVF) a cargar en el mapa.
// Especifica archivo fuente, nombre en interfaz, tipo de geometría, íconos y comportamiento inicial.
const PVF_LAYERS = [
  {
    filename: 'Ruta',
    name: 'Ruta peatonal',
    type: 'Lines',
    description: 'Recorrido sugerido entre los sitios prioritarios',
    color: '#f59e0b',
    visible: false,
    sortKey: '0-Ruta',
  },
  {
    filename: 'Playas',
    name: 'Playas cercanas',
    type: 'Points',
    description: 'Referencias costeras cercanas al circuito',
    color: '#0284c7',
    icon: '/assets/Playas.svg',
    visible: false,
    sortKey: '1-Playas',
  },
  {
    filename: 'estacionamientos',
    name: 'Estacionamientos',
    type: 'Points',
    description: 'Apoyo de movilidad para llegar al circuito',
    color: '#334155',
    icon: '/assets/estacionamiento.svg',
    visible: false,
    sortKey: '2-Estacionamientos',
  },
  {
    filename: 'Sanitarios',
    name: 'Sanitarios',
    type: 'Points',
    description: 'Servicios públicos de apoyo al visitante',
    color: '#16a34a',
    icon: '/assets/wc.svg',
    visible: false,
    sortKey: '3-Sanitarios',
  },
];

/**
 * useLayerData - Gancho personalizado para cargar capas geográficas de apoyo (KML convertidos a GeoJSON).
 * Estas capas no abren tarjetas de detalle completas (DetailCard), sino que sirven como
 * marcadores de referencia (Sanitarios, Estacionamientos, Playas) o trayectorias de línea (Rutas).
 * 
 * @returns {Object} Capas cargadas, estado de carga y posibles errores de red.
 */
export const useLayerData = () => {
  // layers: Colección de capas cargadas exitosamente con sus propiedades y estado de visibilidad
  const [layers, setLayers] = useState([]);
  
  // loading: Estado de carga mientras se consultan los ficheros GeoJSON de la carpeta public
  const [loading, setLoading] = useState(true);
  
  // error: Almacena errores críticos surgidos al consultar los GeoJSON de apoyo
  const [error, setError] = useState(null);

  useEffect(() => {
    /**
     * loadLayers - Itera sobre las capas predefinidas en PVF_LAYERS y realiza peticiones
     * fetch asíncronas para verificar su existencia y cargarlas.
     */
    const loadLayers = async () => {
      try {
        setLoading(true);
        setError(null);

        const loadedLayers = [];

        for (const layer of PVF_LAYERS) {
          try {
            const path = `/data/PVF/${layer.filename}.geojson`;
            const response = await fetch(path);

            if (response.ok) {
              loadedLayers.push({
                ...layer,
                id: `pvf-${layer.filename.toLowerCase()}`, // Genera un identificador único con prefijo
                path,
              });
            }
          } catch (err) {
            console.warn(`No se pudo cargar la capa PVF: ${layer.filename}`, err);
          }
        }

        // Ordena las capas usando la clave sortKey para consistencia visual en la leyenda
        loadedLayers.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
        setLayers(loadedLayers);
      } catch (err) {
        console.error('Error al cargar capas secundarias:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadLayers();
  }, []);

  return { layers, loading, error };
};
