// Makes the files for the AI (https://llmstxt.org) from the pages that were just built:
//
//   dist/client/llms.txt       the map: what DisChord is and where each page is, one line per page
//   dist/client/llms-full.txt  the whole documentation as plain Markdown, in one file
//
// It runs after `astro build` (see the "build" script of package.json) and reads the HTML of
// dist/client, so the text is always the one of the website and nothing is written twice.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const CLIENT = join(ROOT, 'dist', 'client');
const ORIGIN = 'https://dischord.theindiebrand.es';

if (!existsSync(join(CLIENT, 'sitemap.xml'))) {
    console.error('build-llms: dist/client/sitemap.xml was not found. Run `astro build` first.');
    process.exit(1);
}

const AUTHORS = {
    ether: 'ether',
    chordi: 'Chordi',
    claude: 'Claude',
    virtualox: 'VirtualOx',
    doctormagico: 'doctormagico',
};

// The groups of the map, in order. A page goes in the first group whose prefix it starts with.
const GROUPS = [
    {
        title: 'Empezar',
        fixed: ['/', '/docs', '/installation', '/docs/support'],
        match: (p) => ['/', '/docs', '/installation', '/docs/support'].includes(p),
    },
    { title: 'Chord: el lenguaje', match: (p) => p === '/docs/chord' || p.startsWith('/docs/chord/') },
    { title: 'Crear un bot', match: (p) => p === '/docs/create-bot' || p.startsWith('/docs/create-bot/') },
    { title: 'DisChord: encender el bot', match: (p) => p === '/docs/dischord' || p.startsWith('/docs/dischord/') },
    { title: 'Botlist', match: (p) => p === '/docs/botlist' },
    { title: 'Tipado', match: (p) => p === '/docs/typing' || p.startsWith('/docs/typing/') },
    {
        title: 'Legal',
        fixed: ['/terminos', '/privacidad'],
        match: (p) => ['/terminos', '/privacidad'].includes(p),
    },
];

const decode = (text) =>
    text
        .replace(/&nbsp;/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&#x27;/g, "'")
        .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
        .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
        .replace(/&amp;/g, '&');

const strip = (html) => decode(html.replace(/<[^>]+>/g, ''));

// The text of a piece of code has "<", ">", "&" and indentation of its own: it is kept out of the
// cleaning with other characters, and put back at the very end.
const KEEP = { '<': '', '>': '', '&': '', ' ': '' };
const protect = (text) => text.replace(/[<>& ]/g, (c) => KEEP[c]);
const restore = (text) =>
    text.replace(/[-]/g, (c) => Object.keys(KEEP).find((key) => KEEP[key] === c));

/** The pages of the website, from its own sitemap. */
const pages = [...readFileSync(join(CLIENT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1]).pathname)
    .map((path) => (path.length > 1 ? path.replace(/\/$/, '') : path));

const fileOf = (path) => join(CLIENT, path === '/' ? '' : path, 'index.html');

function meta(html, name) {
    const found = html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`));
    return found ? decode(found[1]) : '';
}

/** The page as Markdown: the text of the document, with its conversation, code and lists. */
function toMarkdown(html) {
    const start = html.indexOf('data-doc-content');
    if (start === -1) return '';
    let body = html.slice(start);
    // Where the document ends: before the views and the likes, the progress and the pager.
    const ends = ['data-engagement', 'data-progress', 'aria-label="Páginas"']
        .map((marker) => body.indexOf(marker))
        .filter((index) => index > 0)
        // The marker is inside a tag: the cut goes before the tag, not in the middle of it.
        .map((index) => body.lastIndexOf('<', index));
    if (ends.length) body = body.slice(0, Math.min(...ends));
    body = body.replace(/^[^>]*>/, '');

    return (
        body
            // What is not text.
            .replace(/<(script|style|svg|button|video)[\s\S]*?<\/\1>/g, '')
            .replace(/<!--[\s\S]*?-->/g, '')
            .replace(/<div class="chat-avatar"[\s\S]*?<\/div>/g, '')
            .replace(/<a [^>]*data-zoom[^>]*>([\s\S]*?)<\/a>/g, '$1')
            // The name and the role at the head of a message: the author is written by the message.
            .replace(/<p class="mb-1 flex[\s\S]*?<\/p>/g, '')
            .replace(/<div class="chat-msg[^>]*data-author="([^"]+)"[^>]*>/g, (_, id) => `\n\n**${AUTHORS[id] ?? id}:** `)
            // Code: the windows with a title, and the blocks of commands.
            .replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/g, (_, code) => `\n\n\`\`\`\n${protect(strip(code).replace(/\n+$/, ''))}\n\`\`\`\n\n`)
            // Images: a line that says what they show.
            .replace(/<img[^>]*alt="([^"]+)"[^>]*>/g, (_, alt) => `\n\n[Imagen: ${decode(alt)}]\n\n`)
            .replace(/<img[^>]*>/g, '')
            // Titles.
            .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, (_, t) => `\n\n# ${strip(t).trim()}\n\n`)
            .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_, t) => `\n\n## ${strip(t).trim()}\n\n`)
            .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, (_, t) => `\n\n### ${strip(t).trim()}\n\n`)
            // Text inside lines.
            .replace(/<strong[^>]*>([\s\S]*?)<\/strong>/g, '**$1**')
            .replace(/<em[^>]*>([\s\S]*?)<\/em>/g, '*$1*')
            .replace(/<code[^>]*>([\s\S]*?)<\/code>/g, (_, c) => `\`${protect(strip(c))}\``)
            .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => {
                const url = href.startsWith('/') ? ORIGIN + href : href;
                return `[${strip(text).trim()}](${decode(url)})`;
            })
            // Structure.
            .replace(/<li[^>]*>/g, '\n- ')
            .replace(/<\/(ul|ol)>/g, '\n\n')
            .replace(/<tr[^>]*>/g, '\n')
            .replace(/<\/t[hd]>/g, ' | ')
            .replace(/<br\s*\/?>/g, '\n')
            .replace(/<\/(p|div|blockquote|section|aside|nav|figure|figcaption|table|thead|tbody)>/g, '\n\n')
            // The rest of the tags go, and the text is left clean.
            .replace(/<[^>]+>/g, '')
    );
}

const clean = (text) =>
    restore(
        decode(text)
            .replace(/[ \t]+\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .replace(/^ +/gm, '')
            .trim(),
    );

const entries = [];
for (const path of pages) {
    const file = fileOf(path);
    if (!existsSync(file)) continue;
    const html = readFileSync(file, 'utf8');
    const title = decode((html.match(/<title>([^<]*)<\/title>/)?.[1] ?? path).replace(/ · .*$/, ''));
    const description = meta(html, 'description');
    const markdown = clean(toMarkdown(html));
    entries.push({ path, title, description, markdown, url: `${ORIGIN}${path === '/' ? '/' : path}` });
}

// The pages that are only a promise are not part of the knowledge.
const written = entries.filter(
    (entry) => entry.markdown.length > 140 && !/Esta sección está en preparación|Esta sección de la documentación está en preparación|^Próximamente\.?$/m.test(entry.markdown),
);

// Inside a tutorial the pages go as the menu has them: by the number at the start of the title
// ("2.1.", "8.3."). The page of the tutorial itself has none and goes first.
const numberOf = (title) => (title.match(/^(\d+(?:\.\d+)*)\./)?.[1].split('.').map(Number) ?? []);
const byNumber = (a, b) => {
    const [x, y] = [numberOf(a.title), numberOf(b.title)];
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
        if ((x[i] ?? -1) !== (y[i] ?? -1)) return (x[i] ?? -1) - (y[i] ?? -1);
    }
    return 0;
};

const grouped = GROUPS.map((group) => ({
    title: group.title,
    pages: written
        .filter((entry) => group.match(entry.path))
        .sort(group.fixed ? (a, b) => group.fixed.indexOf(a.path) - group.fixed.indexOf(b.path) : byNumber),
})).filter((group) => group.pages.length);

const intro = `# DisChord

> DisChord es un lenguaje de programación y un compilador, en español, para crear bots de Discord escribiendo casi como se habla. El código se escribe en archivos \`.chord\` y se compila a JavaScript.

DisChord se usa desde su editor, DisChord Code Studio, que instala las herramientas necesarias. La documentación está escrita como una conversación entre ether (el creador), Chordi (el bot oficial) y colaboradores, y está dividida en tutoriales por nivel de dificultad: informativo, sencillo, intermedio, avanzado, complejo y experto.

Las palabras clave del lenguaje están en español (por ejemplo \`var\`, \`es\`, \`mas\`, \`si\`, \`sino\`, \`funcion\`, \`devolver\`, \`encender bot\`, \`nuevo comando\`, \`enviar mensaje\`). Para escribir una variable: \`var edad es 5\`; con tipo: \`var edad tipo numero es 5\`.
`;

const links = grouped
    .map(
        (group) =>
            `## ${group.title}\n\n` +
            group.pages
                .map((entry) => `- [${entry.title}](${entry.url})${entry.description ? `: ${entry.description}` : ''}`)
                .join('\n'),
    )
    .join('\n\n');

const llms = `${intro}\n${links}\n\n## Opcional\n\n- [Toda la documentación en un solo archivo](${ORIGIN}/llms-full.txt): el texto completo de las páginas anteriores, en Markdown.\n- [Mapa del sitio](${ORIGIN}/sitemap.xml)\n- [Servidor de soporte de Discord](https://discord.gg/NWwMAnqQg9)\n- [Código en GitHub](https://github.com/DisChord-Org)\n`;

const full =
    `${intro}\n` +
    `Esta es la documentación completa de DisChord, página por página. Cada página empieza con su dirección.\n\n` +
    grouped
        .flatMap((group) => group.pages)
        .map((entry) => `---\n\nFuente: ${entry.url}\n\n${entry.markdown}`)
        .join('\n\n') +
    '\n';

writeFileSync(join(CLIENT, 'llms.txt'), llms, 'utf8');
writeFileSync(join(CLIENT, 'llms-full.txt'), full, 'utf8');

console.log(
    `build-llms: ${written.length} pages written (of ${entries.length}): llms.txt ${llms.length} bytes, llms-full.txt ${full.length} bytes.`,
);
