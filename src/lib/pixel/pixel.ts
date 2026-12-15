export interface PixelRect {
    x: number;
    y: number;
    w: number;
    h: number;
    fill: string;
}

/** Builds rects from a character grid, merging horizontal runs of the same color. */
export function gridToRects(grid: string[], palette: Record<string, string>, ox = 0, oy = 0): PixelRect[] {
    const rects: PixelRect[] = [];

    grid.forEach((row, y) => {
        let x = 0;
        while (x < row.length) {
            const ch = row[x];
            const fill = palette[ch];
            if (!fill) {
                x++;
                continue;
            }
            let end = x + 1;
            while (end < row.length && row[end] === ch) end++;
            rects.push({ x: ox + x, y: oy + y, w: end - x, h: 1, fill });
            x = end;
        }
    });

    return rects;
}

/** A tiny deterministic PRNG so the scene is identical on every build. */
export function seeded(seed: number) {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
