import http from 'node:http';
import type { AddressInfo } from 'node:net';

export const DEFAULT_DEV_PORT = 5173;
const MAX_PORT_ATTEMPTS = 20;

export const RELOAD_PATH = '/__hptx/reload';

const RELOAD_SCRIPT = `<script>(function(){function connect(){var es=new EventSource(${JSON.stringify(RELOAD_PATH)});es.onmessage=function(){location.reload()};es.onerror=function(){es.close();setTimeout(connect,500)};}connect();})();</script>`;

export interface DevServerOptions {
  /** Re-assemble and return HTML for `GET /`. Throws → 500 text page. */
  assemble: () => Promise<string>;
  /** Preferred port (default 5173). Falls back to the next free port on EADDRINUSE. */
  port?: number;
  host?: string;
}

export interface DevServer {
  url: string;
  port: number;
  close: () => Promise<void>;
  /** Push a reload event to all connected SSE clients. */
  sendReload: () => void;
}

function injectReloadScript(html: string): string {
  const idx = html.toLowerCase().lastIndexOf('</body>');
  if (idx === -1) return html + RELOAD_SCRIPT;
  return html.slice(0, idx) + RELOAD_SCRIPT + html.slice(idx);
}

function listen(server: http.Server, port: number, host: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const onError = (err: NodeJS.ErrnoException) => {
      server.off('listening', onListening);
      reject(err);
    };
    const onListening = () => {
      server.off('error', onError);
      const addr = server.address() as AddressInfo;
      resolve(addr.port);
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, host);
  });
}

/** Built-in preview server: assemble on `/`, SSE reload on `/__hptx/reload`. */
export async function startDevServer(opts: DevServerOptions): Promise<DevServer> {
  const host = opts.host ?? '127.0.0.1';
  const preferred = opts.port ?? DEFAULT_DEV_PORT;
  const clients = new Set<http.ServerResponse>();

  const server = http.createServer(async (req, res) => {
    const url = (req.url ?? '/').split('?')[0] ?? '/';

    if (url === RELOAD_PATH) {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store',
        Connection: 'keep-alive',
      });
      res.write(': connected\n\n');
      clients.add(res);
      req.on('close', () => {
        clients.delete(res);
      });
      return;
    }

    if (url !== '/' && url !== '/index.html') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    try {
      const html = injectReloadScript(await opts.assemble());
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(html);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      console.error(message);
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(message);
    }
  });

  let port = preferred;
  let lastErr: unknown;
  for (let i = 0; i < MAX_PORT_ATTEMPTS; i++) {
    try {
      port = await listen(server, preferred + i, host);
      lastErr = undefined;
      break;
    } catch (err) {
      lastErr = err;
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== 'EADDRINUSE') throw err;
      // try next port
    }
  }
  if (lastErr !== undefined) throw lastErr;

  const sendReload = () => {
    for (const client of clients) {
      client.write('data: reload\n\n');
    }
  };

  return {
    url: `http://${host}:${port}/`,
    port,
    sendReload,
    close: () =>
      new Promise((resolve, reject) => {
        for (const client of clients) {
          client.end();
        }
        clients.clear();
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
