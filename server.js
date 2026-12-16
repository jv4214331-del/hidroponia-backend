'use strict';

const express = require('express');
const cors = require('cors');
const path = require('node:path');
const { parseReading, fileStore, sensors } = require('./readings');

function createApp(store = fileStore(path.join(__dirname, 'lecturas.json'))) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/', (_req, res) => res.json({
    ok: true,
    servicio: 'Backend Nube - Hidroponía Pro',
    rutas: ['GET /lecturas/ultima', 'POST /lecturas'],
  }));

  app.get('/lecturas/ultima', (_req, res) => {
    const latest = store.latest();
    if (!latest) return res.status(404).json({ error: 'Todavía no hay ninguna lectura guardada.' });
    return res.json(latest);
  });

  app.post('/lecturas', (req, res) => {
    const reading = parseReading(req.body);
    if (!reading) {
      return res.status(400).json({
        error: 'Revisa la fecha y envía al menos una lectura numérica. Claves esperadas: ' + sensors.join(', '),
      });
    }
    store.save(reading);
    return res.json({ ok: true, guardado: reading });
  });

  app.use((req, res) => {
    res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.path}` });
  });

  app.use((error, _req, res, _next) => {
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ error: 'Solicitud inválida.' });
    }
    console.error('Error procesando lectura:', error.code || error.name);
    return res.status(500).json({ error: 'No se pudo procesar la lectura.' });
  });
  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createApp().listen(port, () => console.log('Backend Nube · puerto ' + port));
}

module.exports = { createApp };
