/* global process */
import express from 'express';
import { google } from 'googleapis';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import cors from 'cors';

// __dirname: Obtiene el directorio actual del módulo ES para resolver rutas relativas
const __dirname = dirname(fileURLToPath(import.meta.url));

// SHEET_ID: ID de la hoja de cálculo de Google donde se registran los usuarios
const SHEET_ID = '1gJuwVpqDZUsDE47zSlwmSqszQwHma6N3XomHdVKhh9A';

// Configura la autenticación usando una Cuenta de Servicio de Google Cloud (service-account.json)
const auth = new google.auth.GoogleAuth({
  keyFile: join(__dirname, 'service-account.json'),
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

// sheets: Cliente de la API de Google Sheets
const sheets = google.sheets({ version: 'v4', auth });

const app = express();

// Middlewares
app.use(cors()); // Habilita Cross-Origin Resource Sharing
app.use(express.json()); // Habilita parseo de JSON en peticiones POST

// Sirve archivos estáticos generados por la compilación del frontend (Vite)
app.use(express.static(join(__dirname, '..', 'dist')));

/**
 * POST /api/register
 * Registra los datos de un usuario agregándolos como una nueva fila en Google Sheets.
 * 
 * @name register
 * @path {POST} /api/register
 * @body {string} nombre - Nombre del usuario.
 * @body {number} edad - Edad del usuario.
 * @body {string} sexo - Género del usuario.
 * @body {string} [fecha] - Fecha del registro (opcional).
 */
app.post('/api/register', async (req, res) => {
  const { nombre, edad, sexo, fecha, email, uid } = req.body;
  
  // Validación de campos obligatorios
  if (!nombre || !edad || !sexo) {
    return res.status(400).json({ error: 'Faltan datos obligatorios (nombre, edad o sexo)' });
  }

  try {
    // Inserta una fila al final del rango A:G de la hoja
    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: 'A:G',
      valueInputOption: 'USER_ENTERED',
      requestBody: { 
        values: [[
          Date.now(), 
          nombre, 
          edad, 
          sexo, 
          fecha || new Date().toISOString(),
          email || '',
          uid || ''
        ]] 
      },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Error al guardar en Google Sheets:', err);
    res.status(500).json({ error: 'Error interno al guardar el registro' });
  }
});

/**
 * GET * (Fallback)
 * Redirige cualquier ruta no reconocida del frontend al index.html compilado para soportar Single Page App routing.
 */
app.get('{*path}', (req, res) => {
  res.sendFile(join(__dirname, '..', 'dist', 'index.html'));
});

// Puerto de escucha del servidor Express (3001 por defecto)
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor Express ejecutándose en http://localhost:${PORT}`));
