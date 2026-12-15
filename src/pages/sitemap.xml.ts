import type { APIRoute } from 'astro';
import { DOC_PATHS } from '@/data/docs/sets';

// The map of the website, made at build time from the pages of the menu, so that a new page is in
// it by itself. The pages written to try components are left out, and so are the ones that are not
// written yet (they are in the menu, but their page is only a "próximamente": see below).
const EXTRA = ['/', '/installation', '/terminos', '/privacidad'];
const LEFT_OUT = new Set(['/docs/components', '/docs/chat']);

// A documentation page with a file of its own is written; the ones in the menu without one are
// served by a catch-all route ([...slug] or [set]) that only says it is coming, and has noindex.
const written = new Set(
    Object.keys(import.meta.glob('./docs/**/*.astro'))
        .filter((file) => !file.includes('['))
        .map((file) => file.replace(/^\./, '').replace(/\.astro$/, '').replace(/\/index$/, '') || '/'),
);

export const GET: APIRoute = ({ site }) => {
    const origin = (site ?? new URL('https://dischord.theindiebrand.es')).origin;
    const paths = [...new Set([...EXTRA, ...DOC_PATHS])]
        .filter((path) => !LEFT_OUT.has(path))
        // Outside /docs (home, installation, legal) the pages are always written.
        .filter((path) => !path.startsWith('/docs') || path === '/docs' || written.has(path))
        .sort();

    const urls = paths
        .map((path) => `  <url><loc>${origin}${path}</loc></url>`)
        .join('\n');

    return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
    );
};
