import { defineConfig } from 'astro/config';
import { rm } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { handleInquiry } from '../inquiry-worker/worker.mjs';
const release = process.env.SITE_RELEASE === 'true';
export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
  vite: { plugins: [{ name: 'local-inquiry-endpoint', configureServer(server) {
    server.middlewares.use('/api/inquire', async (incoming, outgoing) => {
      try {
        const origin = `http://${incoming.headers.host}`;
        const request = new Request(`${origin}/api/inquire`, { method: incoming.method, headers: incoming.headers,
          ...(incoming.method !== 'GET' && incoming.method !== 'HEAD' ? { body: Readable.toWeb(incoming), duplex: 'half' } : {}) });
        // Preview never sends live mail. The separately configured Worker handles delivery.
        const response = await handleInquiry(request, { ALLOWED_ORIGINS: origin });
        outgoing.writeHead(response.status, Object.fromEntries(response.headers));
        outgoing.end(await response.text());
      } catch { outgoing.writeHead(503, { 'Content-Type': 'application/json' }); outgoing.end(JSON.stringify({ ok: false })); }
    });
  } }] },
  site: 'https://khalidopia.com',
  integrations: [{ name: 'exclude-private-preview-media', hooks: {
    'astro:build:done': async ({ dir }) => {
      if (release) await rm(new URL('local-media/', dir), { recursive: true, force: true });
    }
  } }]
});
