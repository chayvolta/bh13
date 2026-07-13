import { useState } from 'react';
import PropTypes from 'prop-types';

/**
 * ImageCarousel - Componente para mostrar una galería o carrusel de imágenes deslizable.
 * Proporciona controles de navegación (anterior/siguiente) e indicadores de burbuja (dots).
 * Permite hacer zoom clicando en la imagen mediante una callback de expansión.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {string[]} props.images - Array de URLs de las imágenes a mostrar.
 * @param {string} props.alt - Texto descriptivo base para el atributo ALT de las imágenes.
 * @param {Function} props.onExpand - Callback que se ejecuta cuando el usuario hace clic para agrandar la imagen.
 */
const ImageCarousel = ({ images, alt, onExpand }) => {
  // currentIndex: Índice de la imagen visible actual en el carrusel
  const [currentIndex, setCurrentIndex] = useState(0);

  /**
   * handlePrevious - Cambia al elemento anterior en la lista de imágenes (con comportamiento circular).
   * 
   * @param {React.MouseEvent} e - Evento de click.
   */
  const handlePrevious = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  /**
   * handleNext - Cambia al elemento siguiente en la lista de imágenes (con comportamiento circular).
   * 
   * @param {React.MouseEvent} e - Evento de click.
   */
  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const currentImage = images[currentIndex];

  if (!images || images.length === 0) return null;

  return (
    <div className="relative w-full h-[200px] mb-4 bg-gray-100 rounded-xl overflow-hidden group shrink-0 max-xl:h-[170px] max-md:h-[80px] max-md:mb-2 max-md:rounded-xl">
      {/* Imagen Principal - Clic para Expandir */}
      <div 
        className="w-full h-full cursor-zoom-in"
        onClick={() => onExpand(currentIndex)}
        role="button"
        aria-label="Ver imagen en pantalla completa"
      >
        <img
          src={currentImage}
          alt={`${alt} - Imagen ${currentIndex + 1}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Botones de navegación (solo si hay más de una imagen) */}
      {images.length > 1 && (
        <>
          {/* Botón Anterior */}
          <button
            onClick={handlePrevious}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center backdrop-blur-sm transition opacity-100 md:opacity-0 md:group-hover:opacity-100"
            aria-label="Imagen anterior"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Botón Siguiente */}
          <button
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center backdrop-blur-sm transition opacity-100 md:opacity-0 md:group-hover:opacity-100"
            aria-label="Siguiente imagen"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* Indicador de Burbujas (Puntos) */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 px-2 py-1 rounded-full bg-black/20 backdrop-blur-sm">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                className={`w-2 h-2 rounded-full transition-all ${
                  idx === currentIndex ? 'bg-white w-4' : 'bg-white/50 hover:bg-white/80'
                }`}
                aria-label={`Ir a imagen ${idx + 1}`}
                aria-current={idx === currentIndex}
              />
            ))}
          </div>

          {/* Indicador visual de expansión */}
          <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/30 text-white flex items-center justify-center backdrop-blur-sm transition opacity-100 md:opacity-0 md:group-hover:opacity-100 z-10 pointer-events-none">
             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 3 21 3 21 9"/>
                <polyline points="9 21 3 21 3 15"/>
                <line x1="21" y1="3" x2="14" y2="10"/>
                <line x1="3" y1="21" x2="10" y2="14"/>
             </svg>
          </div>
        </>
      )}
    </div>
  );
};

ImageCarousel.propTypes = {
  images: PropTypes.arrayOf(PropTypes.string).isRequired,
  alt: PropTypes.string.isRequired,
  onExpand: PropTypes.func.isRequired,
};

export default ImageCarousel;
