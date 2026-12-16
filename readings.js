'use strict';

const fs = require('node:fs');
const { randomUUID } = require('node:crypto');

const sensors = [
  'ph', 'conductividad_ce', 'nitrogeno_n', 'fosforo_p',
  'potasio_k', 'temperatura', 'humedad',
];

function parseReading(body, now = () => new Date().toISOString()) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const input = body.valores && typeof body.valores === 'object' ? body.valores : body;
  const entries = sensors.filter(key => Number.isFinite(input[key]))
    .map(key => [key, input[key]]);
  return entries.length ? { fecha: body.fecha || now(), valores: Object.fromEntries(entries) } : null;
}

function fileStore(path) {
  return {
    latest() {
      try {
        return JSON.parse(fs.readFileSync(path, 'utf8'));
      } catch (error) {
        if (error.code === 'ENOENT') return null;
        throw error;
      }
    },
    save(reading) {
      // Write in the same directory so rename replaces the snapshot atomically.
      const temp = path + '.' + randomUUID() + '.tmp';
      try {
        fs.writeFileSync(temp, JSON.stringify(reading), { flag: 'wx', mode: 0o600 });
        fs.renameSync(temp, path);
      } catch (error) {
        fs.rmSync(temp, { force: true });
        throw error;
      }
    },
  };
}

module.exports = { parseReading, fileStore, sensors };
