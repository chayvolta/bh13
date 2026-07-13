# Guía de Arquitectura y Desarrollo - Geoportal Acapulco Histórico

Esta guía proporciona una visión general de la arquitectura del proyecto, la estructura de directorios y el flujo de datos para ayudar a nuevos desarrolladores a comprender el funcionamiento interno del Geoportal.

---

## 🏗️ Arquitectura General

El Geoportal es una aplicación web interactiva que combina mapas en 3D con narrativas multimedia sincronizadas con el desplazamiento vertical (scroll).

### Tecnologías Clave:
* **Frontend**: React (Vite) + Tailwind CSS para estilos de interfaz.
* **Motor de Mapas**: MapLibre GL JS con renderizado 3D de terreno por raster dem (Terrarium).
* **Gestión de Estado**: React Context API para un flujo de datos centralizado y reactivo.
* **Autenticación y Check-ins**: Supabase (PostgreSQL en la nube).
* **Registro de Usuarios (Opcional)**: Servidor Node.js/Express local que escribe en Google Sheets.

---

## 📂 Estructura del Código

```
Tianguis1/
├── server/                   # Backend Node.js
│   ├── index.js              # Servidor Express y Google Sheets API
│   └── service-account.json  # Credenciales de Google Cloud
├── src/                      # Frontend React
│   ├── components/           # Componentes de UI y el Mapa
│   │   ├── Auth/             # LoginModal y menú de usuario
│   │   ├── Checkin/          # Modal para registrar visitas en el mapa
│   │   ├── Profile/          # Perfil de usuario y estadísticas
│   │   ├── Map.jsx           # Componente principal de MapLibre 3D
│   │   └── ScrollStory.jsx   # Lógica del scroll narrativo
│   ├── context/              # Estado global (AppContext y AuthContext)
│   ├── hooks/                # Lógica reusable (GeoJSON, KML, Hash URL)
│   ├── lib/                  # Cliente Supabase
│   ├── utils/                # Funciones de utilidad geométrica y datos
│   ├── App.jsx               # Maquetación global e integrador
│   ├── main.jsx              # Punto de entrada de React
│   └── index.css             # Estilos globales y Tailwind CSS
├── public/                   # Archivos estáticos y base de datos local
│   └── data/
│       └── sitios.geojson    # Datos geográficos oficiales de los sitios
└── scripts/                  # Herramientas auxiliares de Python (desarrollo)
```

---

## 🔄 Flujo de Datos y Estado Global

La aplicación utiliza dos contextos globales de React para evitar la perforación de propiedades (*prop drilling*):

### 1. `AppContext` (Estado del Mapa e Interacción)
Ubicación: [AppContext.jsx](file:///d:/Desarrollos/Tianguis1/src/context/AppContext.jsx)
Maneja la sincronización interactiva:
* `allFeatures`: Lista completa de sitios del GeoJSON.
* `selectedId` / `selectedFeature`: Sitio que está actualmente enfocado en pantalla y detallado.
* `filteredIds` / `filteredFeatures`: Sitios visibles según la categoría o filtros aplicados.
* `layers` / `dynamicLayers`: Capas adicionales (KML, KMZ, etc.) cargadas de forma dinámica en el mapa.
* `currentBasemap`: Alternador entre mapa de calles (`streets`) y satélite (`satellite`).

### 2. `AuthContext` (Autenticación)
Ubicación: [AuthContext.jsx](file:///d:/Desarrollos/Tianguis1/src/context/AuthContext.jsx)
Interactúa con el cliente Supabase:
* Controla si hay un usuario logueado (`user`).
* Proporciona funciones de inicio de sesión (`signUp`, `signIn`, `signOut`).

---

## 🗺️ Componente de Mapa (`Map.jsx`)

Ubicación: [Map.jsx](file:///d:/Desarrollos/Tianguis1/src/components/Map.jsx)

El mapa se implementa usando **MapLibre GL JS**. Configura:
1. **Terreno 3D**: Carga los datos de elevación Terrarium de AWS y aplica exageración del terreno.
2. **Capas Base**: Carga imágenes ráster de Esri (Satélite) y OpenStreetMap (Calles).
3. **Puntos del GeoJSON**: Renderiza círculos interactivos con su número correspondiente.
4. **Interactividad**:
   * Al hacer clic en un marcador, se dispara `selectSite(id)`, actualizando el contexto global.
   * Al cambiar el sitio seleccionado, el mapa realiza un vuelo suave (`flyTo`) con coordenadas de destino y ángulos de elevación configurados.

---

## 📜 Scroll Narrativo (`ScrollStory.jsx`)

Ubicación: [ScrollStory.jsx](file:///d:/Desarrollos/Tianguis1/src/components/ScrollStory.jsx)

Este componente genera la columna izquierda con las fichas de las narraciones históricas.
* Usa **Intersection Observer API** en JavaScript para detectar qué sección de la historia está visible en pantalla mientras el usuario hace scroll.
* Cuando una sección entra en el foco central, notifica al contexto (`selectSite`), forzando al mapa a volar hacia ese punto geográfico.
* Permite una experiencia interactiva sincronizada en ambas direcciones (hacer scroll en el texto mueve el mapa; hacer clic en el mapa desliza el texto al lugar correcto).

---

## ⚡ Ganchos Personalizados (Custom Hooks)

* **`useGeoJSON`**: Carga el archivo central `sitios.geojson` al iniciar la aplicación y pobla el estado `allFeatures`.
* **`useHashState`**: Sincroniza el sitio seleccionado con el hash de la URL (`#site=3`). Esto permite el acceso directo y compartir enlaces de ubicaciones específicas.
* **`useLayerData`**: Analiza archivos KML/KMZ de capas adicionales importados por el usuario y los convierte en formato GeoJSON compatible con MapLibre.
* **`useCheckins`**: Gestiona las visitas registradas por los usuarios autenticados para mostrar pines de check-in en el mapa.

---

## 🛠️ Guía del Servidor (`server/index.js`)

Ubicación: [index.js](file:///d:/Desarrollos/Tianguis1/server/index.js)

El servidor es una pequeña API REST construida con Express:
* **Google Sheets API**: Usa una cuenta de servicio de Google Cloud (`service-account.json`) para registrar datos de visitas y eventos desde un formulario de contacto directo en un Spreadsheet de Google centralizado.
* **Middleware**: Configurado con CORS y JSON parsing.
* **Despliegue**: En producción, sirve los archivos compilados de la carpeta `dist`.

---

## 🚀 Comandos Útiles de Desarrollo

Para poner en marcha la aplicación localmente:

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Iniciar base de datos / servidor backend**:
   ```bash
   npm run server
   ```

3. **Iniciar el servidor web de desarrollo (Vite)**:
   ```bash
   npm run dev
   ```

4. **Compilar para producción**:
   ```bash
   npm run build
   ```
