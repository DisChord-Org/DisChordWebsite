import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// The pages are built ahead of time; only /api/* (login, sessions, progress) runs on a server.
export default defineConfig({
    // The address of the website: the canonical links and the login redirect are made from it.
    site: 'https://dischord.theindiebrand.es',
    adapter: node({ mode: 'standalone' }),
    vite: {
        plugins: [tailwindcss()],
    },
});
