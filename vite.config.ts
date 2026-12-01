import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {defineConfig, createServer, type Plugin} from 'vite';
import {getSeoForPath, injectSeoIntoHtml} from './src/config/seoRoutes';

function isHtmlPageRequest(url: string | undefined, acceptHeader: string | undefined, method: string | undefined): boolean {
  if (!url || method !== 'GET') return false;
  if (!acceptHeader || !acceptHeader.includes('text/html')) return false;
  const pathname = url.split('?')[0];
  if (
    pathname.startsWith('/@') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/node_modules/') ||
    pathname.startsWith('/assets/')
  ) {
    return false;
  }
  const lastSegment = pathname.split('/').pop() || '';
  if (lastSegment.includes('.')) return false;
  return true;
}

function toolnestSeoPrerenderPlugin(): Plugin {
  let isBuild = false;
  let outDir = 'dist';

  return {
    name: 'toolnest-seo-prerender',
    configResolved(config) {
      isBuild = config.command === 'build';
      outDir = config.build.outDir || 'dist';
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!isHtmlPageRequest(req.url, req.headers.accept, req.method)) {
          return next();
        }
        try {
          const url = req.url || '/';
          const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
          const transformed = await server.transformIndexHtml(url, rawHtml);
          const meta = getSeoForPath(url);
          const finalHtml = injectSeoIntoHtml(transformed, meta);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(finalHtml);
        } catch (err) {
          next(err);
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!isHtmlPageRequest(req.url, req.headers.accept, req.method)) {
          return next();
        }
        const distRoot = path.resolve(__dirname, outDir);
        const pathname = (req.url || '/').split('?')[0].replace(/\/+$/, '') || '/';
        const candidateFile =
          pathname === '/'
            ? path.join(distRoot, 'index.html')
            : path.join(distRoot, `${pathname.replace(/^\//, '')}.html`);

        if (fs.existsSync(candidateFile)) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(fs.readFileSync(candidateFile, 'utf-8'));
          return;
        }

        const fallbackIndex = path.join(distRoot, 'index.html');
        if (fs.existsSync(fallbackIndex)) {
          const meta = getSeoForPath(pathname);
          const finalHtml = injectSeoIntoHtml(fs.readFileSync(fallbackIndex, 'utf-8'), meta);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(finalHtml);
          return;
        }
        next();
      });
    },
    async closeBundle() {
      if (!isBuild) return;

      const distRoot = path.resolve(__dirname, outDir);
      const indexHtmlPath = path.join(distRoot, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;

      const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
      const ssrServer = await createServer({
        configFile: false,
        root: __dirname,
        appType: 'custom',
        plugins: [react()],
        resolve: {
          alias: {
            '@': path.resolve(__dirname, '.'),
          },
        },
        server: {
          middlewareMode: true,
          watch: null,
          hmr: false,
        },
        optimizeDeps: {
          noDiscovery: true,
        },
        logLevel: 'silent',
      });

      try {
        const mod = await ssrServer.ssrLoadModule('/src/entry-prerender.tsx');
        const routes = mod.ALL_PRERENDER_ROUTES as Array<{path: string}>;
        const renderRouteHtml = mod.renderRouteHtml as (html: string, routePath: string) => string;

        for (const route of routes) {
          const renderedHtml = renderRouteHtml(baseHtml, route.path);
          const targetFile =
            route.path === '/'
              ? path.join(distRoot, 'index.html')
              : path.join(distRoot, `${route.path.replace(/^\//, '')}.html`);

          fs.mkdirSync(path.dirname(targetFile), {recursive: true});
          fs.writeFileSync(targetFile, renderedHtml, 'utf-8');
        }
      } finally {
        await ssrServer.close();
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), toolnestSeoPrerenderPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
