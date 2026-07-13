import { useState, useEffect, useRef, useMemo } from 'react';
import { SVG_PUNTOS } from './utils/routeData';
import { SITIOS_INFO } from './utils/sitiosInfo';
import { useGeoJSON } from './hooks/useGeoJSON';
import { useAppContext } from './context/AppContext';
import ScrollStory from './components/ScrollStory';
import { useAuth } from './context/AuthContext';
import NavBar from './components/NavBar';
import GovFooter from './components/GovFooter';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

/**
 * @file App.jsx
 * @description Punto de entrada principal y enrutador del frontend de la aplicación.
 * Gestiona el estado de navegación de páginas (Landing y Portal de Mapas/SiguientePage)
 * y muestra efectos decorativos como lluvia de imágenes flotantes y armaduras históricas.
 */

const LLUVIA_COUNT = 28;
const LLUVIA_IMAGES = Array.from({ length: 14 }, (_, i) => `/assets/lluvia_image${i + 1}.png`);

/**
 * LluviaAcapulco - Componente de animación que genera una "lluvia" de imágenes turísticas flotantes.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {boolean} props.fast - Si es verdadero, acelera la velocidad de caída de las imágenes.
 */

/* ─── Lluvia Acapulco ─── */
function LluviaAcapulco({ fast }) {
  const pieces = useMemo(() => Array.from({ length: LLUVIA_COUNT }, (_, i) => {
    const style = {
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 8}s`,
      animationDuration: fast ? `${5 + Math.random() * 8}s` : `${15 + Math.random() * 20}s`,
      width: `${20 + Math.random() * 30}px`,
      opacity: 0.4 + Math.random() * 0.3,
    };
    return (
      <img
        key={i}
        src={LLUVIA_IMAGES[i % LLUVIA_IMAGES.length]}
        alt=""
        className="confetti-piece"
        style={style}
      />
    );
  }), []);
  return <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">{pieces}</div>;
}

/* ─── Armadura decorativa ─── */
function ArmaduraDecoration() {
  const pieces = useMemo(() => {
    return Array.from({ length: 25 }, (_, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const top = `${3 + row * 19 + Math.random() * 4}%`;
      const left = `${2 + col * 19 + Math.random() * 6}%`;
      return {
        top, left,
        size: `${30 + Math.random() * 30}px`,
        rotation: Math.random() * 360,
        delay: `${Math.random() * 3}s`,
      };
    }).map((p, i) => (
      <img
        key={i}
        src="/assets/armadura.png"
        alt=""
        className="absolute pointer-events-none"
        style={{
          top: p.top, left: p.left, width: p.size, height: 'auto',
          transform: `rotate(${p.rotation}deg)`,
          animation: `armadura-float ${4 + Math.random() * 2}s ease-in-out infinite ${p.delay}`,
          opacity: 0.5,
          '--r': `${p.rotation}deg`,
        }}
      />
    ));
  }, []);
  return <>{pieces}</>;
}

/* ─── Landing Page ─── */
function LandingPage({ onNavigate }) {
  const { user, isAuthenticated, signInWithGoogle } = useAuth();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Cuando el usuario se autentica con Google, registrar datos y avanzar automáticamente
  useEffect(() => {
    if (isAuthenticated && user) {
      const googleName = user.user_metadata?.full_name || user.email?.split('@')[0] || '';
      const registros = JSON.parse(localStorage.getItem('registros') || '[]');
      const nuevo = {
        id: Date.now(),
        nombre: googleName,
        edad: 0,
        sexo: 'No especificado',
        fecha: new Date().toISOString(),
        email: user?.email || '',
        uid: user?.id || ''
      };
      localStorage.setItem('registros', JSON.stringify([...registros, nuevo]));
      // Enviar al servidor en segundo plano
      fetch('http://localhost:3001/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevo)
      }).catch(() => {});
      onNavigate('siguiente');
    }
  }, [isAuthenticated, user, onNavigate]);

  const registros = JSON.parse(localStorage.getItem('registros') || '[]');
  const totalRegistros = registros.length;

  return (
    <div className="min-h-screen bg-[#F2DCD1] text-white relative overflow-hidden">

      <LluviaAcapulco fast />
      <ArmaduraDecoration />

      {/* Preload images for instant transition */}
      <img src="/assets/bienvenida.png" alt="" className="hidden" />
      <img src="/assets/instrucciones.png" alt="" className="hidden" />

      {/* Content */}
      <div className="relative z-10 flex items-start justify-center min-h-screen mt-12 md:mt-20">
        <div className="relative w-full max-w-6xl">
          <img
            src="/assets/figma_portada.png"
            alt="Pasaporte Turístico"
            className="w-full h-auto animate-[lion-sway_4s_ease-in-out_infinite] hidden md:block"
          />
          <img
            src="/assets/tarjeta_mobile.png"
            alt="Pasaporte Turístico"
            className="w-[85%] mx-auto mt-20 h-auto animate-[lion-sway_4s_ease-in-out_infinite] block md:hidden border border-white border-2 rounded-xl"
          />

          {/* Form */}
          <div className="absolute right-[16%] top-[25%] w-[280px] space-y-4" style={{ marginTop: isMobile ? '260px' : '0' }}>
            {!isAuthenticated ? (
              <div className="flex flex-col gap-3 text-center" style={{ marginTop: isMobile ? '40px' : '90px' }}>
                <p className="text-white font-bold leading-snug drop-shadow-md px-2" style={{ fontSize: isMobile ? '11px' : '14px' }}>
                  Conecta tu cuenta de Google para obtener tu Pasaporte Turístico:
                </p>
                <button
                  onClick={signInWithGoogle}
                  className="w-full flex items-center justify-center gap-3 bg-white text-stone-900 font-bold py-2.5 px-4 rounded-xl shadow-lg hover:bg-stone-50 transition cursor-pointer border border-stone-200"
                  style={{ fontSize: isMobile ? '11px' : '13px' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Conectar con Google
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center" style={{ marginTop: isMobile ? '40px' : '90px' }}>
                <p className="text-white font-bold text-sm animate-pulse">✅ Conectado, cargando...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Registros counter */}
      <div className="fixed bottom-6 left-6 z-20 text-white/40 text-xs">
        Registros: {totalRegistros}
      </div>
    </div>
  );
}

/* ─── Siguiente Page ─── */
function SiguientePage() {
  const { allFeatures, setAllFeatures, setFilteredIds } = useAppContext();
  const { data } = useGeoJSON();
  const [selectedSite, setSelectedSite] = useState(0);
  const [showInfo, setShowInfo] = useState(-1);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showExplorer, setShowExplorer] = useState(false);
  const [stampTick, setStampTick] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const cardSectionRef = useRef(null);
  const [textOffsets, setTextOffsets] = useState(() => {
    try { return JSON.parse(localStorage.getItem('infoTextOffsets') || '{}'); } catch { return {}; }
  });
  const [modalScale, setModalScale] = useState(1);

  useEffect(() => {
    const handleScale = () => {
      const W = window.innerWidth;
      const targetScale = Math.min(1, (W - 24) / 380);
      setModalScale(targetScale);
    };
    handleScale();
    window.addEventListener('resize', handleScale);
    return () => window.removeEventListener('resize', handleScale);
  }, []);
  const [textSizes, setTextSizes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('infoTextSizes') || '{}'); } catch { return {}; }
  });
  const [textContents, setTextContents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('infoTextContents') || '{}'); } catch { return {}; }
  });
  const [editingText, setEditingText] = useState(false);
  const [textLocked, setTextLocked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('textLocked') || 'false'); } catch { return false; }
  });
  const dragRef = useRef(null);
  const [buttonOffsets, setButtonOffsets] = useState(() => {
    try { return JSON.parse(localStorage.getItem('buttonOffsets') || '{}'); } catch { return {}; }
  });
  const buttonDragRef = useRef(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check);
    window.addEventListener('visibilitychange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('visibilitychange', check);
    };
  }, []);

  const registros = JSON.parse(localStorage.getItem('registros') || '[]');
  const currentUser = registros.length > 0 ? registros[registros.length - 1] : null;
  const userId = currentUser?.id || 'default';
  const allStampsData = JSON.parse(localStorage.getItem('stamps') || '{}');
  const stamps = allStampsData[userId] || [];
  const totalStamps = stamps.length;
  void stampTick;

  const getExplorerType = (count) => {
    if (count >= 15) return {
      title: 'Guardi\u00E1n Ancestral de Acapulco',
      subtitle: '\u00A1ASCENSI\u00D3N ABSOLUTA COMPLETADA!',
      desc: 'Los 15 pilares de Acapulco te reconocen. Has llegado a la cima del mundo para reclamar tu lugar eterno como la Deidad Suprema de la Costa.',
      animal: 'Jaguar',
      emoji: '\uD83D\uDC06'
    };
    if (count >= 10) return {
      title: 'Soberano de la Costa',
      subtitle: '\u00A1IMPERIO MAR\u00CDTIMO ASEGURADO!',
      desc: '10 zonas han ca\u00EDdo bajo tu control. Has descifrado las corrientes del oc\u00E9ano y te consagras como el \u00FAnico Soberano de la Costa.',
      animal: 'Abaniquillo de Puerto Marqu\u00E9s',
      emoji: '\uD83E\uDD8E'
    };
    if (count >= 5) return {
      title: 'Viajante Rompeolas',
      subtitle: '\u00A1DOMINIO DE LA COSTA ALCANZADO!',
      desc: 'Has conquistado los primeros 5 sitios de la bah\u00EDa. Tu fuerza ha sido probada: el t\u00EDtulo de Viajante Rompeolas es leg\u00EDtimamente tuyo.',
      animal: 'Tortuga Golfina',
      emoji: '\uD83D\uDC22'
    };
    return { title: 'SIN RANGO', emoji: '\u2753', subtitle: '', desc: 'Hasta obtener m\u00E1s sellos se te asignar\u00E1 tu rango.', animal: '' };
  };
  const explorer = getExplorerType(totalStamps);

  const headerPieces = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => {
      const left = `${Math.random() * 100}%`;
      const size = `${18 + Math.random() * 22}px`;
      const delay = `${Math.random() * 8}s`;
      const dur = `${3 + Math.random() * 2}s`;
      return { left, size, delay, dur, key: i };
    }), []
  );

  const handleWelcomeNext = () => {
    setShowWelcome(false);
    // Asegurar que la página empiece desde la parte superior
    window.scrollTo(0, 0);
    setTimeout(() => startTour(), 500);
  };

  /**
   * startTour
   * Configura y ejecuta la guía interactiva paso a paso de la aplicación (driver.js).
   * Resalta los componentes clave (mapa, zoom, carrusel, botón de detalles, perfil y rango).
   */
  const startTour = () => {
    const driverObj = driver({
      showProgress: true,
      nextBtnText: 'Siguiente →',
      prevBtnText: '← Anterior',
      doneBtnText: 'Finalizar',
      closeBtnText: 'Saltar',
      steps: [
        {
          popover: {
            title: '¡Bienvenido al Geoportal!',
            description: 'Esta guía interactiva te mostrará cómo explorar la Bahía Histórica de Acapulco y sus 15 monumentos emblemáticos.',
            position: 'center'
          }
        },
        {
          element: '#map-section',
          popover: {
            title: 'Mapa e Historia en Scroll',
            description: '¡Desliza tu dedo o haz scroll vertical! Al deslizar, verás cómo Roqueto avanza por la ruta y el mapa sigue su recorrido. También puedes pulsar sobre los círculos numerados directamente en el mapa.',
            position: 'bottom'
          }
        },
        {
          element: '#zoom-controls',
          popover: {
            title: 'Controles de Zoom',
            description: 'Utiliza estos botones (+ y -) para acercar o alejar el mapa ilustrado y apreciar los detalles de la bahía.',
            position: 'right'
          }
        },
        {
          element: '#cards-section',
          popover: {
            title: 'Carrusel de Tarjetas',
            description: 'Haz clic directamente en las tarjetas de este carrusel para seleccionar un monumento y enfocar automáticamente la cámara del mapa.',
            position: 'left'
          }
        },
        {
          element: '#conoce-mas-btn',
          popover: {
            title: 'Botón Conoce Más',
            description: 'Pulsa el botón "Conoce más" de la tarjeta seleccionada para abrir la ficha histórica completa, ver detalles de horarios, accesos y más fotos históricas.',
            position: 'left'
          }
        },
        {
          element: '#profile-button',
          popover: {
            title: 'Mi Perfil de Viaje',
            description: 'Aquí puedes consultar tus sellos coleccionados y ver tu rango actual de explorador.',
            position: 'bottom'
          }
        }
      ]
    });
    driverObj.drive();
  };

  // Maneja la selección de un punto en el mapa.
  // Evita hacer scroll automático hacia abajo en versión PC para que el mapa no se oculte al avanzar el recorrido.
  const handleMapSelect = (idx) => {
    setSelectedSite(idx);
    // En móvil solo actualizamos la card seleccionada sin hacer scroll,
    // para que el mapa quede visible y la card cambie en el carrusel.
  };

  const handleBtnPointerDown = (e) => {
    if (!isMobile) return;
    const touch = e.touches ? e.touches[0] : e;
    const startX = touch.clientX;
    const startY = touch.clientY;
    const cur = buttonOffsets[0] || { x: 0, y: 0 };
    let dragged = false;
    let lastDx = 0, lastDy = 0;

    const onMove = (ev) => {
      const t = ev.touches ? ev.touches[0] : ev;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (!dragged && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) dragged = true;
      if (dragged) {
        lastDx = dx; lastDy = dy;
        setButtonOffsets({ ...buttonOffsets, 0: { x: cur.x + dx, y: cur.y + dy } });
      }
    };

    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      if (dragged) {
        const saved = JSON.parse(localStorage.getItem('buttonOffsets') || '{}');
        saved[0] = { x: cur.x + lastDx, y: cur.y + lastDy };
        localStorage.setItem('buttonOffsets', JSON.stringify(saved));
      }
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const startTextDrag = (key, e) => {
    if (!editingText) return;
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches ? e.touches[0] : e;
    const startX = touch.clientX;
    const startY = touch.clientY;
    const cur = textOffsets[key] || { x: 0, y: 0 };
    let dx = 0, dy = 0;

    const onMove = (ev) => {
      const t = ev.touches ? ev.touches[0] : ev;
      dx = t.clientX - startX;
      dy = t.clientY - startY;
      setTextOffsets(prev => ({ ...prev, [key]: { x: cur.x + dx, y: cur.y + dy } }));
    };
    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      const saved = JSON.parse(localStorage.getItem('infoTextOffsets') || '{}');
      saved[key] = { x: cur.x + dx, y: cur.y + dy };
      localStorage.setItem('infoTextOffsets', JSON.stringify(saved));
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const startTextResize = (key, e) => {
    if (!editingText) return;
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches ? e.touches[0] : e;
    const startX = touch.clientX;
    const startW = textSizes[key] || 200;

    const onMove = (ev) => {
      const t = ev.touches ? ev.touches[0] : ev;
      const dw = t.clientX - startX;
      setTextSizes(prev => ({ ...prev, [key]: Math.max(80, startW + dw) }));
    };
    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      const saved = JSON.parse(localStorage.getItem('infoTextSizes') || '{}');
      saved[key] = textSizes[key] || startW;
      localStorage.setItem('infoTextSizes', JSON.stringify(saved));
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const getTextStyle = (key, baseStyle = {}) => {
    const v = textOffsets[key];
    const o = !v ? { x: 0, y: 0 } : (typeof v === 'number' ? { x: 0, y: v } : v);
    const s = textSizes[key];
    const prefix = parseInt(key.split('-')[0], 10);
    const baseTransform = baseStyle.transform ? baseStyle.transform + ' ' : '';
    return {
      ...baseStyle,
      color: baseStyle.color || ([3, 7, 11].includes(prefix) ? '#EF7E80' : '#FFFFFF'),
      transform: `${baseTransform}translateX(${o.x}px) translateY(${o.y}px)`,
      width: s ? `${s}px` : undefined,
      ...(editingText ? { cursor: 'move', userSelect: 'none', outline: '1px dashed rgba(255,255,255,0.3)', borderRadius: '4px' } : {}),
    };
  };

  useEffect(() => {
    if (data.length > 0) {
      setAllFeatures(data);
      setFilteredIds(data.map(f => f.id));
    }
  }, [data, setAllFeatures, setFilteredIds]);

  // GPS proximity - auto-collect stamps when near a site
  useEffect(() => {
    if (!allFeatures.length) return;
    if (!('geolocation' in navigator)) return;

    const siteCoords = { 0: [-99.9078409, 16.8480119] };
    allFeatures.forEach(f => {
      if (f.geometry?.type === 'Point') {
        siteCoords[f.id] = f.geometry.coordinates;
      }
    });
    // Override GeoJSON coords with user-provided exact locations
    siteCoords[6] = [-99.9067032, 16.8496932];
    siteCoords[8] = [-99.9085694, 16.8480066];
    siteCoords[9] = [-99.9087473, 16.8500024];
    siteCoords[10] = [-99.9098978, 16.8492815];
    siteCoords[11] = [-99.909693, 16.8476448];
    siteCoords[12] = [-99.9146758, 16.8465668];
    siteCoords[13] = [-99.9147151, 16.8465382];
    siteCoords[14] = [-99.9152561, 16.8464395];

    const RADIUS_M = 100;
    const deg2rad = (deg) => deg * (Math.PI / 180);
    const haversine = (c1, c2) => {
      const [lng1, lat1] = c1;
      const [lng2, lat2] = c2;
      const R = 6371000;
      const dLat = deg2rad(lat2 - lat1);
      const dLng = deg2rad(lng2 - lng1);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLng / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const userLng = pos.coords.longitude;
        const userLat = pos.coords.latitude;
        let changed = false;
        const allStamps = JSON.parse(localStorage.getItem('stamps') || '{}');
        const currentStamps = allStamps[userId] || [];

        Object.entries(siteCoords).forEach(([geoIdStr, coords]) => {
          const geoId = Number(geoIdStr);
          if (currentStamps.includes(geoId)) return;
          const dist = haversine([userLng, userLat], coords);
          if (dist <= RADIUS_M) {
            currentStamps.push(geoId);
            changed = true;
          }
        });

        if (changed) {
          allStamps[userId] = currentStamps;
          localStorage.setItem('stamps', JSON.stringify(allStamps));
          setStampTick(t => t + 1);
        }
      },
      (err) => console.warn('GPS error:', err.message),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [allFeatures]);

  return (
    <div className="min-h-screen bg-[#F2DCD1] text-[#333333] relative overflow-y-auto md:overflow-hidden pt-12 md:pt-0">

      {/* Navbar — SOLO visible en mobile (md:hidden). Estilo gob.mx.
           Incluye: selector ES/EN, menú hamburguesa, enlaces Inicio,
           Destinos (dropdown), Mapa interactivo, Bases, FAQ.
           Fijo en parte superior con `fixed top-0`, fondo oscuro #343a40.
           El padding-top del contenedor principal (pt-12) compensa su altura. */}
      <div className="md:hidden">
        <NavBar activePage="home" />
      </div>

      {/* Preload instructions image */}
      <img src="/assets/instrucciones.png" alt="" className="hidden" />

      {showWelcome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="relative rounded-xl" style={{ width: isMobile ? '90vw' : '50vw', maxWidth: '500px' }}>
            <img
              src="/assets/bienvenida.png"
              alt="Bienvenida"
              className="w-full h-auto rounded-xl"
            />
            <button
              onClick={handleWelcomeNext}
              className="absolute top-2 right-2 flex items-center justify-center w-8 h-8 md:w-10 md:h-10 bg-black/50 hover:bg-black/70 text-white font-bold rounded-full transition cursor-pointer z-10 text-lg md:text-xl"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {showProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.75)' }}>
          <div className="relative bg-[#A72F26] rounded-xl overflow-hidden flex flex-col items-center p-8 gap-5" style={{ maxWidth: '420px', width: '90vw' }}>
            <button onClick={() => setShowProfile(false)} className="absolute top-3 right-3 text-white/60 hover:text-white text-2xl cursor-pointer">&times;</button>
            <h2 className="text-2xl font-bold text-white">Mi Perfil</h2>
            {currentUser && (
              <p className="text-white/80 text-base">{currentUser.nombre}</p>
            )}
            <div className="flex flex-col items-center gap-2">
              <span className="text-5xl">{explorer.emoji}</span>
              <span className="text-white font-semibold text-lg">{explorer.title}</span>
              {totalStamps === 0 && (
                <p className="text-white/60 text-sm text-center max-w-[250px]">Hasta obtener más sellos se te asignará tu rango</p>
              )}
            </div>
            <div className="w-full bg-white/10 rounded-xl p-4 flex flex-col items-center gap-2">
              <span className="text-white/60 text-sm">Sellos desbloqueados</span>
              <span className="text-white text-4xl font-bold">{totalStamps} / 15</span>
              <div className="w-full bg-white/20 rounded-full h-2.5">
                <div className="bg-[#81A9FF] h-2.5 rounded-full transition-all" style={{ width: `${(totalStamps / 15) * 100}%` }} />
              </div>
            </div>
            <button onClick={() => setShowProfile(false)} className="bg-[#81A9FF] hover:brightness-110 text-white font-semibold px-8 py-2 rounded-xl transition cursor-pointer" style={{ fontSize: '0.95rem' }}>
              Volver al mapa
            </button>
          </div>
        </div>
      )}

      <LluviaAcapulco />

      {/* Header image with horseshoe rain */}
      <div className="relative overflow-hidden -mt-4 md:-mt-16">
        <img
          src="/assets/encabezado.svg"
          alt=""
          className="w-full object-contain"
        />
        {/* Profile top-right */}
        <div id="profile-button" onClick={() => setShowProfile(true)} className="absolute top-8 md:top-16 right-10 md:right-16 z-30 flex items-center gap-1 md:gap-2 bg-white/10 backdrop-blur-sm rounded-full px-3 md:px-4 py-1.5 md:py-1.5 cursor-pointer hover:bg-white/20 transition">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-5 h-5 md:w-6 md:h-6">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
          <span className="text-white text-xs md:text-sm font-semibold whitespace-nowrap">
            {isMobile ? (currentUser?.nombre || 'Perfil') : `Mi Perfil ${currentUser ? `- ${currentUser.nombre}` : ''}`}
          </span>
        </div>
        {/* Help/Tour button top-right */}
        <div onClick={startTour} className="absolute top-8 md:top-16 right-2 md:right-4 z-30 flex items-center justify-center w-8 h-8 md:w-10 md:h-10 bg-white/10 backdrop-blur-sm rounded-full cursor-pointer hover:bg-white/20 transition text-lg md:text-xl font-bold" style={{ color: '#7BA2F4' }} title="Iniciar guía del portal">
          ?
        </div>
        {headerPieces.map((k) => (
          <img
            key={k.key}
            src="/assets/armadura.png"
            alt=""
            className="confetti-piece"
            style={{
              width: k.size,
              left: k.left,
              filter: 'brightness(0.7) sepia(1) hue-rotate(-10deg) saturate(2)',
              animation: `header-rain ${k.dur}s linear infinite ${k.delay}`,
            }}
          />
        ))}
      </div>

      <div className="h-2 md:h-14" />

      {/* Map + Cards */}
      <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6 px-4 md:px-8 py-4 md:pt-16">
        {/* Left: Map */}
        <div id="map-section" className="w-full md:flex-1 h-[350px] md:h-[550px] rounded-xl overflow-hidden" style={{ border: '4px solid #EE7E80' }}>
          <ScrollStory allFeatures={allFeatures} onSiteSelect={setSelectedSite} onSiteClick={handleMapSelect} selectedSite={selectedSite} />
        </div>

        {/* Ruta Histórica title — abajo del mapa en mobile, arriba de cards en desktop */}
        <div className="flex justify-center w-full md:hidden">
          <img src="/assets/ruta_historica_letras.png" alt="Ruta Histórica" className="w-full max-w-[300px] h-auto relative z-10" style={{ marginTop: '8px' }} />
        </div>

        {/* Right: Site name + Cards */}
        <div className="w-full md:w-[440px] flex flex-col items-center gap-3 md:gap-4 md:ml-auto md:mt-24" style={{ flexShrink: 0, marginTop: isMobile ? '-12px' : undefined }}>
          <div ref={cardSectionRef} />

          {/* Ruta Histórica title — solo visible en desktop, en mobile
              se renderiza fuera de esta columna (entre mapa y cards) */}
          <img src="/assets/ruta_historica_letras.png" alt="Ruta Histórica" className="w-full max-w-[300px] md:max-w-[380px] h-auto relative z-10 hidden md:block" style={{ marginTop: '-150px' }} />

          {/* Desktop: vertical carousel, Mobile: horizontal carousel */}
          <div id="cards-section" className="relative flex items-center justify-center" style={{ width: '100%', height: isMobile ? '280px' : '600px', isolation: 'isolate', zIndex: 20 }}>
            <button
              onClick={() => setSelectedSite(Math.max(0, selectedSite - 1))}
              className={`absolute z-50 pointer-events-auto text-[#EA582E] text-4xl cursor-pointer transition drop-shadow-lg ${isMobile ? 'left-0 top-1/2 -translate-y-1/2' : 'left-1/2 -translate-x-1/2'}`}
              style={{ textShadow: '0 2px 8px rgba(0,0,0,0.8)', top: isMobile ? undefined : -8 }}
            >{isMobile ? '❮' : <img src="/assets/flecha_up.png" alt="↑" className="h-8 w-auto" />}</button>
            {SVG_PUNTOS.map((site, idx) => {
              const offset = idx - selectedSite;
              const isVisible = offset === 0;
              const cardW = isMobile ? (idx === selectedSite ? '320px' : '200px') : (idx === selectedSite ? '400px' : '240px');
              const cardH = isMobile ? (idx === selectedSite ? '220px' : '140px') : cardW;
              return (
                <div
                  key={site.id}
                  onClick={() => setSelectedSite(idx)}
                  style={{
                    position: 'absolute',
                    width: cardW,
                    height: cardH,
                    transform: isMobile
                      ? `translateX(${offset * 220}px) scale(${idx === selectedSite ? 1 : 0.5})`
                      : `translateY(${offset * 240 + (idx === selectedSite ? -60 : 0)}px) scale(${idx === selectedSite ? 1 : 0.5})`,
                    opacity: isVisible ? (idx === selectedSite ? 1 : 0.6) : 0,
                    zIndex: idx === selectedSite ? 10 : 5 - Math.abs(offset),
                    transition: 'all 0.4s cubic-bezier(.4,0,.2,1)',
                    cursor: 'pointer',
                  }}
                  className="rounded-xl overflow-hidden flex-shrink-0"
                >
                  <img
                    src={isMobile ? `/assets/card_mobile_${idx}.png` : (idx < 15 ? `/assets/card_${idx}.svg` : `/assets/card_image${idx + 1}.png`)}
                    alt={site.name}
                    className="w-full h-full rounded-xl"
                    style={{ objectFit: 'fill' }}
                  />
                  <button
                    id={idx === selectedSite ? "conoce-mas-btn" : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowInfo(idx);
                    }}
                    /* Botón "Conoce más": 
                        - Ahora es transparente con texto grande y fuente Montserrat tanto en móvil como en PC. */
                    className="absolute font-bold rounded-full cursor-pointer transition whitespace-nowrap bg-transparent text-white hover:text-gray-200"
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      color: 'white',
                      padding: isMobile ? '10px 20px' : '14px 40px',
                      fontSize: isMobile ? '11.5px' : '1.2rem',
                      // En PC el botón está posicionado un poquito más arriba (42.5%) y exactamente centrado (left 50%)
                      // Para Hotel El Mirador (idx 13) en PC se posiciona un poquitito más arriba y a la izquierda.
                      bottom: isMobile ? '15.5%' : (idx === 13 ? '46%' : '42.5%'),
                      left: isMobile
                        ? `calc(50% + ${-70 + (buttonOffsets[0]?.x || 0)}px)`
                        : (idx === 13 ? '44.5%' : '50%'),
                      transform: isMobile
                        ? `translateY(${buttonOffsets[0]?.y || 0}px) translateX(-50%)`
                        : 'translateX(-50%)',
                    }}
                  >
                    Conoce más
                  </button>
                </div>
              );
            })}
            <button
              onClick={() => setSelectedSite(Math.min(SVG_PUNTOS.length - 1, selectedSite + 1))}
              className={`absolute z-50 pointer-events-auto text-[#EA582E] text-4xl cursor-pointer transition drop-shadow-lg ${isMobile ? 'right-2 top-1/2 -translate-y-1/2' : 'left-1/2 -translate-x-1/2'}`}
              style={{ textShadow: '0 2px 8px rgba(0,0,0,0.8)', bottom: isMobile ? undefined : 120 }}
            >{isMobile ? '❯' : <img src="/assets/flecha_up.png" alt="↓" className="h-8 w-auto" style={{ transform: 'rotate(180deg)' }} />}</button>
          </div>
        </div>
      </div>
      {/* Descarga PDF Image */}
      <div className="w-full relative z-10 mt-2 md:-mt-48">
        <div className="relative w-full">
          <img src="/assets/descarga_pdf.png" alt="Descargar PDF" className="w-full h-auto hidden md:block" />
          <img src="/assets/descarga_pdf_mobile.png" alt="Descargar PDF" className="w-full h-auto block md:hidden" />
          
          {/* Botón para Desktop (con texto) */}
          <button 
            className="download-button-overlay hidden md:flex"
            style={{ display: isMobile ? 'none' : 'flex' }}
          >
            Descarga nuestro PDF
          </button>

          {/* Botón para Móvil (con texto, centrado sobre el óvalo café de la imagen) */}
          <button 
            className="absolute md:hidden cursor-pointer flex items-center justify-center text-white font-bold" 
            style={{ 
              top: '34%', 
              left: '21%', 
              width: '64%', 
              height: '8%', 
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '15px',
              fontFamily: "'Montserrat', sans-serif"
            }}
            title="Descarga nuestro PDF"
          >
            Descarga nuestro PDF
          </button>
        </div>
      </div>

      {/* GovFooter — Pie de página institucional estilo gob.mx.
           Fondo #9D2449. Visible en PC y mobile. Reemplaza al anterior
           footer.png. Contiene logo, enlaces, redes sociales, denuncia. */}
      <div className="w-full relative z-10">
        <GovFooter />
      </div>

      {/* Info modal */}
      {showInfo >= 0 && (() => {
        const info = SITIOS_INFO[showInfo];
        const dir = textContents[`${showInfo}-direccion`] || info?.direccion;
        const hor = textContents[`${showInfo}-horario`] || info?.horario;
        const acc = textContents[`${showInfo}-acceso`] || info?.acceso;
        const desc = textContents[`${showInfo}-descripcion`] || info?.descripcion;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.85)' }}
            onClick={() => setShowInfo(-1)}
          >
            <div
              className="relative rounded-xl origin-center flex-shrink-0"
              style={{
                width: '380px',
                height: '535px',
                transform: `scale(${modalScale})`,
              }}
              onClick={e => e.stopPropagation()}
            >
              <img
                src={`/assets/info_${showInfo}.svg`}
                alt={SVG_PUNTOS[showInfo]?.name}
                className="w-full h-full object-cover rounded-xl"
              />
              
              {(() => {
                // Layouts exactos calculados a partir de las coordenadas de los iconos en los SVGs originales
                const getSiteLayout = (index) => {
                  if (index === 4) {
                    // Museo de las Ocho Regiones (Horario ajustado un poquito más abajo)
                    return { top: '27%', h1: '38px', h2: '61px' };
                  }
                  if (index === 5) {
                    // Museo de la Máscara (Horario ajustado un poquitito más abajo)
                    return { top: '26%', h1: '36px', h2: '70px' };
                  }
                  if (index === 6) {
                    // Museo Histórico Naval de Acapulco (Acceso/Costo ajustado un poquitito más arriba)
                    return { top: '26%', h1: '36px', h2: '72px' };
                  }
                  if (index === 7) {
                    // Edificio Oviedo (Todo ajustado más arriba, color de tipografía #A72F26)
                    return { top: '22%', h1: '105px', h2: '47px', color: '#A72F26' };
                  }
                  if (index === 11) {
                    // Hotel Misión (Todo ajustado en 24%, descripción aún más arriba, color de tipografía #A72F26)
                    return { top: '24%', h1: '112px', h2: '47px', color: '#A72F26', descMargin: '-mt-2' };
                  }
                  if (index === 8) {
                    // Plaza Juan Álvarez / Zócalo (Acceso ajustado más más abajo)
                    return { top: '26%', h1: '44px', h2: '64px', color: '#FFF4E5' };
                  }
                  if (index === 9) {
                    // Catedral (Dirección ajustada más arriba, Acceso/Horario se mantienen)
                    return { top: '28%', h1: '26px', h2: '99px', descMargin: 'mt-8' };
                  }
                  if (index === 10) {
                    // Murales de Sofía Bassi (Dirección en 25.5%, Acceso/Horario se mantienen)
                    return { top: '25.5%', h1: '40px', h2: '111px', descMargin: 'mt-6' };
                  }
                  if (index === 13) {
                    // Hotel El Mirador (Dirección un poco más arriba, Acceso se mantiene en su posición)
                    return { top: '18%', h1: '118px', h2: '47px' };
                  }
                  if (index === 12) {
                    // Monumento al Galeón de Manila (Dirección en 22%, Acceso ajustado un poco más arriba)
                    return { top: '22%', h1: '115px', h2: '47px' };
                  }
                  if (index === 14) {
                    // La Quebrada (Iconos en Y: 239, 310, 398, ajustado sustancialmente más arriba)
                    return { top: '24%', h1: '49px', h2: '61px' };
                  }
                  if (index === 3) {
                    // Fuerte de San Diego (Dirección ajustada un poco más abajo, color de tipografía #A72F26)
                    return { top: '27%', h1: '36px', h2: '128px', color: '#A72F26' };
                  }
                  if (index === 2) {
                    // Jardín del Puerto (Dirección/Horario ajustados, Descripción un poquitito más arriba)
                    return { top: '26%', h1: '36px', h2: '73px', descMargin: 'mt-2' };
                  }
                  if (index === 0) {
                    // El Malecón (Horario/Acceso ajustados, Descripción un poco más arriba)
                    return { top: '26%', h1: '34px', h2: '69px', descMargin: 'mt-2' };
                  }
                  if (index === 1) {
                    return { top: '24.5%', h1: '50px', h2: '87px', descMargin: 'mt-2' };
                  }
                  return { top: '30.7%', h1: '46px', h2: '47px' };
                };

                const layout = getSiteLayout(showInfo);
                const isHorFirst = [8].includes(showInfo);

                return (
                  <div
                    className={`absolute left-6 right-4 rounded-xl flex flex-col ${showInfo === 3 ? 'overflow-hidden' : 'pointer-events-none'}`}
                    style={getTextStyle(`block-${showInfo}`, {
                      top: layout.top,
                      color: layout.color || ((showInfo === 4 || showInfo === 8) ? '#E2797A' : '#FFFFFF')
                    })}
                  >
                    {isHorFirst ? (
                      <div className="p-4 flex flex-col shrink-0">
                        {dir && (
                          <div style={{ height: layout.h1, display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{dir}</p>
                          </div>
                        )}
                        {hor && (
                          <div style={{ height: layout.h2, display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{hor}</p>
                          </div>
                        )}
                        {acc && (
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{acc}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col p-4 shrink-0">
                        {dir && (
                          <div style={{ height: layout.h1, display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{dir}</p>
                          </div>
                        )}
                        {acc && (
                          <div style={{ height: layout.h2, display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{acc}</p>
                          </div>
                        )}
                        {hor && (
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{hor}</p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {[3, 14].includes(showInfo) ? (
                      <div className="overflow-y-auto fuerte-scroll max-h-[140px] px-4 pb-4">
                        {desc && (
                          <p className="text-xs mt-6 leading-relaxed text-justify outline-none">{desc}</p>
                        )}
                      </div>
                    ) : (
                      desc && (
                        <p className={`text-xs ${layout.descMargin || 'mt-6'} leading-relaxed text-justify px-4 pb-4 outline-none`}>{desc}</p>
                      )
                    )}
                  </div>
                );
              })()}

              <button
                onClick={() => setShowInfo(-1)}
                style={{
                  position: 'absolute', top: '12px', right: '12px',
                  background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none',
                  width: '32px', height: '32px', borderRadius: '50%',
                  fontSize: '18px', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                ✕
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState('siguiente');

  const handleNavigate = (p) => {
    if (p === 'siguiente') {
      localStorage.setItem('appPage', 'siguiente');
    } else {
      localStorage.removeItem('appPage');
    }
    setPage(p);
  };

  return (
    <>
      {page === 'landing' ? (
        <LandingPage onNavigate={handleNavigate} />
      ) : (
        <SiguientePage />
      )}
    </>
  );
}
