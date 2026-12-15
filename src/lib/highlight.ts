// Same palette as DisChord Code Studio (src/languages/chord-theme.ts).
export const SYNTAX_COLORS = {
    keyword: '#c678dd',
    string: '#98c379',
    // Brighter than the editor's #5c6370 (3.1:1): 5:1 on #111214, still the dimmest of the colors.
    comment: '#7f848e',
    number: '#d19a66',
    function: '#61afef',
    property: '#e06c75',
    plain: '#abb2bf',
};

export const CHORD_KEYWORDS = new Set([
    'var', 'es', 'tipo', 'mas', 'menos', 'por', 'entre', 'y', 'o', 'no', 'igual', 'mayor', 'menor',
    'si', 'sino', 'para', 'funcion', 'retornar', 'nuevo', 'comando', 'evento', 'encender', 'bot',
    'enviar', 'mensaje', 'verdadero', 'falso', 'indefinido',
    // The natural operators of the arithmetic, and the words for a space and a line break.
    'resto', 'exp', 'espacio', 'intro',
    // "ademas si", the second branch of a condition.
    'ademas',
    // Loops and functions.
    'en', 'pasar', 'salir', 'devolver',
    // The comparisons made of two words.
    'mayor_igual', 'menor_igual', 'igual_tipado',
]);
const JS_KEYWORDS = new Set([
    'let', 'const', 'var', 'if', 'else', 'for', 'function', 'return', 'import', 'new',
    'true', 'false', 'undefined', 'await', 'async',
]);
export const CHORD_PROPS = new Set(['token', 'prefijo', 'intenciones', 'descripcion', 'contenido']);

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const span = (color: string, text: string) => `<span style="color:${color}">${escapeHtml(text)}</span>`;

export function highlight(code: string, lang: 'chord' | 'js'): string {
    const keywords = lang === 'chord' ? CHORD_KEYWORDS : JS_KEYWORDS;
    const re =
        /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-zÀ-ÿ_$][\wÀ-ÿ$]*)|([\s\S])/g;

    let out = '';
    let m: RegExpExecArray | null;
    while ((m = re.exec(code))) {
        const [text, comment, string, number, word] = m;
        if (comment) out += span(SYNTAX_COLORS.comment, text);
        else if (string) out += span(SYNTAX_COLORS.string, text);
        else if (number) out += span(SYNTAX_COLORS.number, text);
        else if (word) {
            const isCall = /^\s*\(/.test(code.slice(re.lastIndex));
            if (keywords.has(text)) out += span(SYNTAX_COLORS.keyword, text);
            else if (lang === 'chord' && CHORD_PROPS.has(text)) out += span(SYNTAX_COLORS.property, text);
            else if (isCall) out += span(SYNTAX_COLORS.function, text);
            else out += span(SYNTAX_COLORS.plain, text);
        } else out += escapeHtml(text);
    }
    return out;
}
