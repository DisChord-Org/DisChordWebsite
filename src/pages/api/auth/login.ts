import type { APIRoute } from 'astro';
import { loginUrl, safeNext, siteUrl } from '@/server/auth';

export const prerender = false;

// Sends the visitor to the LoginServer, which asks Discord who they are and brings them back to
// the page they were reading (it only accepts to send people back to its own domain).
export const GET: APIRoute = ({ request, redirect, url }) => {
    const next = safeNext(url.searchParams.get('next'));
    const target = new URL(`${loginUrl()}/login`);
    target.searchParams.set('redirect', `${siteUrl(request)}${next}`);
    return redirect(target.toString(), 302);
};
