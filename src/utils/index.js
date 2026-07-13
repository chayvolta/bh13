/**
 * Funciones de utilidad general para la aplicación Geoportal.
 * Agrupa formateadores, procesadores de texto y utilidades de geometría espacial.
 */

/**
 * escapeHtml - Escapa caracteres especiales de HTML para prevenir ataques de Scripting entre Sitios (XSS).
 * 
 * @param {string} str - Cadena de texto a escapar.
 * @returns {string} Cadena sanitizada.
 */
export const escapeHtml = (str) => {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
};

/**
 * groupBy - Agrupa elementos de un array con base en una función que define la clave.
 * 
 * @param {Array} arr - Colección a agrupar.
 * @param {Function} keyFn - Función callback que recibe el elemento y devuelve la clave de agrupación.
 * @returns {Object} Un objeto cuyas llaves son las agrupaciones y los valores son los sub-arrays de elementos.
 */
export const groupBy = (arr, keyFn) => {
  return arr.reduce((acc, item) => {
    const key = keyFn(item);
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
};

/**
 * pickLabel - Selecciona recursivamente el nombre o etiqueta disponible en las propiedades de una feature GeoJSON.
 * Busca coincidencias comunes en diferentes convenciones de capitalización (Nombre, name, etc.).
 * 
 * @param {Object} props - Propiedades de la feature geográfica.
 * @param {number} idx - Índice alternativo en caso de no encontrarse ninguna etiqueta válida.
 * @returns {string} Nombre o etiqueta final del elemento.
 */
export const pickLabel = (props, idx) => {
  const candidates = [
    props.Nombre,
    props.name,
    props.NOMBRE,
    props.Name,
    props.title,
  ]
    .filter(Boolean)
    .map((v) => String(v).trim())
    .filter((v) => v.length > 0);

  return candidates[0] || `Sitio ${idx + 1}`;
};

/**
 * getFirstCoord2D - Extrae la primera coordenada de tipo [longitud, latitud] de una geometría GeoJSON (Point o MultiPoint).
 * 
 * @param {Object} geom - Objeto de geometría GeoJSON.
 * @returns {Array|null} Array [lon, lat] limpio de tipo numérico, o null si la geometría es inválida.
 */
export const getFirstCoord2D = (geom) => {
  if (!geom) return null;

  const clean = (c) => (Array.isArray(c) ? [Number(c[0]), Number(c[1])] : null);

  if (geom.type === 'Point') return clean(geom.coordinates);
  if (geom.type === 'MultiPoint') return clean(geom.coordinates?.[0]);

  return null;
};

/**
 * getAllCoords - Extrae recursivamente todas las coordenadas en formato [longitud, latitud]
 * aplanando la estructura dependiendo del tipo de geometría (Puntos, Líneas, Polígonos y sus tipos Multi).
 * 
 * @param {Object} geom - Objeto de geometría GeoJSON.
 * @returns {Array[]} Array conteniendo múltiples arrays de coordenadas [lon, lat].
 */
export const getAllCoords = (geom) => {
  if (!geom || !geom.coordinates) return [];
  const { type, coordinates } = geom;

  const flatten = (arr, depth) => {
    return arr.flat(depth).filter((c) => Array.isArray(c) && typeof c[0] === 'number');
  };

  if (type === 'Point') return [coordinates];
  if (type === 'LineString' || type === 'MultiPoint') return flatten(coordinates, 0);
  if (type === 'Polygon' || type === 'MultiLineString') return flatten(coordinates, 1);
  if (type === 'MultiPolygon') return flatten(coordinates, 2);

  return [];
};

/**
 * getBounds - Calcula los límites máximos y mínimos (Bounding Box) a partir de una lista de coordenadas.
 * Utilizado para centrar la cámara del mapa abarcando todos los puntos seleccionados.
 * 
 * @param {Array[]} coords - Array conteniendo listas de coordenadas [lon, lat].
 * @returns {Array[]|null} Array de límites [[minLon, minLat], [maxLon, maxLat]] o null si el array es vacío.
 */
export const getBounds = (coords) => {
  if (!coords || coords.length === 0) return null;

  let minX = coords[0][0],
    minY = coords[0][1],
    maxX = coords[0][0],
    maxY = coords[0][1];

  for (const [x, y] of coords) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }

  return [
    [minX, minY],
    [maxX, maxY],
  ];
};

/**
 * getPlaceholderImage - Genera una URL de imagen aleatoria (utilizando Lorem Picsum) basada en una semilla de texto.
 * Asegura consistencia al devolver la misma imagen para la misma semilla de texto.
 * 
 * @param {string} seed - Semilla generadora (normalmente el nombre del sitio).
 * @param {string} [size='400/300'] - Dimensiones deseadas en formato ancho/alto.
 * @param {number} [salt=0] - Variación numérica para cambiar la imagen asociada a la misma semilla.
 * @returns {string} URL de la imagen placeholder.
 */
export const getPlaceholderImage = (seed, size = '400/300', salt = 0) => {
  const seedValue = seed.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  return `https://picsum.photos/seed/${seedValue + salt}/${size}`;
};

/**
 * getSiteDetails - Procesa y formatea el contenido detallado de un sitio histórico.
 * Divide los bloques de texto por punto y aparte estructurando párrafos HTML justificados.
 * 
 * @param {Object} feature - Feature del sitio histórico a procesar.
 * @returns {Object} Contiene las URLs de las imágenes y la descripción estructurada en HTML.
 */
export const getSiteDetails = (feature) => {
  if (!feature) return { images: [], description: '' };

  const siteId = feature.id || feature.properties.id;
  const rawDescription = feature.properties.__description || '';

  // Divide el texto crudo por puntos y los encapsula en párrafos con clases Tailwind para justificar y dar margen
  const formattedDescription = rawDescription
    .split('. ')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => {
      const text = s.endsWith('.') ? s : s + '.';
      return `<p class="mb-4 text-justify leading-relaxed">${text}</p>`;
    })
    .join('');

  return {
    images: [`/assets/fotos_cards/${siteId}.webp`],
    description: formattedDescription,
  };
};
