import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/server.js';
import Task from '../src/models/Task.js';
import { once } from 'node:events';

async function runServer(app, exercise) {
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    await exercise(origin + '/api');
  } finally {
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
        server.closeAllConnections();
      });
    }
  }
}

function request(base, path, method = 'GET', body, token) {
  return fetch(base + path, {
    method, signal: AbortSignal.timeout(5000),
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

const uri = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/taskflow_grade';
assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?\//,
  'Use a local MongoDB instance for grading, with TEST_MONGO_URI if needed.');
const dbName = 'taskflow_grade_' + randomUUID().replaceAll('-', '');

async function withDatabase(exercise) {
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  try { await exercise(); }
  finally {
    try { await mongoose.connection.dropDatabase(); }
    finally { await mongoose.disconnect(); }
  }
}

async function checkCrud(base) {
  const title = 'Test Autograder Task';
  assert.equal((await request(base, '/tasks', 'POST', { title: '  ' })).status, 400);
  const create = await request(base, '/tasks', 'POST', { title });
  assert.equal(create.status, 201, 'POST should return HTTP 201');
  const { id } = await create.json();
  assert.ok(id, 'POST should return a task ID');

  const get = await request(base, '/tasks');
  assert.equal(get.status, 200);
  const tasks = await get.json();
  assert.ok(Array.isArray(tasks), 'GET should return an array');
  assert.ok(tasks.some(task => task.id === id && task.title === title), 'Created task should appear in GET response');

  assert.equal((await request(base, '/tasks/' + id, 'PATCH', { status: 'unknown' })).status, 400);
  const update = await request(base, '/tasks/' + id, 'PATCH', { status: 'done' });
  assert.equal(update.status, 200);
  assert.equal((await update.json()).status, 'done');
  const removed = await request(base, '/tasks/' + id, 'DELETE');
  assert.equal(removed.status, 204);
  assert.equal(await removed.text(), '');
  assert.equal((await request(base, '/tasks/' + id, 'DELETE')).status, 404);
}

test('MongoDB API validates requests and supports task CRUD', { timeout: 20000 }, () => withDatabase(async () => {
  await runServer(app, checkCrud);

  let id;
  await runServer(app, async base => {
    const response = await request(base, '/tasks', 'POST', { title: 'Persist across server restart' });
    assert.equal(response.status, 201);
    ({ id } = await response.json());
  });
  assert.equal((await Task.findById(id))?.title, 'Persist across server restart');
  await runServer(app, async base => {
    const response = await request(base, '/tasks');
    assert.equal(response.status, 200);
    assert.ok((await response.json()).some(task => task.id === id), 'The database must persist tasks.');
    assert.equal((await request(base, '/tasks/invalid-id', 'PATCH', { status: 'done' })).status, 404);
  });
}));
