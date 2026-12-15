import type { PixelRect } from '@/lib/pixel/pixel';
import { PALETTE } from '@/lib/pixel/palette';
import { BOULDER_X, GHOST_X, GROUND, cell } from './construction';

/* The ghost of the construction site: its sprites, its poses and what it leaves behind. */

// The ghost: 11x11, facing the boulder, with an amber hard hat, lit from the top left (its
// shaded side is the right one) and a hem that waves.
export const ghostPalette = {
    O: PALETTE.muted,
    W: PALETTE.fg,
    S: PALETTE.accentLight,
    K: PALETTE.bg,
    Y: PALETTE.amber,
    L: PALETTE.sunLight,
    H: PALETTE.sunDark,
    G: PALETTE.fg,
    N: PALETTE.sunDark,
};
export const ghostBody = [
    '...LLYYY...',
    '..LYYYYYH..',
    '.HHHHHHHHHH',
    '.OWWWWWWWO.',
    '.OWWWKWKWO.',
    '.OWWWWWWSO.',
    '.OWWWWWWSO.',
    '.OWWWWWSSO.',
    '.OWWWWWSSO.',
    '.OWWWWWSSO.',
];
export const hemA = ['.O.O.O.O.O.'];
export const hemB = ['..O.O.O.O..'];

// Pickaxe: raised over the head, and swung forward into the boulder.
// The head is an arch with its tips pointing at the target; the first cells of the handle
// are white, they are the ghost's hands. Three poses: raised, coming forward, and in the rock.
export const pickUp = ['.GGG.', 'G.N.G', '..N..', '..N..', '..N..', '..N..', '..N..', '..W..'];
// An arch ")": the middle, where the handle ends, bulges towards the rock and the two tips
// curve back to the ghost.
export const pickMid = ['.....G..', '......G.', 'WWNNNNG.', '......G.', '.....G..'];
export const pickDown = ['......G.', '.......G', 'WWNNNNNG', '.......G', '......G.'];

export const GHOST_Y = GROUND - ghostBody.length - hemA.length;

// Where the words are born: above the boulder.
export const WORD_X = BOULDER_X + 7;
export const WORD_Y = GROUND - 10;

// How the ghost looks when it is worn out, and when it cries. The faces are drawn over rows
// 4-6 of the body: droopy eyes when tired; closed eyes and a wailing mouth when it cries.
export const tiredFace = ['.OWWWWWWWO.', '.OWWWKWKSO.'];
export const cryFace = ['.OWWWWWWWO.', '.OWWKKWKKO.', '.OWWWKKKSO.'];
export const drop = ['S', 'S'];
// The pickaxe, left lying on the ground while it rests.
export const pickRest = ['....G', 'NNNNG'];
export const puddle: PixelRect[] = [
    cell(GHOST_X - 1, GROUND, 13, 1, PALETTE.accentHover),
    cell(GHOST_X + 1, GROUND, 4, 1, PALETTE.accentLight),
];

// The stamina bar, under the ghost: a frame, an empty slot and a fill the script resizes.
export const BAR_CELLS = 11;
export const BAR_Y = GROUND + 3;
export const barFrame: PixelRect[] = [
    cell(GHOST_X - 1, BAR_Y, BAR_CELLS + 2, 4, PALETTE.lineStrong),
    cell(GHOST_X, BAR_Y + 1, BAR_CELLS, 2, PALETTE.bg),
];
