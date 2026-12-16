const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fileStore, parseReading } = require('./readings');

test('flat and nested values: keep zero, exclude unknown and nonfinite fields', () => {
  const valores = { ph: 0, humedad: 65 };
  assert.deepEqual(parseReading({ ...valores, otro: 3, temperatura: Infinity }, () => '2026-12-16T00:00:00Z'),
    { fecha: '2026-12-16T00:00:00Z', valores });
  assert.deepEqual(parseReading({ fecha: '2026-08-24T13:47:22.421334', valores }), { fecha: '2026-08-24T13:47:22.421334', valores });
  assert.equal(parseReading({ ph: '7' }), null);
  assert.equal(parseReading({ ph: 7, fecha: {} }), null);
  assert.equal(parseReading({ ph: 7, fecha: 'invalid' }), null);
});

test('missing file, replacement, corrupt input and failed rename', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lecturas-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'latest.json');
  const store = fileStore(file);
  assert.equal(store.latest(), null);
  store.save(parseReading({ ph: 5 }));
  const row = parseReading({ ph: 6 }); store.save(row);
  assert.deepEqual(fileStore(file).latest(), row);
  fs.writeFileSync(file, '{');
  assert.throws(() => store.latest(), SyntaxError);
  fs.writeFileSync(file, 'null');
  assert.throws(() => store.latest(), /Invalid reading/);
  fs.mkdirSync(path.join(dir, 'blocked'));
  assert.throws(() => fileStore(path.join(dir, 'blocked')).save({ ph: 7 }));
  assert.equal(fs.readdirSync(dir).length, 2);
});
