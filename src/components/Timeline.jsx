import { memo, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useAppContext } from '../context/AppContext';
import { groupBy } from '../utils';
import TimelineItem from './TimelineItem';

/**
 * Timeline - Componente memoizado que muestra una lista agrupada por carpetas/categorías
 * de los sitios históricos filtrados y visibles actualmente.
 * La ordenación alfabética y el agrupamiento se gestionan de forma interna y eficiente
 * mediante hooks de memoización.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {Function} props.onSelectSite - Callback que notifica al hacer clic en un sitio de la lista.
 */
const Timeline = memo(({ onSelectSite }) => {
  const { filteredFeatures, selectedId } = useAppContext();

  /**
   * groupedFeatures - Agrupa y ordena los sitios históricos filtrados.
   * Ordena alfabéticamente los sitios, luego los agrupa por su carpeta contenedora (categoría)
   * y devuelve un array ordenado de categorías [carpeta, items[]].
   */
  const groupedFeatures = useMemo(() => {
    const sorted = [...filteredFeatures].sort((a, b) =>
      a.properties.__label.localeCompare(b.properties.__label, 'es', {
        sensitivity: 'base',
      })
    );

    const grouped = groupBy(sorted, (f) => f.properties.__folder);

    return Object.entries(grouped).sort((a, b) => a[0].localeCompare(b[0], 'es'));
  }, [filteredFeatures]);

  if (filteredFeatures.length === 0) {
    return (
      <div className="p-3 text-gray-600">
        Sin resultados.
      </div>
    );
  }

  return (
    <div className="p-3 overflow-auto flex-1">
      {groupedFeatures.map(([folder, items]) => (
        <div key={folder}>
          {/* Cabecera pegajosa (sticky) de la Categoría */}
          <div className="sticky top-0 z-10 bg-gradient-to-b from-white from-70% to-transparent py-2.5 pb-2.5 text-xs text-gray-600 tracking-wide">
            {folder.toUpperCase()}
          </div>

          {/* Listado de hitos históricos individuales */}
          {items.map((feature) => (
            <TimelineItem
              key={feature.id}
              feature={feature}
              isActive={feature.id === selectedId}
              onSelect={onSelectSite}
            />
          ))}
        </div>
      ))}
    </div>
  );
});

Timeline.displayName = 'Timeline';

Timeline.propTypes = {
  onSelectSite: PropTypes.func.isRequired,
};

export default Timeline;
