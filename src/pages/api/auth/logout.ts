import type { APIRoute } from 'astro';
import { forget, loginUrl, safeNext, siteUrl } from '@/server/auth';

export const prerender = false;

// A POST on this website, so that a link or an image on another one cannot start it; then the
// LoginServer closes the session of the whole domain and brings the person back.
export const POST: APIRoute = async ({ redirect, request }) => {
    forget(request);
    const data = await request.formData().catch(() => undefined);
    const next = safeNext(data?.get('next')?.toString());
    const target = new URL(`${loginUrl()}/logout`);
    target.searchParams.set('redirect', `${siteUrl(request)}${next}`);
    return redirect(target.toString(), 303);
};
