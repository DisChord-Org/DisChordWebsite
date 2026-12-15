/**
 * The site's palette, for drawings that are built in code. Keep it in sync with the tokens
 * of the @theme block in src/styles/global.css.
 */
export const PALETTE = {
    bg: '#0b0e14',
    panel: '#12151c',
    line: '#1e1f22',
    lineStrong: '#30363d',
    fg: '#f4f4f1',
    muted: '#8b919c',
    accent: '#5865f2',
    accentHover: '#4752c4',
    accentLight: '#8992f5',
    amber: '#f2b84b',
    online: '#7bd88f',
    ghost: '#f4f4f1',
    /** The sun of the scenes, from the top (light) to the horizon (dark), and its dim rays. */
    sunLight: '#ffd27a',
    sunMid: '#f2b84b',
    sunDark: '#c98a2b',
    sunRayDim: '#6b5124',
} as const;
