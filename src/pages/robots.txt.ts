import type { APIRoute } from 'astro';

/*
 * What the crawlers may read. The documentation is open: search engines and the crawlers of the AI
 * are welcome, and the only thing that is closed to all of them is the server of the login and the
 * progress (/api). The AI also has two files made for it: /llms.txt (the map) and /llms-full.txt (all
 * the documentation in one Markdown file), which are made when the website is built.
 */

// The crawlers of the AI, named so that the permission is explicit and not just implied by "*".
const AI_CRAWLERS = [
    'GPTBot', // OpenAI: training
    'OAI-SearchBot', // OpenAI: search
    'ChatGPT-User', // OpenAI: a person asked
    'ClaudeBot', // Anthropic: training
    'Claude-User', // Anthropic: a person asked
    'Claude-SearchBot', // Anthropic: search
    'anthropic-ai', // Anthropic (older name)
    'PerplexityBot', // Perplexity: search
    'Perplexity-User', // Perplexity: a person asked
    'Google-Extended', // Google: Gemini
    'Applebot-Extended', // Apple: AI
    'Meta-ExternalAgent', // Meta
    'Amazonbot', // Amazon
    'CCBot', // Common Crawl
    'cohere-ai', // Cohere
    'DuckAssistBot', // DuckDuckGo
    'MistralAI-User', // Mistral
];

export const GET: APIRoute = ({ site }) => {
    const origin = (site ?? new URL('https://dischord.theindiebrand.es')).origin;

    const rules = ['Allow: /', 'Disallow: /api/'].join('\n');
    const text = [
        '# DisChord: documentation of a language to make Discord bots.',
        '# Everything is open to read, except the server of the login (/api/).',
        '',
        'User-agent: *',
        rules,
        '',
        '# The crawlers of the AI are welcome.',
        ...AI_CRAWLERS.map((agent) => `User-agent: ${agent}\n${rules}\n`),
        `Sitemap: ${origin}/sitemap.xml`,
        '',
        '# For the AI: the map of the documentation, and all of it in one file.',
        `# ${origin}/llms.txt`,
        `# ${origin}/llms-full.txt`,
        '',
    ].join('\n');

    return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
