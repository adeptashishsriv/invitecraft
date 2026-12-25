/* Build-time only: turns each public page into static HTML. See scripts/prerender.mjs. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';

export { allPaths, getSeo, robots } from './data/seo';
export { structuredData } from './data/structured-data';
export { site } from './data/site';

export const render = (path: string) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return renderToString(
    <StaticRouter basename={base || undefined} location={`${base}${path}`}>
      <App />
    </StaticRouter>,
  );
};
