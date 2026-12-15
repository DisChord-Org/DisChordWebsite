import { PALETTE } from './palette';
import { type PixelRect, seeded } from './pixel';

export const SCENE_W = 160;
export const SCENE_H = 64;
export const HORIZON = 36;
/** Row of the slab the mascots stand on (their feet touch this line). */
export const FLOOR = 58;

// The sun is amber; blurple is kept for what belongs to Discord.
const SUN = { light: PALETTE.sunLight, mid: PALETTE.sunMid, dark: PALETTE.sunDark, rayDim: PALETTE.sunRayDim };

/** Collects single cells, then merges them into horizontal runs. */
class Canvas {
    private cells = new Map<string, string>();

    set(x: number, y: number, fill: string) {
        if (x < 0 || y < 0 || x >= SCENE_W || y >= SCENE_H) return;
        this.cells.set(`${x},${y}`, fill);
    }

    toRects(): PixelRect[] {
        const rows = new Map<number, [number, string][]>();
        for (const [key, fill] of this.cells) {
            const [x, y] = key.split(',').map(Number);
            if (!rows.has(y)) rows.set(y, []);
            rows.get(y)!.push([x, fill]);
        }

        const rects: PixelRect[] = [];
        for (const [y, cells] of rows) {
            cells.sort((a, b) => a[0] - b[0]);
            let i = 0;
            while (i < cells.length) {
                const [x, fill] = cells[i];
                let end = i + 1;
                while (end < cells.length && cells[end][1] === fill && cells[end][0] === cells[end - 1][0] + 1) end++;
                rects.push({ x, y, w: end - i, h: 1, fill });
                i = end;
            }
        }
        return rects;
    }
}

export interface Scene {
    /** Twinkling stars, in two groups that blink out of phase. */
    stars: [PixelRect[], PixelRect[]];
    /** Faint static stars of a far layer. */
    far: PixelRect[];
    /** Distant hills on the horizon, drawn in front of the sun. */
    hills: PixelRect[];
    /** Thin clouds drawn over the sun. */
    clouds: PixelRect[];
    sun: PixelRect[];
    /** Rays, in two groups that alternate. */
    rays: [PixelRect[], PixelRect[]];
    ground: PixelRect[];
    /** Sun reflection as two complementary dither patterns that alternate. */
    reflection: [PixelRect[], PixelRect[]];
}

export function buildScene(): Scene {
    const rand = seeded(7);
    const cx = SCENE_W / 2;
    const radius = 22;

    // Sun: a half disc sitting on the horizon, with retro slits near the bottom.
    const sun = new Canvas();
    const slits = new Set([1, 2, 4, 7]);
    for (let y = HORIZON - radius; y < HORIZON; y++) {
        const dy = HORIZON - y;
        if (slits.has(dy)) continue;
        for (let x = 0; x < SCENE_W; x++) {
            const d = Math.hypot(x + 0.5 - cx, y + 0.5 - HORIZON);
            if (d > radius) continue;
            sun.set(x, y, dy > 16 ? SUN.light : dy > 8 ? SUN.mid : SUN.dark);
        }
    }

    // Halo: a dithered ring of dim amber hugging the disc, so the sun glows instead of being cut out.
    for (let y = HORIZON - radius - 3; y < HORIZON; y++) {
        for (let x = 0; x < SCENE_W; x++) {
            const d = Math.hypot(x + 0.5 - cx, y + 0.5 - HORIZON);
            if (d <= radius || d > radius + 2.5 || (x + y) % 2) continue;
            sun.set(x, y, '#3a2f1c');
        }
    }

    // Rays: short stepped dashes fanning out of the sun; odd and even ones alternate.
    const rayGroups = [new Canvas(), new Canvas()];
    const rays = 11;
    for (let i = 0; i < rays; i++) {
        const angle = Math.PI * (0.08 + (0.84 * i) / (rays - 1));
        const start = radius + 3 + (i % 2) * 2;
        const length = 3 + (i % 3) * 2;
        for (let r = start; r < start + length; r++) {
            const x = Math.round(cx - Math.cos(angle) * r);
            const y = Math.round(HORIZON - Math.sin(angle) * r);
            if (y >= HORIZON) continue;
            rayGroups[i % 2].set(x, y, i % 2 ? SUN.light : SUN.rayDim);
        }
    }

    // Horizon, staggered ground lines and the slab the mascots stand on.
    const ground = new Canvas();
    for (let x = 0; x < SCENE_W; x++) ground.set(x, HORIZON, '#30363d');
    const lines: [number, number, number, string][] = [
        [40, 4, 156, '#1d2331'],
        [46, 40, 160, '#262d3d'],
        [52, 0, 120, '#2a3142'],
    ];
    for (const [y, from, to, fill] of lines) {
        for (let x = from; x < to; x++) {
            // Dashes, so it reads as water instead of as a border.
            if ((x + y * 3) % 17 < 12) ground.set(x, y, fill);
        }
    }
    for (let y = FLOOR; y < SCENE_H; y++) {
        for (let x = 0; x < SCENE_W; x++) ground.set(x, y, y === FLOOR ? '#30363d' : '#0f121a');
    }

    // Sun reflection: dithered columns that narrow as they go down.
    const reflection = [new Canvas(), new Canvas()];
    for (let y = HORIZON + 1; y < HORIZON + 13; y++) {
        const t = y - HORIZON;
        const half = Math.max(2, Math.round(radius - t * 1.6));
        if (t % 3 === 0) continue;
        for (let x = cx - half; x < cx + half; x++) {
            reflection[(x + y) % 2].set(x, y, t > 6 ? SUN.dark : SUN.mid);
        }
    }

    // Stars: a handful of single pixels in the sky, split into two blinking groups.
    const stars: [PixelRect[], PixelRect[]] = [[], []];
    for (let i = 0; i < 26; i++) {
        const x = Math.floor(rand() * SCENE_W);
        const y = Math.floor(rand() * (HORIZON - 8));
        const fill = rand() > 0.5 ? '#8b919c' : '#4b5263';
        if (Math.hypot(x - cx, y - HORIZON) < radius + 16) continue;
        stars[i % 2].push({ x, y, w: 1, h: 1, fill });
    }
    // A few near, bright stars: a white core with a dim cross, in the same blinking groups.
    const bright: [number, number][] = [
        [18, 13],
        [141, 11],
        [33, 25],
        [122, 22],
    ];
    bright.forEach(([x, y], i) => {
        stars[i % 2].push(
            { x, y, w: 1, h: 1, fill: PALETTE.fg },
            { x: x - 1, y, w: 1, h: 1, fill: '#4b5263' },
            { x: x + 1, y, w: 1, h: 1, fill: '#4b5263' },
            { x, y: y - 1, w: 1, h: 1, fill: '#4b5263' },
            { x, y: y + 1, w: 1, h: 1, fill: '#4b5263' },
        );
    });

    // Far layer: faint, static dust of stars behind everything.
    const far = new Canvas();
    for (let i = 0; i < 40; i++) {
        const x = Math.floor(rand() * SCENE_W);
        const y = 8 + Math.floor(rand() * (HORIZON - 12));
        if (Math.hypot(x - cx, y - HORIZON) < radius + 6) continue;
        far.set(x, y, '#1d2331');
    }

    // Distant hills on both sides of the sun, a shade lighter than the night, with a lit rim.
    const hills = new Canvas();
    const hill = (from: number, to: number, peak: number) => {
        const mid = (from + to) / 2;
        const half = (to - from) / 2;
        for (let x = from; x < to; x++) {
            const t = 1 - Math.abs(x + 0.5 - mid) / half;
            const top = HORIZON - Math.max(1, Math.round(peak * Math.sin((t * Math.PI) / 2)));
            for (let y = top; y < HORIZON; y++) hills.set(x, y, y === top ? '#232a3b' : '#141925');
        }
    };
    hill(-6, 34, 5);
    hill(22, 62, 3);
    hill(100, 140, 4);
    hill(128, 168, 6);

    // Two thin clouds drifting over the sun, lit amber from below.
    const clouds = new Canvas();
    const cloud = (x: number, y: number, w: number) => {
        for (let i = 0; i < w; i++) {
            clouds.set(x + i, y, '#1a1f30');
            if (i > 1 && i < w - 2) clouds.set(x + i, y - 1, '#1a1f30');
            if (i > 0 && i < w - 1) clouds.set(x + i, y + 1, i % 2 ? SUN.rayDim : '#3a2f1c');
        }
    };
    // Left out for now: they read as dark bars over the sun. Call cloud(x, y, width) to bring them back.
    void cloud;

    return {
        stars,
        far: far.toRects(),
        hills: hills.toRects(),
        clouds: clouds.toRects(),
        sun: sun.toRects(),
        rays: [rayGroups[0].toRects(), rayGroups[1].toRects()],
        ground: ground.toRects(),
        reflection: [reflection[0].toRects(), reflection[1].toRects()],
    };
}
