import type { APIRoute } from 'astro';
import { currentUser } from '@/server/auth';
import { database } from '@/server/db';

export const prerender = false;

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });

// Only the pages of the documentation, written the way the website writes them.
const VALID_PATH = /^\/docs(\/[a-z0-9-]+){0,4}$/;

// The pages the person has read.
export const GET: APIRoute = async ({ request }) => {
    const user = await currentUser(request);
    if (!user) return json({ error: 'No has iniciado sesión.' }, 401);

    const rows = database().prepare('SELECT path FROM progress WHERE user_id = ?').all(user.id) as { path: string }[];
    return json({ paths: rows.map((row) => row.path) });
};

// Marks a page as read, or as not read.
export const POST: APIRoute = async ({ request }) => {
    const user = await currentUser(request);
    if (!user) return json({ error: 'No has iniciado sesión.' }, 401);

    const body = (await request.json().catch(() => undefined)) as { path?: unknown; read?: unknown } | undefined;
    const path = typeof body?.path === 'string' ? body.path.replace(/\/$/, '') : '';
    if (!VALID_PATH.test(path) || typeof body?.read !== 'boolean') return json({ error: 'Petición no válida.' }, 400);

    const db = database();
    if (body.read) {
        db.prepare('INSERT OR REPLACE INTO progress (user_id, path, read_at) VALUES (?, ?, ?)').run(
            user.id,
            path,
            Math.floor(Date.now() / 1000),
        );
    } else {
        db.prepare('DELETE FROM progress WHERE user_id = ? AND path = ?').run(user.id, path);
    }
    return json({ path, read: body.read });
};
