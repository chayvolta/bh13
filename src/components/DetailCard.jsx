import { memo, useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { getFirstCoord2D, getSiteDetails } from '../utils';
import { useAuth } from '../context/AuthContext';
import { useCheckins } from '../hooks/useCheckins';
import ImageCarousel from './ImageCarousel';
import Lightbox from './Lightbox';

/**
 * DetailCard - Componente de UI memoizado que muestra la ficha detallada de un sitio histórico.
 * Contiene un carrusel de imágenes, descripción histórica formateada, coordenadas geográficas,
 * y un enlace directo para trazar ruta de navegación en Google Maps.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {Object} props.feature - Objeto de datos geográficos GeoJSON del sitio seleccionado.
 * @param {Function} props.onClose - Callback disparada al cerrar la tarjeta detallada.
 * @param {Function} [props.onOpenCheckin] - Callback opcional para abrir el modal de check-in.
 * @param {Function} [props.onOpenLogin] - Callback opcional para invocar el inicio de sesión.
 */
const DetailCard = memo(({ feature, onClose, onOpenCheckin, onOpenLogin }) => {
  const { isAuthenticated } = useAuth();
  const { hasVisited } = useCheckins();
  
  // lightboxOpen: Controla si la vista a pantalla completa (Lightbox) de la galería de fotos está abierta
  const [lightboxOpen, setLightboxOpen] = useState(false);
  
  // selectedImageIndex: Índice de la imagen activa que se visualiza en la galería Lightbox
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // details: Obtiene descripciones estructuradas y rutas de imagen mediante memoización del feature
  const details = useMemo(() => getSiteDetails(feature), [feature]);

  if (!feature) return null;

  const isVisited = hasVisited(feature.id);
  const siteName = feature.properties.__label;
  const siteNumber = feature.properties.__siteNumber || feature.id;
  const coords = getFirstCoord2D(feature.geometry);

  // Genera un enlace profundo hacia Google Maps para navegación GPS basada en coordenadas
  const googleMapsUrl = coords
    ? `https://www.google.com/maps/dir/?api=1&destination=${coords[1]},${coords[0]}`
    : '#';

  return (
    <>
      <article
        className="max-h-[calc(100vh-10rem)] overflow-hidden rounded-[32px] border border-white/30 bg-[#fffaf0] shadow-[0_24px_80px_rgba(15,23,42,0.35)] max-xl:max-h-[calc(100vh-11rem)]"
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        role="region"
        aria-label="Detalles del sitio prioritario"
      >
        <div className="relative">
          {/* Carrusel interactivo de imágenes */}
          <ImageCarousel
            images={details.images}
            alt={siteName}
            onExpand={(index) => {
              setSelectedImageIndex(index);
              setLightboxOpen(true);
            }}
          />
          <div className="absolute left-1/2 top-1 hidden h-1 w-8 -translate-x-1/2 rounded-full bg-white/70" />
          <button
            onClick={onClose}
            className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/50 bg-stone-950/70 text-white shadow-lg backdrop-blur transition hover:bg-primary"
            aria-label="Cerrar detalles"
            title="Cerrar detalles"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Sección de textos e información descriptiva */}
        <div className="max-h-[calc(100vh-24rem)] overflow-y-auto px-5 pb-5 max-xl:max-h-[calc(100vh-24rem)]">
          <div className="-mt-2 mb-3 flex items-center justify-between gap-3">
            <span className="rounded-full bg-stone-950 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.22em] text-secondary">
              Sitio {siteNumber}
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">
              Bahía Histórica de Acapulco
            </span>
          </div>

          <h2 className="text-2xl font-black leading-tight tracking-tight text-stone-950">
            {siteName}
          </h2>

          {/* Renderizado seguro de la descripción formateada con HTML */}
          <div
            className="mt-3 space-y-1 text-sm leading-relaxed text-stone-700 text-justify"
            dangerouslySetInnerHTML={{ __html: details.description }}
          />

          {coords && (
            <div className="mt-4 rounded-2xl border border-stone-200 bg-white/65 p-3 text-xs font-semibold text-stone-600">
              Coordenadas: {coords[1].toFixed(5)}, {coords[0].toFixed(5)}
            </div>
          )}

          {/* Enlace externo para trazar ruta */}
          <div className="sticky bottom-0 -mx-5 mt-4 grid grid-cols-1 gap-3 bg-gradient-to-t from-[#fffaf0] via-[#fffaf0] to-transparent px-5 pb-1 pt-5">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl bg-stone-950 px-4 py-3 text-sm font-black text-white no-underline shadow-lg transition hover:-translate-y-0.5 hover:bg-stone-800"
              aria-label={`Como llegar a ${siteName}`}
            >
              Como llegar
            </a>
          </div>
        </div>
      </article>

      {/* Lightbox para expansión de imágenes a pantalla completa */}
      <Lightbox
        isOpen={lightboxOpen}
        images={details.images}
        currentIndex={selectedImageIndex}
        onIndexChange={setSelectedImageIndex}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
});

DetailCard.displayName = 'DetailCard';

DetailCard.propTypes = {
  feature: PropTypes.shape({
    id: PropTypes.number.isRequired,
    geometry: PropTypes.object.isRequired,
    properties: PropTypes.shape({
      __label: PropTypes.string.isRequired,
      __folder: PropTypes.string.isRequired,
      __siteNumber: PropTypes.number,
    }).isRequired,
  }),
  onClose: PropTypes.func.isRequired,
  onOpenCheckin: PropTypes.func,
  onOpenLogin: PropTypes.func,
};

export default DetailCard;
