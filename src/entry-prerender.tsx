import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { ALL_PRERENDER_ROUTES, getSeoForPath, injectSeoIntoHtml } from './config/seoRoutes';

export { ALL_PRERENDER_ROUTES, getSeoForPath, injectSeoIntoHtml };

export function renderRouteHtml(baseHtml: string, routePath: string): string {
  const meta = getSeoForPath(routePath);
  const bodyHtml = renderToString(<App initialPath={routePath} />);
  return injectSeoIntoHtml(baseHtml, meta, bodyHtml);
}
