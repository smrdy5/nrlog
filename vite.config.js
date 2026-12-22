import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function localApiPlugin() {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (process.env[k] === undefined) {
          process.env[k] = v;
        }
      }

      const routeMap = {
        '/api/login': () => import('./api/login.js'),
        '/api/bootstrap': () => import('./api/bootstrap.js'),
        '/api/logout': () => import('./api/logout.js'),
      };

      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        const loader = routeMap[pathname];
        if (!loader) return next();

        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const raw = Buffer.concat(chunks).toString('utf8');

          const enhancedReq = Object.assign(req, {
            body: raw ? (() => { try { return JSON.parse(raw); } catch { return {}; } })() : {},
          });

          const enhancedRes = Object.assign(res, {
            status(code) {
              res.statusCode = code;
              return enhancedRes;
            },
            json(payload) {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(payload));
              return enhancedRes;
            },
          });

          const mod = await loader();
          await mod.default(enhancedReq, enhancedRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, error: 'Local API error: ' + err.message }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  server: {
    port: 5173,
  },
});
