import express from 'express';

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function readTask(req) {
  if (!req.is('application/json')) {
    fail(415, 'Content-Type must be application/json.');
  }
  const { title, description } = req.body ?? {};
  if (typeof title !== 'string' || typeof description !== 'string' ||
      !title.trim() || !description.trim()) {
    fail(400, 'Title and description must be non-empty strings.');
  }
  return { title: title.trim(), description: description.trim() };
}

function positiveInteger(value, name, maximum = Number.MAX_SAFE_INTEGER) {
  const number = Number(value);
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value) ||
      !Number.isSafeInteger(number) || number > maximum) {
    fail(400, name + ' must be an integer from 1 through ' + maximum + '.');
  }
  return number;
}

export function createApp() {
  const app = express();
  const tasks = new Map();
  let nextId = 1;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.param('id', (req, res, next, value) => {
    const id = positiveInteger(value, 'Task ID');
    req.task = tasks.get(id);
    if (!req.task) fail(404, 'Task not found.');
    next();
  });

  app.get('/tasks', (req, res) => {
    const { q = '', sort = 'id', order = 'asc', page, limit } = req.query;
    if (typeof q !== 'string' || !['id', 'title'].includes(sort) ||
        !['asc', 'desc'].includes(order)) {
      fail(400, 'Use a single q value, sort=id or title, and order=asc or desc.');
    }

    const query = q.trim().toLowerCase();
    const matches = [...tasks.values()].filter(({ title, description }) =>
      title.toLowerCase().includes(query) || description.toLowerCase().includes(query)
    );
    const direction = order === 'asc' ? 1 : -1;
    matches.sort((left, right) => {
      const difference = sort === 'title'
        ? left.title.localeCompare(right.title, 'en', { sensitivity: 'base' })
        : left.id - right.id;
      return direction * difference || left.id - right.id;
    });

    if (page === undefined && limit === undefined) return res.json(matches);
    const size = positiveInteger(limit ?? '20', 'Limit', 100);
    const current = positiveInteger(page ?? '1', 'Page');
    const offset = (current - 1) * size;
    res.set('X-Total-Count', String(matches.length));
    return res.json(matches.slice(offset, offset + size));
  });

  app.get('/tasks/:id', (req, res) => res.json(req.task));

  app.post('/tasks', (req, res) => {
    const fields = readTask(req);
    const task = { id: nextId++, ...fields };
    tasks.set(task.id, task);
    res.location('/tasks/' + task.id).status(201).json(task);
  });

  app.put('/tasks/:id', (req, res) => {
    const task = { id: req.task.id, ...readTask(req) };
    tasks.set(task.id, task);
    res.json(task);
  });

  app.delete('/tasks/:id', (req, res) => {
    tasks.delete(req.task.id);
    res.status(204).end();
  });

  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Malformed JSON body.' });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'JSON body exceeds 32 KB.' });
    }
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error(error);
    return res.status(500).json({ error: 'Unexpected server error.' });
  });

  return app;
}
