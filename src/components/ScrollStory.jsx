/**
 * ScrollStory — Componente principal del mapa interactivo SVG.
 *
 * Control de zoom automático por scroll:
 * - Al cargar la página: zoom máximo (zoomMax = 5 clicks de acercamiento).
 * - En el primer scroll: cambia a zoom normal (normalZoom).
 * - Al llegar al punto 15 (final del recorrido, progress >= 0.99): zoom mínimo
 *   (zoomMin = 3 clicks de alejamiento).
 * - Los botones +/- siempre pueden ajustar el zoom manualmente, pero el
 *   scroll sobrescribe el valor automático.
 *
 * Límites de zoom (botones +/-):
 *   Desktop: step 0.2, min 0.6, max 2.2, normal 1.2
 *   Mobile:  step 0.5, min 2.5, max 6.5, normal 4.0
 *
 * @param {Array}  allFeatures - Features GeoJSON para los sitios.
 * @param {Function} onSiteSelect - Callback al seleccionar un sitio.
 * @param {Function} onSiteClick - Callback al hacer clic en un sitio.
 * @param {number} selectedSite - Índice del sitio seleccionado.
 */
import { useRef, useEffect, useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { SVG_PUNTOS } from '../utils/routeData';


const SVG_W = 2739.98;
const SVG_H = 1437.36;
const MASK_R = 25; // radius to hide route elements inside each numbered circle

function ScrollStory({ allFeatures, onSiteSelect, onSiteClick, selectedSite }) {
  const containerRef = useRef(null);
  const svgWrapRef = useRef(null);
  const pathRef = useRef(null);
  const markerRef = useRef(null);
  const sectionsRef = useRef([]);
  const fixedCardsRef = useRef(null);
  const scrollHintRef = useRef(null);
  const prevSectionRef = useRef(-1);
  const lockedSiteRef = useRef(-1);
  const prevSiteRef = useRef(0);
  const [goingForward, setGoingForward] = useState(true);
  const goingForwardRef = useRef(true);
  const lastScrollTopRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [pulseSite, setPulseSite] = useState(-1);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const initPt = { x: SVG_PUNTOS[0].x, y: SVG_PUNTOS[0].y };
  const [focusPoint, setFocusPoint] = useState(initPt);
  const focusPointRef = useRef(initPt);
  const [renderedFocus, setRenderedFocus] = useState(initPt);
  const smoothFocusRef = useRef({ ...initPt });
  const animMarkerRef = useRef(null);
  const currentMarkerFracRef = useRef(0);
  const [outroActive, setOutroActive] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [visibleCardIdx, setVisibleCardIdx] = useState(-1);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef(null);
  const panCurrentRef = useRef({ x: 0, y: 0 });
  const [isManualPan, setIsManualPan] = useState(false);
  const [breathingIdx, setBreathingIdx] = useState(-1);
  const lastTapRef = useRef(0);
  const scrollingFromClickRef = useRef(false);
  const isManualScrollRef = useRef(false);
  const scrollStartedRef = useRef(false);
  const [siteZoomPulse, setSiteZoomPulse] = useState(false);
  const [mapZoom, setMapZoom] = useState(isMobile ? 7.0 : 2.2);
  const mapZoomRef = useRef(isMobile ? 7.0 : 2.2);
  useEffect(() => { mapZoomRef.current = mapZoom; }, [mapZoom]);
  const [renderedZoom, setRenderedZoom] = useState(isMobile ? 7.0 : 2.2);
  const smoothZoomRef = useRef(isMobile ? 7.0 : 2.2);
  const zoomStep = isMobile ? 0.5 : 0.2;
  const zoomMin = isMobile ? 1.0 : 0.6;
  const zoomMax = isMobile ? 7.0 : 2.4;
  const normalZoom = isMobile ? 4.0 : 1.2;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);


  // Use SVG Punto coordinates directly (already in SVG viewBox space)
  const pixelPositions = useMemo(() => {
    return SVG_PUNTOS.map((p) => ({ ...p, sx: p.x, sy: p.y }));
  }, []);
  const totalSites = pixelPositions.length;

  // Ruta: nueva trayectoria SVG (viewBox 1523×550) transformada por semejanza para que el primero vaya a P1, el último a P15, y adaptada a través de todos los PUNTOS
  const flatRoute = useMemo(() => {
    const raw = [
      [855.027, 421.278], [867.711, 377.962], [882.721, 303.118], [897.73, 266.875],
      [916.288, 237.114], [934.845, 217.371], [975.78, 207.5], [989.425, 200.281],
      [996.794, 176.413], [1018.9, 169.047], [1039.09, 165.216], [1057.65, 161.091],
      [1086.58, 161.091], [1113.05, 176.413], [1144.16, 165.216], [1172.27, 149],
      [1209.38, 150.188], [1224.39, 150.188], [1255.23, 147.536], [1271.06, 147.536],
      [1288.53, 147.536], [1300.53, 145.179], [1316.36, 145.179], [1330.55, 145.179],
      [1346.93, 144.001], [1367.12, 144.001], [1380.22, 144.001], [1387.86, 141.164],
      [1394.14, 133.687], [1394.14, 124.847], [1394.14, 115.418], [1394.14, 110.409],
      [1397.14, 107.462], [1400.96, 106.873], [1404.78, 106.284], [1410.51, 106.284],
      [1414.61, 106.284], [1423.61, 106.873], [1430.16, 106.873], [1436.71, 107.757],
      [1445.72, 108.346], [1454.72, 108.346], [1467, 108.346], [1473.55, 107.757],
      [1486.89, 106.284], [1499.93, 108.346], [1510.97, 104], [1518.49, 95.5],
      [1522.5, 86.5414], [1522.5, 70.335], [1522.5, 55.6018], [1518.49, 40.2794],
      [1509.96, 31.5], [1499.93, 23.4837], [1493.92, 19.0637], [1489.4, 15],
      [1484.39, 11.5], [1480.88, 7.5], [1473.55, 0.5], [1464, 0.5],
      [1456.09, 5.2146], [1447.35, 13.1705], [1441.9, 19.0637], [1436.71, 24.073],
      [1430.16, 25.841], [1421.7, 24.073], [1414.61, 21.421], [1408.33, 21.421],
      [1398.5, 23.4837], [1387.86, 29.0822], [1380.22, 34.9755], [1370.12, 40.2794],
      [1358.39, 45.5833], [1350.47, 47.646], [1343.38, 50.0033], [1335.19, 51.9186],
      [1323.46, 55.6018], [1312.81, 58.2538], [1300.53, 61.4951], [1288.53, 63.5577],
      [1275.15, 63.5577], [1262.19, 65.7677], [1249.23, 67.9777], [1235.31, 70.335],
      [1219.21, 72.9869], [1202.02, 72.9869], [1186.73, 74.7549], [1172.27, 76.5229],
      [1156.71, 78.2908], [1144.16, 80.6481], [1132.97, 83.8894], [1123.69, 86.5414],
      [1113.05, 86.5414], [1100.77, 86.5414], [1086.58, 86.5414], [1069.93, 86.5414],
      [1054.92, 85.0681], [1040.46, 83.8894], [1027.09, 82.7108], [1020.54, 82.7108],
      [1012.62, 80.6481], [1003.07, 79.1748], [989.425, 76.5229], [975.78, 72.9869],
      [964.046, 70.335], [952.857, 70.335], [940.78, 72.9869], [934.845, 82.7108],
      [932.255, 94.4973], [930.249, 105.105], [930.249, 119.5], [927.24, 129.5],
      [924.733, 140.456], [919.718, 152.5], [916.288, 161.091], [910.19, 176.413],
      [902.667, 193], [897.73, 200.281], [888.124, 217.371], [882.721, 224],
      [872.578, 237.114], [867.711, 243], [855.027, 255], [840.484, 259.5],
      [824.436, 263], [808.89, 255], [802.872, 241.5], [795.35, 224],
      [795.35, 207.5], [795.35, 180.5], [798.86, 161.091], [799.863, 140.456],
      [798.86, 125], [799.863, 105.105], [799.863, 78.2908], [799.863, 61.4951],
      [789.332, 47], [768.27, 47], [754.229, 53], [747.709, 72.9869],
      [747.709, 88.5], [747.709, 101], [747.709, 115.5], [747.709, 129.5],
      [747.709, 149], [747.709, 169], [747.709, 185.253], [747.709, 207.5],
      [735.172, 224], [725.257, 237.114], [710.52, 245.954], [692.045, 272.5],
      [669.478, 303.118], [647.914, 324], [630.362, 346.5], [602.781, 364],
      [579.211, 377.962], [548.119, 377.962], [523.036, 377.962], [510.483, 382.382],
      [496.565, 386.508], [482.92, 390.338], [468.729, 393.579], [452.901, 397.115],
      [425.611, 402.419], [410.055, 405.955], [388.496, 411.259], [375.397, 415.974],
      [364.481, 421.278], [345.65, 433.212], [329.822, 446.029], [318.087, 455.459],
      [301.167, 469.308], [281.519, 484.041], [262.961, 498.185], [248.225, 509.676],
      [236.763, 519.4], [222.299, 531.187], [199.648, 539.437], [172.007, 549.5],
      [145.93, 549.5], [119.853, 531.187], [106.814, 509.676], [96.7847, 498.185],
      [87.758, 484.041], [73.215, 469.308], [57.1675, 455.459], [25.0727, 446.029],
      [0.5, 469.308], [0.5, 498.185], [15.5445, 519.4],
    ];
    const pts = SVG_PUNTOS;
    const A = raw[0], B = raw[raw.length - 1];
    const Tx = pts[0].x, Ty = pts[0].y;
    const vx = B[0] - A[0], vy = B[1] - A[1];
    const wx = pts[pts.length - 1].x - Tx, wy = pts[pts.length - 1].y - Ty;
    const s = Math.sqrt(wx * wx + wy * wy) / Math.sqrt(vx * vx + vy * vy);
    const cosA = (vx * wx + vy * wy) / (Math.sqrt(vx * vx + vy * vy) * Math.sqrt(wx * wx + wy * wy));
    const sinA = (vx * wy - vy * wx) / (Math.sqrt(vx * vx + vy * vy) * Math.sqrt(wx * wx + wy * wy));
    const mapPts = raw.map(([x, y]) => {
      const dx = x - A[0], dy = y - A[1];
      const rx = dx * cosA - dy * sinA;
      const ry = dx * sinA + dy * cosA;
      return [Tx + rx * s + 10, Ty + ry * s - 55];
    });

    // Búsqueda de índice de nudos hacia adelante únicamente (cada PUNTO se mapea después del anterior)
    const n = mapPts.length;
    const knotIdxs = [];
    let lo = 0;
    for (let pi = 0; pi < pts.length; pi++) {
      const pt = pts[pi];
      let best = lo, bestD = Infinity;
      const limit = pi < pts.length - 1 ? n - 1 : n;
      for (let i = lo; i < limit; i++) {
        const d = (mapPts[i][0] - pt.x) ** 2 + (mapPts[i][1] - pt.y) ** 2;
        if (d < bestD) { bestD = d; best = i; }
      }
      knotIdxs.push(best);
      lo = best;
    }

    // Deformación: en los nudos coincide exactamente con el PUNTO, entre nudos se mezcla hacia la línea P_i→P_{i+1}
    const blend = 0.5;
    const warped = mapPts.map((p, i) => {
      let seg = 0;
      for (let k = 0; k < knotIdxs.length - 1; k++) {
        if (i >= knotIdxs[k] && i <= knotIdxs[k + 1]) { seg = k; break; }
      }
      if (i === knotIdxs[seg]) return [pts[seg].x, pts[seg].y];
      if (i === knotIdxs[seg + 1]) return [pts[seg + 1].x, pts[seg + 1].y];
      const t = (i - knotIdxs[seg]) / (knotIdxs[seg + 1] - knotIdxs[seg]);
      const tX = pts[seg].x + (pts[seg + 1].x - pts[seg].x) * t;
      const tY = pts[seg].y + (pts[seg + 1].y - pts[seg].y) * t;
      return [p[0] + (tX - p[0]) * blend, p[1] + (tY - p[1]) * blend];
    });
    // Recorta en el último PUNTO para que las fracciones de sitio se distribuyan por toda la ruta
    return warped.slice(0, knotIdxs[knotIdxs.length - 1] + 1);
  }, []);

  const pixelPath = useMemo(() => {
    return 'M' + flatRoute.map(p => `${p[0]},${p[1]}`).join('L');
  }, []);

  // Fracción acumulada de la trayectoria en cada vértice SVG_PUNTO
  const siteFractions = useMemo(() => {
    const cumLens = [];
    let totalLen = 0;
    let px = flatRoute[0][0], py = flatRoute[0][1];
    for (let i = 1; i < flatRoute.length; i++) {
      totalLen += Math.sqrt((flatRoute[i][0] - px) ** 2 + (flatRoute[i][1] - py) ** 2);
      px = flatRoute[i][0]; py = flatRoute[i][1];
    }
    // Para cada SVG_PUNTO, encuentra el punto más cercano de flatRoute y calcula la fracción
    return SVG_PUNTOS.map((pt) => {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < flatRoute.length; i++) {
        const d = (flatRoute[i][0] - pt.x) ** 2 + (flatRoute[i][1] - pt.y) ** 2;
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      }
      // Distancia acumulada hasta bestIdx
      let cum = 0;
      let cx = flatRoute[0][0], cy = flatRoute[0][1];
      for (let i = 1; i <= bestIdx; i++) {
        cum += Math.sqrt((flatRoute[i][0] - cx) ** 2 + (flatRoute[i][1] - cy) ** 2);
        cx = flatRoute[i][0]; cy = flatRoute[i][1];
      }
      return totalLen > 0 ? cum / totalLen : 0;
    });
  }, []);

  const siteMap = useMemo(() => {
    const m = new Map();
    allFeatures.forEach((f) => m.set(f.id, f));
    return m;
  }, [allFeatures]);


  // Pulso momentáneo en cada círculo numerado cuando el scroll llega a él
  useEffect(() => {
    if (currentIdx >= 0 && currentIdx < totalSites) {
      setPulseSite(currentIdx + 1);
      const t = setTimeout(() => setPulseSite(-1), 1000);
      return () => clearTimeout(t);
    }
  }, [currentIdx, totalSites]);

  // Pulso sutil de zoom solo en escritorio — DESHABILITADO
  // const pulseTimerRef = useRef(null);
  // useEffect(() => { ... }, [currentIdx]);

  // Marca como listo después de un breve retraso para asegurar que el DOM esté dibujado
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Fuerza el sitio inicial a 1 y restablece la posición de scroll
  useEffect(() => {
    if (containerRef.current) containerRef.current.scrollTop = 0;
    setCurrentIdx(0);
    setVisibleCardIdx(0);
  }, []);

  // Animación de scroll
  useEffect(() => {
    const container = containerRef.current;
    const pathEl = pathRef.current;
    const markerEl = markerRef.current;
    if (!container || !pathEl || !markerEl || totalSites === 0 || !pixelPath || !ready) return;

    const sections = sectionsRef.current.filter(Boolean);
    if (sections.length < totalSites) return;

    let pathLen = 0;
    try { pathLen = pathEl.getTotalLength(); } catch (_) {}
    if (pathLen <= 0) return;

    // Oculta la trayectoria inicialmente, coloca el marcador al inicio
    pathEl.style.strokeDasharray = String(pathLen);
    pathEl.style.strokeDashoffset = String(pathLen);

    const startPt = pathEl.getPointAtLength(0);
    markerEl.style.transform = `translate(${startPt.x}px, ${startPt.y}px)`;
    markerEl.style.opacity = '1';
    // Móvil: foco inicial al comienzo de la ruta para que el usuario vea la línea de tiempo desde el punto 1
    if (window.innerWidth < 768) {
      setFocusPoint({ x: startPt.x, y: startPt.y });
      focusPointRef.current = { x: startPt.x, y: startPt.y };
    }

    // Oculta todos los paneles inicialmente — manejado por el estado visibleCardIdx
    // (se omite el restablecimiento inicial del DOM; visibleCardIdx comienza en -1)

    const updateScroll = () => {
      if (scrollingFromClickRef.current) return;
      try {
        const scrollDist = container.scrollHeight - container.clientHeight;
        if (scrollDist <= 0) return;

        const st = container.scrollTop;
        if (Math.abs(st - lastScrollTopRef.current) > 2) {
          const isFwd = st > lastScrollTopRef.current;
          if (isFwd !== goingForwardRef.current) {
            goingForwardRef.current = isFwd;
            setGoingForward(isFwd);
          }
          lastScrollTopRef.current = st;
        }

        const progress = Math.min(st / scrollDist, 1);

        // Restablece el paneo manual cuando el usuario hace scroll (móvil: reanuda el seguimiento de la línea de viaje)
        if (container.scrollTop > 2) {
          setIsManualPan(false);
          if (!scrollingFromClickRef.current) setBreathingIdx(-1);
        }

        // Oculta la indicación de scroll en el primer scroll
        if (container.scrollTop > 2 && scrollHintRef.current) {
          scrollHintRef.current.style.opacity = '0';
          scrollHintRef.current.style.pointerEvents = 'none';
        }

        // Cierre (Outro) basado en la sección de scroll (calculado antes — usado por el seguimiento de foco en móvil)
        const showOutro = Math.floor(progress * totalSites) >= totalSites;

        // Dibujado de trayectoria mediante stroke-dashoffset — retrasado hasta que el progreso alcance el primer sitio
        const adjustedProgress = Math.max(0, (progress - siteFractions[0]) / (1 - siteFractions[0]));
        pathEl.style.strokeDashoffset = String(pathLen * (1 - adjustedProgress));

        isManualScrollRef.current = true;

        // Cancela la animación del marcador cuando el usuario hace scroll
        if (animMarkerRef.current) animMarkerRef.current = null;

        // Marcador a través de la API del SVG
        const markerPt = pathEl.getPointAtLength(adjustedProgress * pathLen);
        markerEl.style.transform = `translate(${markerPt.x}px, ${markerPt.y}px)`;
        currentMarkerFracRef.current = adjustedProgress;

        // Sigue suavemente al marcador con vista ampliada (a menos que se esté paneando manualmente en móvil)
        if (!isManualPan || !showOutro) {
          setFocusPoint({ x: markerPt.x, y: markerPt.y });
          focusPointRef.current = { x: markerPt.x, y: markerPt.y };
        }

        // Paneles de información: muestra la tarjeta del último PUNTO que ha pasado el marcador
        let siteIndex = -1;
        for (let i = 0; i < siteFractions.length; i++) {
          if (adjustedProgress >= siteFractions[i]) siteIndex = i;
        }
        // En el primer scroll, muestra el sitio 0 incluso antes de que la trayectoria lo alcance
        if (container.scrollTop > 2 && siteIndex < 0) siteIndex = 0;
        // Cuando se hizo clic en un índice de la barra lateral, bloquea la tarjeta en ese sitio
        if (lockedSiteRef.current >= 0) siteIndex = lockedSiteRef.current;

        // Zoom automático según posición en el recorrido (solo en PC, en móvil se controla por selectedSite)
        if (!isMobile) {
          if (showOutro || siteIndex >= 14) {
            setMapZoom(zoomMin);
          } else if (siteIndex < 0) {
            setMapZoom(zoomMax);
          } else {
            setMapZoom(normalZoom);
          }
        }

        // Destaca el sitio 15 en la barra lateral al llegar al final
        if (showOutro && prevSectionRef.current !== -2) {
          prevSectionRef.current = -2;
          setCurrentIdx(14);
          setOutroActive(true);
          setPanOffset({ x: 0, y: 0 });
          panCurrentRef.current = { x: 0, y: 0 };
        }

        if (siteIndex !== prevSectionRef.current) {
          const wasOutro = prevSectionRef.current === -2;
          prevSectionRef.current = siteIndex;
          if (siteIndex >= 0) {
            setCurrentIdx(siteIndex);
            setVisibleCardIdx(siteIndex);
            if (onSiteSelect) onSiteSelect(siteIndex);
          }
          if (wasOutro && siteIndex >= 0) setOutroActive(false);
        }

      } catch (_) {}
    };

    container.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    return () => container.removeEventListener('scroll', updateScroll);
  }, [totalSites, pixelPath, ready]);

  // Mantiene la referencia sincronizada con el estado focusPoint
  useEffect(() => { focusPointRef.current = focusPoint; }, [focusPoint]);

  const selectedSiteRef = useRef(selectedSite);
  useEffect(() => { selectedSiteRef.current = selectedSite; }, [selectedSite]);

  // Seguimiento suave de la cámara + animación del marcador
  useEffect(() => {
    let raf;
    const step = () => {
      const fp = focusPointRef.current;
      const sf = smoothFocusRef.current;
      if (fp && sf) {
        const dx = fp.x - sf.x;
        const dy = fp.y - sf.y;
        if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
          sf.x += dx * 0.12; // Easing factor para paneo suave (slide)
          sf.y += dy * 0.12;
          setRenderedFocus({ x: sf.x, y: sf.y });
        } else if (sf.x !== fp.x || sf.y !== fp.y) {
          sf.x = fp.x;
          sf.y = fp.y;
          setRenderedFocus({ x: sf.x, y: sf.y });
        }
      }
      // Animar el zoom suavemente
      let targetZoom = mapZoomRef.current;
      // Si estamos transitando al punto 15 pero el personaje sigue viajando,
      // mantenemos el zoom normal de cerca para no perderlo de vista
      if (selectedSiteRef.current >= 14 && animMarkerRef.current) {
        targetZoom = normalZoom;
      }
      const sz = smoothZoomRef.current;
      if (typeof sz === 'number') {
        const dz = targetZoom - sz;
        if (Math.abs(dz) > 0.01) {
          smoothZoomRef.current += dz * 0.12; // Easing para zoom
          setRenderedZoom(smoothZoomRef.current);
        } else if (sz !== targetZoom) {
          smoothZoomRef.current = targetZoom;
          setRenderedZoom(targetZoom);
        }
      }
      // Animación del marcador
      if (animMarkerRef.current && pathRef.current && markerRef.current) {
        const { startFrac, endFrac, startTime, duration } = animMarkerRef.current;
        const elapsed = Date.now() - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const frac = startFrac + (endFrac - startFrac) * eased;
        currentMarkerFracRef.current = frac;
        try {
          const pathLen = pathRef.current.getTotalLength();
          if (pathLen > 0) {
            const pt = pathRef.current.getPointAtLength(frac * pathLen);
            markerRef.current.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
            focusPointRef.current = { x: pt.x, y: pt.y };
            // Actualiza de manera fluida el punto de enfoque de la cámara (viewBox) siguiendo a Roqueto
            setFocusPoint({ x: pt.x, y: pt.y });
          }
        } catch (_) {}
        if (t >= 1) {
          animMarkerRef.current = null;
          if (selectedSiteRef.current >= 14) {
            setFocusPoint({ x: 1040, y: 648 });
          }
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Sincroniza el mapa cuando la selección de tarjeta cambia a través de los botones de flecha
  useEffect(() => {
    if (selectedSite < 0 || selectedSite >= SVG_PUNTOS.length) return;
    const prev = prevSiteRef.current;
    if (selectedSite !== prev) {
      prevSiteRef.current = selectedSite;
    }

    const isExternalChange = selectedSite !== prevSectionRef.current;

    setCurrentIdx(selectedSite);
    setVisibleCardIdx(selectedSite);
    const pt = SVG_PUNTOS[selectedSite];
    const markerEl = markerRef.current;
    const pathEl = pathRef.current;

    if (isExternalChange && !scrollingFromClickRef.current && !isMobile) {
      scrollingFromClickRef.current = true;
      setTimeout(() => { scrollingFromClickRef.current = false; }, 1200);
      setIsManualPan(false);

      const container = containerRef.current;
      if (container) {
        const scrollDist = container.scrollHeight - container.clientHeight;
        if (selectedSite < 14) {
          const frac = siteFractions[selectedSite] || 0;
          const frac0 = siteFractions[0] || 0;
          const epsilon = scrollDist * 0.005;
          const target = Math.min((frac0 + frac * (1 - frac0)) * scrollDist + epsilon, scrollDist);
          container.scrollTo({ top: target, behavior: 'smooth' });
        } else {
          container.scrollTo({ top: scrollDist, behavior: 'smooth' });
        }
      }
    }

    // Si no hay animación programada, o si el movimiento proviene de un scroll manual directo,
    // actualizamos el punto de enfoque instantáneamente. Si no, dejamos que el bucle
    // de animación desplace la cámara de manera suave siguiendo la trayectoria de Roqueto.
    if (!markerEl || !pathEl || isManualScrollRef.current) {
      if (selectedSite >= 14) {
        setFocusPoint({ x: 1040, y: 648 });
      } else {
        setFocusPoint({ x: pt.x, y: pt.y });
      }
    }
    focusPointRef.current = { x: pt.x, y: pt.y };
    prevSectionRef.current = selectedSite;
    // Mueve el marcador a lo largo de la trayectoria (animado en escritorio, instantáneo en móvil)
    if (markerEl && pathEl) {
      try {
        const pathLen = pathEl.getTotalLength();
        if (pathLen > 0 && siteFractions[selectedSite] !== undefined) {
          const targetFrac = siteFractions[selectedSite];
          if (!isManualScrollRef.current) {
            animMarkerRef.current = {
              startFrac: currentMarkerFracRef.current,
              endFrac: targetFrac,
              startTime: Date.now(),
              duration: 1200,
            };
          } else {
            const markerPt = pathEl.getPointAtLength(targetFrac * pathLen);
            markerEl.style.transform = `translate(${markerPt.x}px, ${markerPt.y}px)`;
            currentMarkerFracRef.current = targetFrac;
          }
        }
      } catch (_) {}
    }
    isManualScrollRef.current = false;
  }, [selectedSite]);

  // Control del zoom en móvil (al no haber scroll automático en móvil, se basa directamente en selectedSite)
  useEffect(() => {
    if (isMobile) {
      if (selectedSite === 0) {
        setMapZoom(zoomMax); // Vista máxima en punto 1
      } else if (selectedSite >= 14) {
        setMapZoom(zoomMin); // Vista panorámica completa al final
      } else {
        setMapZoom(normalZoom); // Vista normal en los demás
      }
    }
  }, [selectedSite, isMobile, zoomMax, zoomMin, normalZoom]);

  const renderSiteSections = () =>
    pixelPositions.map((site, i) => (
      <section key={site.id} ref={(el) => { sectionsRef.current[i] = el; }} style={{ height: '100vh' }} />
    ));

  const getMobileViewBox = () => {
    if (currentIdx < 0 || currentIdx >= pixelPositions.length) {
      return '250 200 1550 800';
    }
    const pt = renderedFocus || pixelPositions[currentIdx];
    const zoom = renderedZoom;
    const vw = 1550 / zoom;
    const vh = 800 / zoom;
    let x = Math.max(0, Math.min(pt.x - vw / 2, SVG_W - vw));
    let y = Math.max(0, Math.min(pt.y - vh / 2, SVG_H - vh));

    return `${x} ${y} ${vw} ${vh}`;
  };
  const startPan = (clientX, clientY) => {
    panStartRef.current = { x: clientX, y: clientY };
    if (!outroActive) {
      if (isMobile) {
        setIsPanning(true);
        setIsManualPan(true);
        panCurrentRef.current = { x: panOffset.x, y: panOffset.y };
        setFocusPoint(null);
        focusPointRef.current = null;
      }
      return;
    }
    // Modo Outro: inicializa el desplazamiento de paneo
    panCurrentRef.current = { x: 0, y: 0 };
    setPanOffset({ x: 0, y: 0 });
  };
  const movePan = (clientX, clientY) => {
    if (!panStartRef.current) return;
    const dx = clientX - panStartRef.current.x;
    const dy = clientY - panStartRef.current.y;
    panCurrentRef.current.x += dx;
    panCurrentRef.current.y += dy;
    panStartRef.current = { x: clientX, y: clientY };
    setPanOffset({ x: panCurrentRef.current.x, y: panCurrentRef.current.y });
  };
  const endPan = () => {
    panStartRef.current = null;
    setIsPanning(false);
  };
  const handleMouseDown = (e) => startPan(e.clientX, e.clientY);
  const handleMouseMove = (e) => { if (!panStartRef.current || !outroActive) return; movePan(e.clientX, e.clientY); };
  const handleMouseUp = endPan;

  let svgTransform, svgOrigin;
  if (isMobile && outroActive) {
    svgTransform = `translate(${panOffset.x}px, ${panOffset.y}px) scale(1.8)`;
    svgOrigin = 'center center';
  } else if (isMobile && isManualPan) {
    svgTransform = `translate(${panOffset.x}px, ${panOffset.y}px) scale(1.0)`;
    svgOrigin = 'center center';
  } else if (!isMobile && outroActive) {
    svgTransform = `translate(0px, 0px) scale(1.8)`;
    svgOrigin = 'top left';
  } else {
    const desktopScale = siteZoomPulse ? 1.202 : 1.2;
    svgTransform = isMobile ? 'translate(0px, 0px) scale(1.0)' : `scale(${desktopScale})`;
    svgOrigin = isMobile ? 'center center' : 'top left';
  }

  const getDesktopViewBox = () => {
    if (currentIdx < 0 || currentIdx >= pixelPositions.length) {
      return '250 200 1550 800';
    }
    const pt = renderedFocus || pixelPositions[currentIdx];
    const zoom = renderedZoom;
    const vw = 1550 / zoom;
    const vh = 800 / zoom;
    let x = Math.max(0, Math.min(pt.x - vw / 2, SVG_W - vw));
    let y = Math.max(0, Math.min(pt.y - vh / 2, SVG_H - vh));
    
    return `${x} ${y} ${vw} ${vh}`;
  };

  const svgViewBox = isMobile ? getMobileViewBox() : getDesktopViewBox();

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
    <div
      ref={containerRef}
      className="scroll-container"
      style={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        position: 'relative',
        backgroundColor: '#85A1D3',
      }}
    >
      {/* Estilos del diseño móvil */}
      <style>{`
        .scroll-container::-webkit-scrollbar { display: none; }
        .scroll-container { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes breathe {
          0%, 100% { transform: scale(1); opacity: 0.85; box-shadow: 0 0 0 0 rgba(250,94,89,0.4); }
          50% { transform: scale(1.25); opacity: 1; box-shadow: 0 0 12px 3px rgba(250,94,89,0.6); }
        }
        @keyframes breathe-pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>

      {/* Contenedor SVG pegajoso (sticky): centrado, tarjetas de texto a la derecha */}
      <div
        ref={svgWrapRef}
        className="story-svg-wrap"
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          transform: 'none',
          width: '100%',
          height: '100vh',
          marginBottom: isMobile ? '0' : '-100vh',
          zIndex: isMobile ? 20 : 1,
          pointerEvents: 'none',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
          <svg
            className="story-svg-inner"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
          style={{
            position: 'absolute',
            top: isMobile ? '-20px' : '-140px',
            left: isMobile ? '0' : '-120px',
            width: '100%',
            height: '100%',
            display: 'block',
            backgroundColor: isMobile ? 'transparent' : '#85A1D3',
            transform: svgTransform,
            transformOrigin: svgOrigin,
            transition: isMobile
              ? `transform ${isPanning ? '0s' : '0.4s'} ease-in-out, top 0.5s ease-out`
              : 'transform 0.35s ease-in-out',
            pointerEvents: 'auto',
          }}
          viewBox={svgViewBox}
          preserveAspectRatio={isMobile ? 'xMidYMin meet' : 'xMinYMin slice'}
        >
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <mask id="route-mask">
              <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="white" />
              {SVG_PUNTOS.map(p => (
                <circle key={p.id} cx={p.x} cy={p.y} r={MASK_R} fill="black" />
              ))}
            </mask>
          </defs>

            {/* Mapa ilustrado como fondo */}
            <image
              href="/assets/mapa_acapulco_interactivo.svg"
              x="0"
              y="0"
              width={SVG_W}
              height={SVG_H}
            />
            <text
              x={SVG_W / 2}
              y={SVG_H - 60}
              textAnchor="middle"
              fill="white"
              fontFamily="Montserrat, sans-serif"
              fontSize="28"
              fontWeight="700"
              letterSpacing="2"
              style={{ textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}
            >
              MAPA DE LA BAHÍA HISTÓRICA DE ACAPULCO
            </text>

          <g mask="url(#route-mask)" style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.8s ease' }}>
            <path
              d={pixelPath}
              fill="none"
              stroke="#FF7F7F"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.3"
            />

            <path
              ref={pathRef}
              d={pixelPath}
              fill="none"
              stroke="#FF7F7F"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={isMobile ? { transition: 'stroke-dashoffset 0.08s linear' } : {}}
            />

            {pixelPositions.length > 0 && (
              <g filter="url(#glow)">
                <circle cx={pixelPositions[0].sx} cy={pixelPositions[0].sy} r="12" fill="#fa5e59" stroke="white" strokeWidth="3" opacity="0.9" />
                <circle cx={pixelPositions[0].sx} cy={pixelPositions[0].sy} r="4" fill="white" />
              </g>
            )}

            {totalSites > 0 && (
              <g filter="url(#glow)">
                <circle cx={pixelPositions[totalSites - 1].sx} cy={pixelPositions[totalSites - 1].sy} r="12" fill="#fa5e59" stroke="white" strokeWidth="3" opacity="0.9" />
                <circle cx={pixelPositions[totalSites - 1].sx} cy={pixelPositions[totalSites - 1].sy} r="4" fill="white" />
              </g>
            )}

            <g
              ref={markerRef}
              style={{ opacity: 0 }}
            >
              <image 
                href={
                  goingForward 
                    ? (currentIdx < 4 ? "/assets/roquetodot.png" : "/assets/roqueto_4a15.png")
                    : (currentIdx >= 4 ? "/assets/roquetodot.png" : "/assets/roqueto_4a15.png")
                } 
                x="-44" y="-44" width="88" height="88" 
              />
            </g>

          </g>

            {pixelPositions.map((pt, idx) => {
              const isPulsing = pulseSite === pt.id;
              return (
                <g key={pt.id} style={!isMobile && isPulsing ? {
                  transform: 'scale(1.1)',
                  transformOrigin: `${pt.sx}px ${pt.sy}px`,
                  transition: 'transform 0.8s cubic-bezier(.4,0,.2,1)',
                } : (breathingIdx === idx ? {
                  transformOrigin: `${pt.sx}px ${pt.sy}px`,
                  animation: isMobile ? 'breathe-pulse 2s ease-in-out infinite' : 'breathe 2s ease-in-out infinite',
                } : {})}>
                  {breathingIdx === idx && (
                    <circle
                      cx={pt.sx} cy={pt.sy} r={20}
                      fill="#fa5e59" stroke="white" strokeWidth="2"
                      opacity="0.85"
                    />
                  )}
                  <circle
                    cx={pt.sx} cy={pt.sy}
                    fill="none" stroke="#fa5e59" strokeWidth={isPulsing ? 4 : 0}
                    r={isPulsing ? 28 : 14}
                    style={{
                      opacity: isPulsing ? 0.9 : 0,
                      transition: 'opacity 0.8s ease',
                    }}
                  />
                  <circle
                    cx={pt.sx} cy={pt.sy} r={20}
                    fill="transparent"
                    style={{ cursor: 'pointer', touchAction: 'manipulation' }}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      scrollingFromClickRef.current = true;
                      setTimeout(() => { scrollingFromClickRef.current = false; }, 1200);
                      setIsManualPan(false);
                      const container = containerRef.current;
                      if (!container) return;
                      const scrollDist = container.scrollHeight - container.clientHeight;
                      if (idx < 14) {
                        lockedSiteRef.current = idx;
                        prevSectionRef.current = -1;
                        setCurrentIdx(idx);
                        setVisibleCardIdx(idx);
                        setBreathingIdx(idx);
                        if (!isMobile) {
                          const frac = siteFractions[idx];
                          const frac0 = siteFractions[0];
                          const epsilon = scrollDist * 0.005;
                          const target = Math.min((frac0 + frac * (1 - frac0)) * scrollDist + epsilon, scrollDist);
                          container.scrollTo({ top: target, behavior: 'smooth' });
                        }
                        setTimeout(() => { lockedSiteRef.current = -1; }, 800);
                      } else {
                        lockedSiteRef.current = -1;
                        setBreathingIdx(idx);
                        if (!isMobile) {
                          container.scrollTo({ top: scrollDist, behavior: 'smooth' });
                        }
                      }
                      if (onSiteClick) onSiteClick(idx);
                      if (scrollHintRef.current) {
                        scrollHintRef.current.style.opacity = '0';
                        scrollHintRef.current.style.pointerEvents = 'none';
                      }
                    }}
                  />
                </g>
              );
            })}
        </svg>
      </div>

      {/* Secciones de scroll para detección de avance */}
      {renderSiteSections()}

    </div>

    {/* Botones de zoom - siempre visibles sobre el mapa pero debajo de modales */}
    <div id="zoom-controls" style={{ position: 'absolute', bottom: '16px', left: '16px', zIndex: 30, display: 'flex', flexDirection: 'column', gap: '6px', pointerEvents: 'auto' }}>
      <button
        onClick={() => setMapZoom(z => Math.min(z + zoomStep, zoomMax))}
        style={{
          width: '32px', height: '32px', borderRadius: '8px',
          background: 'rgba(0,0,0,0.5)', color: 'white', border: '1px solid rgba(255,255,255,0.3)',
          fontSize: '18px', fontWeight: 'bold', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)',
        }}
      >+</button>
      <button
        onClick={() => setMapZoom(z => Math.max(z - zoomStep, zoomMin))}
        style={{
          width: '32px', height: '32px', borderRadius: '8px',
          background: 'rgba(0,0,0,0.5)', color: 'white', border: '1px solid rgba(255,255,255,0.3)',
          fontSize: '22px', fontWeight: 'bold', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)',
        }}
      >−</button>
    </div>
  </div>
  );
}

ScrollStory.propTypes = {
  allFeatures: PropTypes.array.isRequired,
  onSiteSelect: PropTypes.func,
  onSiteClick: PropTypes.func,
  selectedSite: PropTypes.number,
};

export default ScrollStory;
