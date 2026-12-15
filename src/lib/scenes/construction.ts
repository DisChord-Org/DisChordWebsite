import { seeded, type PixelRect } from '@/lib/pixel/pixel';
import { PALETTE } from '@/lib/pixel/palette';

/*
 * A small construction site in pixel art: a crane with a load swaying on its cable, and a
 * ghost with a hard hat that cracks a boulder with a pickaxe until it breaks. Every blow
 * throws a word of the language, and clicking the ghost makes it strike (the script that
 * drives it is at the end, outside the svg). 80x50 cells, ground at row 38.
 */
export const WIDTH = 80;
export const HEIGHT = 50;
export const GROUND = 38;

// Everything in the scene comes from the site's palette, lit from the top left: blurple
// for the crane, amber for the wood, the hat and the warnings, blue grays for the stone.
export const COLORS = {
    crane: PALETTE.accent,
    craneDark: PALETTE.accentHover,
    craneLight: PALETTE.accentLight,
    glass: PALETTE.fg,
    tie: '#4a515c',
    cable: PALETTE.muted,
    soil: PALETTE.panel,
    surface: PALETTE.lineStrong,
    lineSoft: PALETTE.line,
    shadow: PALETTE.bg,
    stone: '#4a515c',
    stoneLight: PALETTE.muted,
    stoneDark: PALETTE.lineStrong,
    crack: PALETTE.bg,
    wood: PALETTE.sunDark,
    woodLight: PALETTE.amber,
    woodDark: PALETTE.sunRayDim,
    hazard: PALETTE.amber,
    hazardDark: PALETTE.bg,
    grass: '#3f7a4f',
    grassLight: PALETTE.online,
    white: PALETTE.fg,
    beacon: PALETTE.amber,
};

export const cell = (x: number, y: number, w: number, h: number, fill: string): PixelRect => ({ x, y, w, h, fill });

// A one-cell-wide line from one point to another (Bresenham), for the tie cables.
export const pixelLine = (x0: number, y0: number, x1: number, y1: number, fill: string): PixelRect[] => {
    const out: PixelRect[] = [];
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
        out.push(cell(x0, y0, 1, 1, fill));
        if (x0 === x1 && y0 === y1) return out;
        const e2 = 2 * err;
        if (e2 >= dy) {
            err += dy;
            x0 += sx;
        }
        if (e2 <= dx) {
            err += dx;
            y0 += sy;
        }
    }
};

// Diagonal warning stripes, amber and night, in a box.
export const hazard = (x: number, y: number, w: number, h: number): PixelRect[] => {
    const out: PixelRect[] = [];
    for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++)
            out.push(cell(x + i, y + j, 1, 1, (i + j) % 4 < 2 ? COLORS.hazard : COLORS.hazardDark));
    return out;
};

export const BOULDER_X = 21;
export const GHOST_X = 4;

// Ground: a surface line, a body of soil with strata, pebbles and specks, the shadows of
// what stands on it (cast to the right) and a few tufts of grass. Seeded, so every build is
// the same.
export const rand = seeded(23);
export const ground: PixelRect[] = [
    cell(0, GROUND + 1, WIDTH, HEIGHT - GROUND - 1, COLORS.soil),
    cell(0, GROUND, WIDTH, 1, COLORS.surface),
];
// Lighter dashes on the edge, where the light hits.
for (let x = 1; x < WIDTH; x += 8) ground.push(cell(x, GROUND, 3, 1, COLORS.stone));
// Strata: two broken lines running through the soil.
for (const [row, step] of [
    [GROUND + 5, 11],
    [GROUND + 9, 13],
] as const) {
    for (let x = (row * 3) % step; x < WIDTH; x += step) ground.push(cell(x, row, 6, 1, COLORS.lineSoft));
}
// Specks and pebbles, fewer the deeper they are.
for (let y = GROUND + 1; y < HEIGHT; y++) {
    const depth = (y - GROUND) / (HEIGHT - GROUND);
    for (let x = 0; x < WIDTH; x++) {
        const roll = rand();
        if (roll < 0.1 * (1 - depth * 0.7)) ground.push(cell(x, y, 1, 1, COLORS.lineSoft));
        else if (roll > 0.992) ground.push(cell(x, y, 2, 1, COLORS.surface));
    }
}
// Shadows on the surface: the ghost, the boulder, the crane's footing and the foundation.
ground.push(
    cell(GHOST_X + 2, GROUND, 9, 1, COLORS.shadow),
    cell(BOULDER_X + 3, GROUND, 13, 1, COLORS.shadow),
    cell(48, GROUND, 4, 1, COLORS.shadow),
);
// Tufts of grass, only where nothing stands on the ground.
export const occupied: [number, number][] = [
    [3, 15],
    [19, 37],
    [38, 52],
    [61, 79],
];
for (let x = 2; x < WIDTH - 1; x += 5 + Math.floor(rand() * 4)) {
    if (occupied.some(([from, to]) => x >= from - 1 && x <= to)) continue;
    ground.push(cell(x, GROUND - 1, 1, 1, COLORS.grass), cell(x + 1, GROUND - 2, 1, 1, COLORS.grassLight));
    ground.push(cell(x + 1, GROUND - 1, 1, 1, COLORS.grass));
}

/*
 * The crane, a tower crane seen from the side: a lattice tower on a striped footing, a cab
 * under the slewing ring, a truss jib to the right, a counter-jib with its concrete weights
 * to the left, a mast head on top with tie cables to both ends, and a trolley on the jib.
 */
export const TOWER_X = 42;
export const JIB_Y = 9;
export const crane: PixelRect[] = [];
// Tie cables, drawn first so the steel covers their ends.
crane.push(...pixelLine(44, 4, 76, JIB_Y - 1, COLORS.tie), ...pixelLine(43, 4, 31, JIB_Y - 1, COLORS.tie));
// Tower: two chords (lit left, shaded right) with a zigzag of braces between them.
export const TOWER_TOP = JIB_Y + 3;
export const TOWER_BOTTOM = GROUND - 3;
crane.push(
    cell(TOWER_X, TOWER_TOP, 1, TOWER_BOTTOM - TOWER_TOP, COLORS.craneLight),
    cell(TOWER_X + 3, TOWER_TOP, 1, TOWER_BOTTOM - TOWER_TOP, COLORS.craneDark),
);
for (let y = TOWER_TOP + 1, k = 0; y < TOWER_BOTTOM - 1; y += 3, k++) {
    crane.push(cell(TOWER_X + 1, y, 2, 1, COLORS.crane));
    crane.push(cell(TOWER_X + 1 + (k % 2), y + 1, 1, 1, COLORS.craneDark));
    crane.push(cell(TOWER_X + 2 - (k % 2), y + 2, 1, 1, COLORS.craneDark));
}
// Footing: a concrete cap over a block with warning stripes.
crane.push(
    cell(TOWER_X - 2, TOWER_BOTTOM, 8, 1, COLORS.stoneLight),
    cell(TOWER_X + 4, TOWER_BOTTOM, 2, 1, COLORS.stone),
    ...hazard(TOWER_X - 3, TOWER_BOTTOM + 1, 10, 2),
);
// Jib and counter-jib: one truss, a lit top chord, a bottom chord and a row of braces.
export const JIB_FROM = 30;
export const JIB_TO = 77;
crane.push(
    cell(JIB_FROM, JIB_Y, JIB_TO - JIB_FROM + 1, 1, COLORS.craneLight),
    cell(JIB_FROM, JIB_Y + 2, JIB_TO - JIB_FROM + 1, 1, COLORS.crane),
    cell(JIB_FROM, JIB_Y, 1, 3, COLORS.crane),
    cell(JIB_TO, JIB_Y, 1, 3, COLORS.craneDark),
);
for (let x = JIB_FROM + 2; x < JIB_TO; x += 2) crane.push(cell(x, JIB_Y + 1, 1, 1, COLORS.craneDark));
// Slewing ring and mast head, with the beacon's mount.
crane.push(
    cell(TOWER_X - 1, TOWER_TOP - 1, 6, 1, COLORS.craneDark),
    cell(TOWER_X + 1, 4, 1, JIB_Y - 4, COLORS.craneLight),
    cell(TOWER_X + 2, 4, 1, JIB_Y - 4, COLORS.craneDark),
    cell(TOWER_X, JIB_Y - 1, 4, 1, COLORS.crane),
);
// Cab, hung under the jib beside the tower: a window with a glint.
crane.push(
    cell(TOWER_X + 4, TOWER_TOP, 4, 4, COLORS.crane),
    cell(TOWER_X + 4, TOWER_TOP, 4, 1, COLORS.craneLight),
    cell(TOWER_X + 7, TOWER_TOP + 1, 1, 3, COLORS.craneDark),
    cell(TOWER_X + 5, TOWER_TOP + 1, 2, 2, COLORS.craneLight),
    cell(TOWER_X + 5, TOWER_TOP + 1, 1, 1, COLORS.glass),
);
// Counterweights: three concrete slabs side by side under the counter-jib.
for (const x of [31, 34, 37]) {
    crane.push(
        cell(x, JIB_Y + 3, 3, 6, COLORS.stone),
        cell(x, JIB_Y + 3, 2, 1, COLORS.stoneLight),
        cell(x, JIB_Y + 4, 1, 4, COLORS.stoneLight),
        cell(x + 2, JIB_Y + 4, 1, 5, COLORS.stoneDark),
        cell(x, JIB_Y + 8, 2, 1, COLORS.stoneDark),
    );
}
// Trolley on the jib, over the load.
crane.push(cell(70, JIB_Y + 3, 5, 1, COLORS.craneDark), cell(71, JIB_Y + 4, 3, 1, COLORS.stone));

// The load: cable, hook block, slings and a wooden crate, hanging over a foundation.
export const load: PixelRect[] = [
    cell(72, JIB_Y + 5, 1, 7, COLORS.cable),
    // Hook block, striped, and the hook.
    cell(71, 21, 3, 1, COLORS.hazard),
    cell(71, 22, 3, 1, COLORS.hazardDark),
    cell(71, 23, 3, 1, COLORS.hazard),
    cell(72, 24, 1, 1, COLORS.cable),
];
load.push(...pixelLine(71, 25, 68, 28, COLORS.cable), ...pixelLine(73, 25, 76, 28, COLORS.cable));
// Crate: planks lit on top and on the left, shaded on the right, and a diagonal brace.
export const CRATE = { x: 67, y: 29, w: 11, h: 6 };
load.push(
    cell(CRATE.x, CRATE.y, CRATE.w, CRATE.h, COLORS.wood),
    cell(CRATE.x, CRATE.y, CRATE.w, 1, COLORS.woodLight),
    cell(CRATE.x, CRATE.y, 1, CRATE.h, COLORS.woodLight),
    cell(CRATE.x + CRATE.w - 1, CRATE.y + 1, 1, CRATE.h - 1, COLORS.woodDark),
    cell(CRATE.x + 1, CRATE.y + CRATE.h - 1, CRATE.w - 1, 1, COLORS.woodDark),
    cell(CRATE.x + 1, CRATE.y + 2, CRATE.w - 2, 1, COLORS.woodDark),
);
for (let i = 0; i < 8; i++) load.push(cell(CRATE.x + 1 + i, CRATE.y + CRATE.h - 2 - Math.floor(i / 2.5), 1, 1, COLORS.woodLight));

// Foundation: a concrete slab with a step on top and two rods of rebar sticking out.
export const foundation: PixelRect[] = [
    cell(62, GROUND - 2, 17, 2, COLORS.stone),
    cell(62, GROUND - 2, 17, 1, COLORS.stoneLight),
    cell(78, GROUND - 2, 1, 2, COLORS.stoneDark),
    cell(65, GROUND - 3, 11, 1, COLORS.stoneLight),
    cell(75, GROUND - 3, 1, 1, COLORS.stone),
    cell(63, GROUND - 5, 1, 3, COLORS.woodDark),
    cell(77, GROUND - 4, 1, 2, COLORS.woodDark),
];

// The boulder: a rounded block, 14 wide and 8 tall, lit from the top left and shaded to
// the bottom right, with a few pits on its face.
export const boulderRows: [number, number][] = [
    [4, 6],
    [2, 10],
    [1, 12],
    [0, 14],
    [0, 14],
    [0, 14],
    [0, 14],
    [1, 12],
];
export const boulder: PixelRect[] = boulderRows.map(([from, w], i) => cell(BOULDER_X + from, GROUND - 8 + i, w, 1, COLORS.stone));
boulder.push(
    // Light on the top left.
    cell(BOULDER_X + 4, GROUND - 8, 4, 1, COLORS.stoneLight),
    cell(BOULDER_X + 2, GROUND - 7, 3, 1, COLORS.stoneLight),
    cell(BOULDER_X + 1, GROUND - 6, 2, 1, COLORS.stoneLight),
    cell(BOULDER_X, GROUND - 5, 1, 2, COLORS.stoneLight),
    cell(BOULDER_X + 3, GROUND - 6, 1, 1, COLORS.white),
    // Shade on the bottom right.
    cell(BOULDER_X + 9, GROUND - 7, 1, 1, COLORS.stoneDark),
    cell(BOULDER_X + 11, GROUND - 6, 1, 1, COLORS.stoneDark),
    cell(BOULDER_X + 12, GROUND - 5, 2, 1, COLORS.stoneDark),
    cell(BOULDER_X + 13, GROUND - 4, 1, 2, COLORS.stoneDark),
    cell(BOULDER_X + 10, GROUND - 2, 4, 1, COLORS.stoneDark),
    cell(BOULDER_X + 1, GROUND - 1, 12, 1, COLORS.stoneDark),
    // Pits.
    cell(BOULDER_X + 9, GROUND - 5, 1, 1, COLORS.stoneDark),
    cell(BOULDER_X + 4, GROUND - 3, 1, 1, COLORS.stoneDark),
    cell(BOULDER_X + 10, GROUND - 4, 1, 1, COLORS.stoneLight),
);

// Two cracks that open one after the other, and what is left when it finally breaks.
export const crackA: PixelRect[] = [
    cell(BOULDER_X + 7, GROUND - 8, 1, 2, COLORS.crack),
    cell(BOULDER_X + 6, GROUND - 6, 1, 2, COLORS.crack),
    cell(BOULDER_X + 7, GROUND - 4, 1, 1, COLORS.crack),
];
export const crackB: PixelRect[] = [
    cell(BOULDER_X + 1, GROUND - 3, 2, 1, COLORS.crack),
    cell(BOULDER_X + 3, GROUND - 2, 2, 1, COLORS.crack),
    cell(BOULDER_X + 5, GROUND - 1, 2, 1, COLORS.crack),
    cell(BOULDER_X + 4, GROUND - 4, 1, 2, COLORS.crack),
];
// Rubble: three chunks lit on top and shaded at the base, and a couple of pebbles.
export const rubble: PixelRect[] = [];
for (const [x, y, w, h] of [
    [1, 2, 6, 2],
    [8, 3, 5, 3],
    [4, 4, 3, 2],
] as const) {
    rubble.push(
        cell(BOULDER_X + x, GROUND - y, w, h, COLORS.stone),
        cell(BOULDER_X + x, GROUND - y, w - 1, 1, COLORS.stoneLight),
        cell(BOULDER_X + x + w - 1, GROUND - y + 1, 1, h - 1, COLORS.stoneDark),
    );
}
rubble.push(cell(BOULDER_X + 15, GROUND - 1, 1, 1, COLORS.stoneLight), cell(BOULDER_X - 2, GROUND - 1, 1, 1, COLORS.stone));
// Chips that jump off at every blow.
export const chips: PixelRect[] = [
    cell(BOULDER_X - 2, GROUND - 7, 1, 1, COLORS.white),
    cell(BOULDER_X - 1, GROUND - 9, 1, 1, COLORS.stoneLight),
    cell(BOULDER_X + 1, GROUND - 10, 1, 1, COLORS.white),
    cell(BOULDER_X - 3, GROUND - 4, 1, 1, COLORS.stoneLight),
];
