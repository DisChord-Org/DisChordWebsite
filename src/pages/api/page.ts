import type { APIRoute } from 'astro';
import { currentUser } from '@/server/auth';
import { database } from '@/server/db';
import { DOC_PATHS } from '@/data/docs/sets';

export const prerender = false;

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });

const clean = (value: unknown) => (typeof value === 'string' ? value.replace(/\/$/, '') || '/' : '');

/** The numbers of a page, and whether the person who asks has liked it. */
function stats(path: string, userId?: string) {
    const db = database();
    const views = db.prepare('SELECT views FROM page_views WHERE path = ?').get(path) as { views: number } | undefined;
    const likes = db.prepare('SELECT COUNT(*) AS total FROM page_likes WHERE path = ?').get(path) as { total: number };
    const liked = userId
        ? Boolean(db.prepare('SELECT 1 FROM page_likes WHERE path = ? AND user_id = ?').get(path, userId))
        : false;
    return { path, views: views?.views ?? 0, likes: likes.total, liked };
}

// The views and the likes of a page.
export const GET: APIRoute = async ({ request, url }) => {
    const path = clean(url.searchParams.get('path'));
    if (!DOC_PATHS.has(path)) return json({ error: 'Página desconocida.' }, 404);
    return json(stats(path, (await currentUser(request))?.id));
};

// "view" counts a visit (anyone), "like" and "unlike" need a login: one like for each person.
export const POST: APIRoute = async ({ request }) => {
    const body = (await request.json().catch(() => undefined)) as { path?: unknown; action?: unknown } | undefined;
    const path = clean(body?.path);
    if (!DOC_PATHS.has(path)) return json({ error: 'Página desconocida.' }, 404);

    const db = database();
    const user = await currentUser(request);

    if (body?.action === 'view') {
        db.prepare(
            'INSERT INTO page_views (path, views) VALUES (?, 1) ON CONFLICT(path) DO UPDATE SET views = views + 1',
        ).run(path);
    } else if (body?.action === 'like' || body?.action === 'unlike') {
        if (!user) return json({ error: 'No has iniciado sesión.' }, 401);
        if (body.action === 'like') {
            db.prepare('INSERT OR IGNORE INTO page_likes (user_id, path, liked_at) VALUES (?, ?, ?)').run(
                user.id,
                path,
                Math.floor(Date.now() / 1000),
            );
        } else {
            db.prepare('DELETE FROM page_likes WHERE user_id = ? AND path = ?').run(user.id, path);
        }
    } else {
        return json({ error: 'Petición no válida.' }, 400);
    }

    return json(stats(path, user?.id));
};
