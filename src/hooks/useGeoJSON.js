import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { GEOJSON_URL } from '../constants';
import { pickLabel } from '../utils';

/**
 * useGeoJSON - Gancho personalizado para cargar y procesar datos geográficos de los sitios de interés.
 * Obtiene simultáneamente el archivo GeoJSON oficial y la información extendida en CSV,
 * normalizando la información geográfica y textual para consumo del mapa y listados.
 * 
 * @returns {Object} Contiene los datos procesados, estado de carga y posibles errores de red/parso.
 */
export const useGeoJSON = () => {
  // data: Lista de elementos de mapa procesados con propiedades unificadas
  const [data, setData] = useState([]);
  
  // loading: Estado de carga inicial de red
  const [loading, setLoading] = useState(true);
  
  // error: Mensajes de error en caso de fallo al consultar los recursos remotos
  const [error, setError] = useState(null);

  useEffect(() => {
    /**
     * loadData - Realiza consultas paralelas a la API del GeoJSON y del CSV complementario.
     * Mapea descripciones detalladas del CSV a sus respectivos puntos geográficos mediante IDs.
     */
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch en paralelo de ambos recursos (desactivando caché del navegador)
        const [geoResponse, csvResponse] = await Promise.all([
          fetch(GEOJSON_URL, { cache: 'no-store' }),
          fetch('/assets/info/acapulco_bahia_historica_cards_simple.csv', { cache: 'no-store' })
        ]);

        if (!geoResponse.ok) throw new Error(`Fallo al cargar GeoJSON: ${geoResponse.status}`);
        if (!csvResponse.ok) throw new Error(`Fallo al cargar CSV de información: ${csvResponse.status}`);

        const json = await geoResponse.json();
        const csvText = await csvResponse.text();

        // Parsea el CSV usando papaparse
        const parsedCsv = Papa.parse(csvText, { header: true, skipEmptyLines: true });
        
        // Mapea ID de fila CSV a su descripción detallada
        const infoMap = new Map();
        parsedCsv.data.forEach(row => {
          if (row.id) infoMap.set(Number(row.id), row.descripcion_completa);
        });

        if (!json || json.type !== 'FeatureCollection') {
          throw new Error('Formato GeoJSON inválido: no es una colección de features');
        }

        // Procesa y normaliza los elementos del GeoJSON
        const features = (json.features || [])
          .filter(
            (f) =>
              f &&
              f.geometry &&
              (f.geometry.type === 'Point' || f.geometry.type === 'MultiPoint')
          )
          .map((f, idx) => {
            const props = f.properties || {};
            const label = pickLabel(props, idx);
            const siteId = Number(props.id);
            const folder = 'Bahía Histórica';
            const description = infoMap.get(siteId) || '';

            return {
              ...f,
              id: siteId, // Asigna el ID numérico de las propiedades como el ID de la feature
              properties: {
                ...props,
                __label: label,
                __folder: folder,
                __siteNumber: idx + 1,
                __description: description
              },
            };
          });

        console.log('GeoJSON cargado exitosamente:', features.length, 'sitios.');
        setData(features);
      } catch (err) {
        console.error('Error al inicializar GeoJSON:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return { data, loading, error };
};
