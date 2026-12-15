import { database } from './db';
import { env } from './env';

/*
 * The login is not made here: it is the one that all the services of theindiebrand.es share (the
 * LoginServer, at login.theindiebrand.es). It leaves a cookie called "session" on the whole
 * domain; this website does not read it, it only forwards it to the LoginServer's /me and trusts
 * what comes back (who the person is). So this website keeps no secret of Discord, and no session
 * of its own: only the people it has seen, to remember what they have read.
 */

export const SESSION_COOKIE = 'session';

export interface SessionUser {
    id: string;
    name: string;
    username: string;
    avatar: string;
}

/** The address of the LoginServer. */
export const loginUrl = () => (env('LOGIN_URL') ?? 'https://login.theindiebrand.es').replace(/\/$/, '');

/** The address of the website, for the page that the LoginServer sends the person back to. */
export function siteUrl(request: Request): string {
    const configured = env('SITE_URL');
    return (configured ?? new URL(request.url).origin).replace(/\/$/, '');
}

const now = () => Math.floor(Date.now() / 1000);

function saveUser(user: SessionUser) {
    const time = now();
    database()
        .prepare(
            `INSERT INTO users (id, username, global_name, avatar, created_at, last_login)
             VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
                 username = excluded.username,
                 global_name = excluded.global_name,
                 avatar = excluded.avatar,
                 last_login = excluded.last_login`,
        )
        .run(user.id, user.name, user.name, user.avatar, time, time);
}

/** The value of the cookie "session" in the request, if there is one. */
function sessionCookie(request: Request): string | undefined {
    const header = request.headers.get('cookie') ?? '';
    for (const part of header.split(';')) {
        const [name, ...value] = part.trim().split('=');
        if (name === SESSION_COOKIE) return value.join('=') || undefined;
    }
    return undefined;
}

// Asking the LoginServer on every request would be a waste: the answer is kept for a minute.
const known = new Map<string, { user: SessionUser | undefined; until: number }>();

/** Who is behind the cookie of this request, if anyone. */
export async function currentUser(request: Request): Promise<SessionUser | undefined> {
    const cookie = sessionCookie(request);
    if (!cookie) return undefined;

    const cached = known.get(cookie);
    if (cached && cached.until > Date.now()) return cached.user;

    let user: SessionUser | undefined;
    let ttl = 60_000;
    try {
        const response = await fetch(`${loginUrl()}/me`, {
            headers: { Cookie: `${SESSION_COOKIE}=${cookie}` },
            signal: AbortSignal.timeout(4000),
        });
        if (response.ok) {
            const me = (await response.json()) as { id?: string | number; name?: string; avatar_url?: string };
            if (me.id && me.name) {
                user = {
                    id: String(me.id),
                    name: me.name,
                    username: me.name,
                    avatar: me.avatar_url ?? '',
                };
                saveUser(user);
            }
        } else {
            ttl = 10_000;
        }
    } catch {
        ttl = 5_000; // the LoginServer did not answer: try again soon
    }

    if (known.size > 500) known.clear();
    known.set(cookie, { user, until: Date.now() + ttl });
    return user;
}

/** Forgets what is known about the cookie (when the person logs out). */
export function forget(request: Request) {
    const cookie = sessionCookie(request);
    if (cookie) known.delete(cookie);
}

/** A path inside this website, or the home: nothing a login link could use to leave it. */
export function safeNext(value: string | null | undefined): string {
    if (value && /^\/(?!\/)[\w\-./]*$/.test(value)) return value;
    return '/docs';
}
