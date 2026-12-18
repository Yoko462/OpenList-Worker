import { Hono } from 'hono';

type Bindings = {
  mi_biblioteca_db: D1Database;
  API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', async (c, next) => {
  if (!c.env.API_KEY) return c.json({ ok: false, error: 'API_KEY no configurada' }, 500);
  if (c.req.header('X-API-Key') !== c.env.API_KEY) return c.json({ ok: false, error: 'Unauthorized' }, 401);
  await next();
});

function deviceId(c: any): string | null {
  const id = c.req.header('X-Device-Id');
  return id && id.length >= 8 ? id : null;
}

app.get('/sections', async (c) => {
  const dev = deviceId(c);
  if (!dev) return c.json({ ok: false, error: 'X-Device-Id requerido' }, 400);
  const { results } = await c.env.mi_biblioteca_db
    .prepare('SELECT id, name, icon, color, position FROM sections WHERE device_id = ? ORDER BY position ASC, id ASC')
    .bind(dev).all();
  return c.json({ ok: true, data: results });
});

app.post('/sections', async (c) => {
  const dev = deviceId(c);
  if (!dev) return c.json({ ok: false, error: 'X-Device-Id requerido' }, 400);
  const body = await c.req.json<{ name: string; icon?: string; color?: string }>();
  if (!body.name || !body.name.trim()) return c.json({ ok: false, error: 'name obligatorio' }, 400);
  const last = await c.env.mi_biblioteca_db
    .prepare('SELECT COALESCE(MAX(position), -1) AS m FROM sections WHERE device_id = ?')
    .bind(dev).first<{ m: number }>();
  const pos = (last?.m ?? -1) + 1;
  const r = await c.env.mi_biblioteca_db
    .prepare('INSERT INTO sections (name, icon, color, position, device_id) VALUES (?, ?, ?, ?, ?)')
    .bind(body.name.trim(), body.icon ?? null, body.color ?? null, pos, dev).run();
  return c.json({ ok: true, data: { id: r.meta.last_row_id, name: body.name.trim(), icon: body.icon ?? null, color: body.color ?? null, position: pos } }, 201);
});

app.put('/sections/:id', async (c) => {
  const dev = deviceId(c);
  if (!dev) return c.json({ ok: false, error: 'X-Device-Id requerido' }, 400);
  const id = c.req.param('id');
  const body = await c.req.json<{ name?: string; position?: number }>();
  if (body.name !== undefined) {
    if (!body.name.trim()) return c.json({ ok: false, error: 'name vacío' }, 400);
    await c.env.mi_biblioteca_db.prepare('UPDATE sections SET name = ? WHERE id = ? AND device_id = ?')
      .bind(body.name.trim(), id, dev).run();
  }
  if (body.position !== undefined) {
    await c.env.mi_biblioteca_db.prepare('UPDATE sections SET position = ? WHERE id = ? AND device_id = ?')
      .bind(body.position, id, dev).run();
  }
  return c.json({ ok: true });
});

app.delete('/sections/:id', async (c) => {
  const dev = deviceId(c);
  if (!dev) return c.json({ ok: false, error: 'X-Device-Id requerido' }, 400);
  await c.env.mi_biblioteca_db.prepare('DELETE FROM sections WHERE id = ? AND device_id = ?')
    .bind(c.req.param('id'), dev).run();
  return c.json({ ok: true });
});

app.get('/sections/:id/items', async (c) => {
  const dev = deviceId(c);
  if (!dev) return c.json({ ok: false, error: 'X-Device-Id requerido' }, 400);
  const { results } = await c.env.mi_biblioteca_db
    .prepare('SELECT * FROM items WHERE section_id = ? AND device_id = ? ORDER BY position ASC, id ASC')
    .bind(c.req.param('id'), dev).all();
  return c.json({ ok: true, data: results });
});

app.post('/sections/:id/items', async (c) => {
  const dev = deviceId(c);
  if (!dev) return c.json({ ok: false, error: 'X-Device-Id requerido' }, 400);
  const secId = c.req.param('id');
  const body = await c.req.json<{ title: string; content?: string; type?: string; notes?: string }>();
  if (!body.title || !body.title.trim()) return c.json({ ok: false, error: 'title obligatorio' }, 400);
  const last = await c.env.mi_biblioteca_db
    .prepare('SELECT COALESCE(MAX(position), -1) AS m FROM items WHERE section_id = ? AND device_id = ?')
    .bind(secId, dev).first<{ m: number }>();
  const pos = (last?.m ?? -1) + 1;
  const r = await c.env.mi_biblioteca_db
    .prepare('INSERT INTO items (section_id, title, content, type, notes, position, device_id) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(secId, body.title.trim(), body.content ?? null, body.type ?? 'string', body.notes ?? null, pos, dev).run();
  return c.json({ ok: true, data: { id: r.meta.last_row_id, section_id: Number(secId), title: body.title.trim(), content: body.content ?? null, type: body.type ?? 'string', notes: body.notes ?? null, position: pos, is_favorite: 0 } }, 201);
});

app.put('/items/:id', async (c) => {
  const dev = deviceId(c);
  if (!dev) return c.json({ ok: false, error: 'X-Device-Id requerido' }, 400);
  const id = c.req.param('id');
  const body = await c.req.json<{ title?: string; content?: string; is_favorite?: number; notes?: string; position?: number }>();
  if (body.is_favorite !== undefined) {
    await c.env.mi_biblioteca_db.prepare('UPDATE items SET is_favorite = ? WHERE id = ? AND device_id = ?')
      .bind(body.is_favorite, id, dev).run();
  }
  if (body.title !== undefined) {
    await c.env.mi_biblioteca_db.prepare('UPDATE items SET title = ?, content = ?, notes = ? WHERE id = ? AND device_id = ?')
      .bind(body.title.trim(), body.content ?? null, body.notes ?? null, id, dev).run();
  }
  if (body.position !== undefined) {
    await c.env.mi_biblioteca_db.prepare('UPDATE items SET position = ? WHERE id = ? AND device_id = ?')
      .bind(body.position, id, dev).run();
  }
  return c.json({ ok: true });
});

app.delete('/items/:id', async (c) => {
  const dev = deviceId(c);
  if (!dev) return c.json({ ok: false, error: 'X-Device-Id requerido' }, 400);
  await c.env.mi_biblioteca_db.prepare('DELETE FROM items WHERE id = ? AND device_id = ?')
    .bind(c.req.param('id'), dev).run();
  return c.json({ ok: true });
});

export default app;