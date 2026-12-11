import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { createApp } from './app.js';

let server;
let base;

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});

after(async () => {
  if (server?.listening) {
    server.close();
    await once(server, 'close');
  }
});

const json = { 'Content-Type': 'application/json' };

async function write(path, method, body) {
  return fetch(base + path, { method, headers: json, body: JSON.stringify(body) });
}

test('creates, lists, reads, replaces and deletes a task', async () => {
  assert.deepEqual(await (await fetch(base + '/tasks')).json(), []);
  const created = await write('/tasks', 'POST', { title: ' Draft ', description: 'Outline work' });
  assert.equal(created.status, 201);
  const path = created.headers.get('location');
  const task = { id: 1, title: 'Draft', description: 'Outline work' };
  assert.deepEqual(await created.json(), task);
  assert.deepEqual(await (await fetch(base + '/tasks')).json(), [task]);
  assert.deepEqual(await (await fetch(base + path)).json(), task);

  const updated = await write(path, 'PUT', { title: 'Ready', description: 'Review work' });
  assert.equal(updated.status, 200);
  assert.deepEqual(await updated.json(), { ...task, title: 'Ready', description: 'Review work' });
  const deleted = await fetch(base + path, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  assert.equal(await deleted.text(), '');
  assert.equal((await fetch(base + path)).status, 404);
  assert.equal((await write(path, 'PUT', task)).status, 404);
  assert.equal((await fetch(base + path, { method: 'DELETE' })).status, 404);
});

test('validates request bodies, IDs, media types and query parameters', async () => {
  for (const body of [{ title: ' ' }, { title: 1, description: 'x' }, null, []]) {
    assert.equal((await write('/tasks', 'POST', body)).status, 400);
  }
  assert.equal((await fetch(base + '/tasks', { method: 'POST', headers: json, body: '{' })).status, 400);
  assert.equal((await fetch(base + '/tasks', { method: 'POST', body: 'Draft' })).status, 415);
  assert.equal((await fetch(base + '/tasks/not-an-id')).status, 400);
  assert.equal((await fetch(base + '/missing')).status, 404);
  for (const query of ['limit=101', 'page=0', 'q=a&q=b', 'sort=unknown', 'order=unknown']) {
    assert.equal((await fetch(base + '/tasks?' + query)).status, 400);
  }
});

test('filters before sorting and paginating, without changing stored tasks', async () => {
  for (const [title, description] of [['Zulu', 'Draft'], ['Alpha', 'Draft'], ['Other', 'Review']]) {
    assert.equal((await write('/tasks', 'POST', { title, description })).status, 201);
  }
  const result = await fetch(base + '/tasks?q=DRAFT&sort=title&order=desc&page=2&limit=1');
  assert.equal(result.status, 200);
  assert.equal(result.headers.get('x-total-count'), '2');
  assert.deepEqual((await result.json()).map(({ title }) => title), ['Alpha']);
  assert.equal((await (await fetch(base + '/tasks')).json()).length, 3);
});
