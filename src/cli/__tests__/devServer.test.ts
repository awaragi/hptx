import http from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_DEV_PORT, RELOAD_PATH, startDevServer, type DevServer } from '../devServer.ts';

const servers: DevServer[] = [];

afterEach(async () => {
  while (servers.length) {
    const s = servers.pop()!;
    await s.close();
  }
});

async function occupyPort(port: number): Promise<http.Server> {
  const blocker = http.createServer((_req, res) => {
    res.end('busy');
  });
  await new Promise<void>((resolve, reject) => {
    blocker.once('error', reject);
    blocker.listen(port, '127.0.0.1', () => resolve());
  });
  return blocker;
}

describe('startDevServer', () => {
  it('serves assembled HTML on GET / with the reload script', async () => {
    const server = await startDevServer({
      port: 0,
      assemble: async () => '<html><body><p>hi</p></body></html>',
    });
    servers.push(server);

    const res = await fetch(server.url);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const html = await res.text();
    expect(html).toContain('<p>hi</p>');
    expect(html).toContain(RELOAD_PATH);
    expect(html.toLowerCase().indexOf('eventsource')).toBeGreaterThan(-1);
    expect(html.toLowerCase().lastIndexOf('</body>')).toBeGreaterThan(html.indexOf(RELOAD_PATH));
  });

  it('returns 404 for unknown paths', async () => {
    const server = await startDevServer({
      port: 0,
      assemble: async () => '<html><body></body></html>',
    });
    servers.push(server);

    const res = await fetch(new URL('/nope', server.url));
    expect(res.status).toBe(404);
    expect(await res.text()).toBe('Not found');
  });

  it('falls back to the next free port when the preferred port is occupied', async () => {
    const blocker = await occupyPort(DEFAULT_DEV_PORT);
    try {
      const server = await startDevServer({
        port: DEFAULT_DEV_PORT,
        assemble: async () => '<html><body>ok</body></html>',
      });
      servers.push(server);
      expect(server.port).toBeGreaterThan(DEFAULT_DEV_PORT);
      const res = await fetch(server.url);
      expect(res.status).toBe(200);
      expect(await res.text()).toContain('ok');
    } finally {
      await new Promise<void>((resolve, reject) => {
        blocker.close((err) => (err ? reject(err) : resolve()));
      });
    }
  });

  it('returns a 500 text page when assemble throws', async () => {
    const server = await startDevServer({
      port: 0,
      assemble: async () => {
        throw new Error('assemble failed');
      },
    });
    servers.push(server);

    const res = await fetch(server.url);
    expect(res.status).toBe(500);
    expect(await res.text()).toBe('assemble failed');
  });
});
