import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { type Plugin, defineConfig, loadEnv } from 'vite';

/**
 * Serves the Vercel functions in api/ during `npm run dev`, so forms such as
 * Plan a Visit work locally. Each file exports Web-standard handlers named after
 * HTTP methods (e.g. `export async function POST(request)`), as Vercel runs them.
 * Not used by `npm run build`: on Vercel the functions are deployed as they are.
 */
function devApi(): Plugin {
  return {
    name: 'ashram-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const name = /^\/api\/([a-z0-9-]+)\/?$/.exec(url.pathname)?.[1];
        if (!name) return next();

        const file = resolve(server.config.root, 'api', `${name}.js`);
        if (!existsSync(file)) {
          res.statusCode = 404;
          res.end();
          return;
        }

        try {
          const mod = await server.ssrLoadModule(file);
          const method = req.method ?? 'GET';
          const handler = mod[method] as ((request: Request) => Promise<Response>) | undefined;
          if (typeof handler !== 'function') {
            res.statusCode = 405;
            res.end();
            return;
          }

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(key, value);
            else if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
          }
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const hasBody = method !== 'GET' && method !== 'HEAD';

          const response = await handler(
            new Request(url.href, {
              method,
              headers,
              body: hasBody ? Buffer.concat(chunks) : undefined,
            }),
          );
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Make server-only variables in .env / .env.local (e.g. SUPABASE_SECRET_KEY) available
  // to the dev API functions. Only VITE_-prefixed ones ever reach the browser bundle.
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ''))) {
    process.env[key] ??= value;
  }

  return {
    plugins: [tailwindcss(), devApi(), reactRouter()],
  };
});
