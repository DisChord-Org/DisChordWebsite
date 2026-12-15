// Placeholder mascot until the real logo and character arrive.
// Each character in a grid is a palette key; "." is transparent.

export const MASCOT_PALETTE = {
    K: '#05060a',
    W: '#f4f4f1',
    G: '#c9cbd6',
    /** Deepest shade of the body, on the side away from the light (top left). */
    D: '#8e93a8',
    Y: '#f6b73c',
    P: '#f4a6c0',
};

/*
 * The ghost is split in layers so it can be animated frame by frame:
 * the body (rows 0-11), two alternating hems (rows 12-13) and a blink overlay (rows 4-6).
 * The light comes from the top left: the right side and the bottom fall into G, then D.
 */
export const GHOST_BODY = [
    '....KKKK....',
    '..KKWWWGKK..',
    '.KWWWWWWWGK.',
    'KWWWWWWWWWGK',
    'KWWKKWWKKWGK',
    'KWWKKWWKKWGK',
    'KWWWWWWWWWGK',
    'KWWWWKKWWWGK',
    'KWWWWWWWWWGK',
    'KWWWWWWWWGGK',
    'KGWWWWWWWGDK',
    'KGGWWWWWGGDK',
];

export const GHOST_HEM_A = [
    'KGWKKWGKKGDK',
    '.KK..KK..KK.',
];

export const GHOST_HEM_B = [
    'KGKKWGKKGGDK',
    '.K..KK..KKK.',
];

/** Closed eyes: covers rows 4-6 of the body. */
export const GHOST_BLINK = [
    'KWWWWWWWWWGK',
    'KWWKKWWKKWGK',
    'KWWWWWWWWWGK',
];

export const GHOST = [...GHOST_BODY, ...GHOST_HEM_A];
export const GHOST_WIDTH = 12;
export const GHOST_HEIGHT = GHOST.length;

/**
 * Same silhouette in red. The face reads from far away: a V of brows, big solid eyes below
 * them and a flat, clenched mouth.
 */
export const GHOST_ANGRY_PALETTE = { ...MASCOT_PALETTE, W: '#ff7a70', G: '#d1493f', D: '#9e3129', R: '#ff3b30' };

export const GHOST_ANGRY_BODY = [
    '....KKKK....',
    '..KKWWWGKK..',
    '.KWWWWWWWGK.',
    'KWKKWWWWKKGK',
    'KWWWKKKKWWGK',
    'KWWWWWWWWWGK',
    'KWWKKWWKKWGK',
    'KWWKKWWKKWGK',
    'KWWWWWWWWWGK',
    'KWWWKKKKWGGK',
    'KGWWWWWWWGDK',
    'KGGWWWWWGGDK',
];

/** Happy face, drawn over rows 4-6 of the body: eyes as arcs and blushing cheeks. */
export const GHOST_HAPPY = [
    'KWWKKWWKKWGK',
    'KWKWWWWWWKGK',
    'KWPWWWWWWPGK',
];

/** Pain, drawn over rows 7-8: an open mouth. */
export const GHOST_OUCH = [
    'KWWWKKKKWWGK',
    'KWWWKKKKWWGK',
];

/** A puff of steam above the head. */
export const GHOST_STEAM = [
    '.W.',
    'WWW',
    '.W.',
];

/** The anger mark that pops out of the head. */
export const GHOST_VEIN = [
    'RR.RR',
    'R...R',
    '.....',
    'R...R',
    'RR.RR',
];

/** A small arm, 3 wide, that sits next to the right side of the body. */
export const GHOST_ARM = [
    '.K.',
    'KWK',
    'KWK',
    '.K.',
];

/** The spark of the hit. */
export const GHOST_SPARK = [
    '..Y..',
    '.YWY.',
    'YWWWY',
    '.YWY.',
    '..Y..',
];

/*
 * The orange creature of Claude's avatar. It is a simple figure, so it is drawn simple: one
 * color, no outline and no shading; a wide body with arms, two eyes and four thin legs. 15x9.
 */
export const CLAUDE_PALETTE = {
    O: '#d97757',
    K: '#2a130b',
};

export const CLAUDE_MASCOT = [
    '..OOOOOOOOOOO..',
    '..OOOOOOOOOOO..',
    '..OOKOOOOOKOO..',
    'OOOOKOOOOOKOOOO',
    'OOOOOOOOOOOOOOO',
    '..OOOOOOOOOOO..',
    '..OOOOOOOOOOO..',
    '...O.O...O.O...',
    '...O.O...O.O...',
];
