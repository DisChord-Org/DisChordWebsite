/*
 * The index of a tutorial. It is written once, as a tree; from it come the list of the index
 * (with its links) and the numbered headings of the sections, so they never disagree.
 */
/** The signs of difficulty of the tutorials (see DifficultyIcon): the same ones as in the intro. */
export type Level = 'info' | 'easy' | 'medium' | 'hard' | 'complex' | 'expert';

export interface IndexItem {
    /** The anchor of the section. */
    id: string;
    title: string;
    /** Its own sign of difficulty, if the sections of the tutorial are not all of the same level. */
    level?: Level;
    /** Planned but not written yet: it is listed, marked as "próximamente". */
    soon?: boolean;
    /** What the page says, in one sentence of 80 to 160 characters: the description for search engines. */
    description?: string;
    /** A shorter title for the <title> tag of the page, when the heading is long. The heading (h1, menu) keeps `title`. */
    seoTitle?: string;
    children?: IndexItem[];
}

export interface IndexEntry {
    id: string;
    title: string;
    /** The page of the section, which hangs from the page of the tutorial. */
    href: string;
    /** "2" for a section, "2.1" for a subsection. */
    number: string;
    /** 1 for a section, 2 for a subsection. */
    level: 1 | 2;
    /** The sign of difficulty of the section, if it has one of its own. */
    difficulty?: Level;
    soon?: boolean;
    description?: string;
    seoTitle?: string;
}

/**
 * The tree as a flat list, in order, with the numbers worked out. `base` is the path of the
 * page of the tutorial: a section lives under it, and a subsection under its section.
 */
export function numbered(items: IndexItem[], base: string): IndexEntry[] {
    const entries: IndexEntry[] = [];

    items.forEach((item, i) => {
        const number = String(i + 1);
        const href = `${base}/${item.id}`;
        entries.push({
            id: item.id,
            title: item.title,
            href,
            number,
            level: 1,
            difficulty: item.level,
            soon: item.soon,
            description: item.description,
            seoTitle: item.seoTitle,
        });
        item.children?.forEach((child, j) => {
            entries.push({
                id: child.id,
                title: child.title,
                href: `${href}/${child.id}`,
                number: `${number}.${j + 1}`,
                level: 2,
                difficulty: child.level,
                soon: child.soon,
                description: child.description,
                seoTitle: child.seoTitle,
            });
        });
    });

    return entries;
}

/** A node of the sidebar: the label is the number and the title. */
export interface NavNode {
    label: string;
    href: string;
    /** The sign of difficulty shown in front of the link. */
    level?: Level;
    soon?: boolean;
    children?: NavNode[];
}

/** The same tree as a branch of the sidebar. */
export function toNav(items: IndexItem[], base: string): NavNode[] {
    return items.map((item, i) => {
        const href = `${base}/${item.id}`;
        return {
            label: `${i + 1}. ${item.title}`,
            href,
            level: item.level,
            soon: item.soon,
            children: item.children?.map((child, j) => ({
                label: `${i + 1}.${j + 1}. ${child.title}`,
                href: `${href}/${child.id}`,
                level: child.level,
                soon: child.soon,
            })),
        };
    });
}

/** The entry with that id; it fails loudly if a section is written that is not in the index. */
export function entryFor(entries: IndexEntry[], id: string): IndexEntry {
    const entry = entries.find((candidate) => candidate.id === id);
    if (!entry) throw new Error(`The index has no section with the id "${id}".`);
    return entry;
}

/**
 * The sections of a tutorial that still have no page file of their own. `written` are the paths of
 * the page files of the tutorial's folder (what `import.meta.glob` returns, e.g. "./variables.astro"):
 * a page file takes the place of the generated page of its section, so those are left out.
 */
export function unwritten(items: IndexItem[], base: string, written: string[]): { entry: IndexEntry; slug: string }[] {
    const files = new Set(written.map((file) => file.replace(/^\.\//, '').replace(/\.astro$/, '')));

    return numbered(items, base)
        .map((entry) => ({ entry, slug: entry.href.slice(base.length + 1) }))
        .filter(({ slug }) => !files.has(slug));
}
