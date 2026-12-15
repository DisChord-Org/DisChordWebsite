/*
 * The side of the browser of the login: who is logged in and which pages of the documentation
 * they have read. Both come from /api/*, and each is asked for once per page.
 */

export interface Me {
    configured: boolean;
    user: { id: string; name: string; username: string; avatar: string } | null;
}

let mePromise: Promise<Me> | undefined;
let progressPromise: Promise<Set<string>> | undefined;

/** Who is logged in. If the server does not answer, it is as if nobody was. */
export function getMe(): Promise<Me> {
    mePromise ??= fetch('/api/me', { credentials: 'same-origin' })
        .then((response) => (response.ok ? (response.json() as Promise<Me>) : { configured: false, user: null }))
        .catch(() => ({ configured: false, user: null }));
    return mePromise;
}

/** The paths of the pages the person has read. */
export function getProgress(): Promise<Set<string>> {
    progressPromise ??= getMe().then(async (me) => {
        if (!me.user) return new Set<string>();
        try {
            const response = await fetch('/api/progress', { credentials: 'same-origin' });
            if (!response.ok) return new Set<string>();
            const data = (await response.json()) as { paths: string[] };
            return new Set(data.paths);
        } catch {
            return new Set<string>();
        }
    });
    return progressPromise;
}

/** Marks a page as read or as not read; tells whether it worked. */
export async function setRead(path: string, read: boolean): Promise<boolean> {
    try {
        const response = await fetch('/api/progress', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path, read }),
        });
        if (!response.ok) return false;
        const paths = await getProgress();
        if (read) paths.add(path);
        else paths.delete(path);
        return true;
    } catch {
        return false;
    }
}

/** The current path, without a slash at the end. */
export const currentPath = () => location.pathname.replace(/\/$/, '') || '/';
