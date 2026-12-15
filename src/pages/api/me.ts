import type { APIRoute } from 'astro';
import { currentUser } from '@/server/auth';

export const prerender = false;

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });

// Who is logged in. The login is the shared one, so it is always available.
export const GET: APIRoute = async ({ request }) =>
    json({ configured: true, user: (await currentUser(request)) ?? null });
