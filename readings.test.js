const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fileStore, parseReading } = require('./readings');

test('flat and nested values: keep zero, exclude unknown and nonfinite fields', () => {
  const valores = { ph: 0, humedad: 65 };
  assert.deepEqual(parseReading({ ...valores, otro: 3, temperatura: Infinity }, () => 'now'),
    { fecha: 'now', valores });
  assert.deepEqual(parseReading({ fecha: 'a', valores }), { fecha: 'a', valores });
  assert.equal(parseReading({ ph: '7' }), null);
});

test('missing file, replacement, corrupt input and failed rename', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lecturas-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'latest.json');
  const store = fileStore(file);
  assert.equal(store.latest(), null);
  store.save({ ph: 5 });
  store.save({ ph: 6 });
  assert.deepEqual(fileStore(file).latest(), { ph: 6 });
  fs.writeFileSync(file, '{');
  assert.throws(() => store.latest(), SyntaxError);
  fs.mkdirSync(path.join(dir, 'blocked'));
  assert.throws(() => fileStore(path.join(dir, 'blocked')).save({ ph: 7 }));
  assert.equal(fs.readdirSync(dir).length, 2);
});
