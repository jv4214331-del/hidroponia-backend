const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('./server');

test('HTTP: empty, invalid, saved, retrieved and disk failure', async t => {
  let current = null;
  const store = { latest: () => current, save: row => { current = row; } };
  const server = createApp(store).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await require('node:events').once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/lecturas';
  const get = () => fetch(url + '/ultima');
  const post = body => fetch(url, { method: 'POST', body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' } });
  assert.equal((await get()).status, 404);
  assert.equal((await post({})).status, 400);
  assert.equal((await post({ ph: 7, fecha: 'invalid' })).status, 400);
  const malformed = await fetch(url, { method: 'POST', body: '{', headers: { 'Content-Type': 'application/json' } });
  assert.equal(malformed.status, 400);
  const result = await (await post({ ph: 6 })).json();
  assert.equal(result.guardado.valores.ph, 6);
  assert.deepEqual(await (await get()).json(), result.guardado);
  store.save = () => { throw Error('disk'); };
  assert.equal((await post({ ph: 8 })).status, 500);
  assert.deepEqual(await (await get()).json(), result.guardado);
  store.latest = () => { throw Error('corrupt'); };
  assert.equal((await get()).status, 500);
});
