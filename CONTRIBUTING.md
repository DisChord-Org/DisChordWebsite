# Contributing to the DisChord Website

Thank you for your interest in contributing to the **DisChord website**! This is the site of the language: the home, the installation guide and the documentation. We value contributions that keep it as accessible and intuitive as DisChord itself.

---

## Getting Started

1. **Fork the Repository**: Create a personal fork on GitHub.
2. **Clone Your Fork**:
   ```bash
   git clone https://github.com/your-username/DisChordWebsite.git
   ```
3. **Install Dependencies** (it also installs the `commit-msg` hook):
   ```bash
   pnpm install
   ```
4. **Set Up the Environment**: copy `.env.example` to `.env`. The login is the shared one of `theindiebrand.es` (the LoginServer); `.env.example` explains how to point to a local one.
5. **Create a Local Feature Branch**:
   ```bash
   git checkout -b feature/awesome-new-page
   ```
6. **Run It**:
   ```bash
   pnpm dev
   ```

| Command              | What it does                                                         |
| -------------------- | -------------------------------------------------------------------- |
| `pnpm dev`           | Starts the development server on `http://localhost:4321`.            |
| `pnpm build`         | Type-checks, builds the site and generates `llms.txt` / `llms-full.txt`. |
| `pnpm typecheck`     | `astro check`: reports no errors, warnings or hints.                 |
| `pnpm check:structure` | Checks the length limits of the files (see [Keeping Files Short](#keeping-files-short)). |
| `pnpm verify`        | Runs `typecheck` and `check:structure`.                              |

---

## Project Structure

The pages are built ahead of time; only `/api/*` (login, sessions, progress) runs on a server. Everything lives under `src/`, and each folder has one job:

```
src/
├── pages/        Routes. One file is one URL. Nothing else goes here.
│   ├── docs/       The documentation, one folder per tutorial (chord, dischord, create-bot, typing).
│   └── api/        The server endpoints. They only orchestrate: read the request, call src/server, answer.
├── layouts/      The shells of a page (Base, DocsLayout, LegalLayout).
├── components/   Astro components, grouped by what they are:
│   ├── ui/         Generic pieces with no knowledge of the site (Button, Callout, CodeWindow, Panel...).
│   ├── layout/     The frame of every page (Nav, Footer, Section, SectionHeading, ScrollProgress, Wordmark).
│   ├── pixel/      The pixel-art primitives (PixelRects, PixelSprite, PixelIcon...).
│   ├── scenes/     The animated pixel-art scenes and the ghost (Ghost, ConstructionScene, HeroScene...).
│   ├── install/    The installation guide.
│   ├── home/       The sections of the home page.
│   └── docs/       What the documentation pages are made of (TutorialSection, ChatMessage, DocsNav...).
├── data/         The content, as data. Texts and links live here, not in the components.
│   └── docs/       The index of each tutorial and the sets of the documentation sidebar.
├── lib/          Pure logic with no UI: the pixel-art helpers (lib/pixel), the scene definitions
│   │             (lib/scenes), the index of a tutorial (lib/docs), syntax highlighting, sessions.
├── server/       Server-only code: environment, database (SQLite) and authentication.
├── scripts/      The client-side code of a component, when it is long enough to deserve its own file.
└── styles/       global.css (Tailwind and the theme), prose.css, and the CSS a component outgrows (styles/scenes).
```

Outside `src/`: `public/` (static files served as they are), `scripts/` (tools that run on the machine: `build-llms.mjs`, `generate-og.py`, the git hooks and `check-structure.mjs`) and `data/` (the SQLite file, never committed).

### Where does it go?

- **A text, a link or a list** that a page shows → `src/data/`. A component receives it as a prop.
- **Logic you could test without rendering anything** → `src/lib/`.
- **Anything that touches the database, a secret or the environment** → `src/server/`. It must never be imported from a component that runs in the browser.
- **A piece used by one page only** → keep it next to the page's section (`components/home/`, `components/docs/`). **Used by two or more sections** → `components/ui/` or `components/layout/`.
- **More than ~40 lines of CSS or client script in a component** → move it to `src/styles/` or `src/scripts/` and import it. The component keeps the markup.

### Imports

Use the `@/` alias (it points to `src/`) for anything outside the folder of the file, and `./` for a sibling. Never write `../../..`:

```astro
---
import Callout from '@/components/ui/Callout.astro';
import { CHORD_INDEX } from '@/data/docs/chord';
import Panel from './Panel.astro';
---
```

---

## How to Contribute

### Adding a Documentation Page

The documentation is made of **tutorials** (`chord`, `dischord`, `create-bot`, `typing`). The index of each one is written once, as a tree, in `src/data/docs/<tutorial>.ts`; the sidebar, the numbered headings and the index of each page come from it, so they never disagree.

1. **Add the entry** to the tree in `src/data/docs/<tutorial>.ts`: an `id` (the anchor), a `title`, a `description` of 80 to 160 characters for search engines and, if it applies, a `level`. Mark it `soon: true` if it is planned but not written yet.
2. **Create the page** at `src/pages/docs/<tutorial>/<slug>.astro` (the folders follow the tree). Copy a neighbour: every page is a `TutorialSection` made of `ChatMessage`, `CodeWindow` and `Callout`. A section with no page file gets a generated "in preparation" page from `[...slug].astro`; writing the file replaces it.
3. **Add the images** to `public/images/docs/<tutorial>/` and show them with `DocImage`.
4. Check it in the browser, and run `pnpm build` once: the `llms.txt` files are generated from the built pages.

### Adding a Component

1. Pick its folder with [Where does it go?](#where-does-it-go). Name the file in `PascalCase`, the same as the component.
2. Give it a typed `Props` interface. Use the theme tokens of `global.css` (`@theme`), not literal colors, except in the pixel art, which takes its colors from `lib/pixel/palette.ts`.
3. Do not hardcode texts that belong to the content: take them from `src/data/`.

### Adding a Pixel-Art Scene

The art is data and the component only draws it: put the sprites and the rectangles in `src/lib/scenes/<name>.ts`, the animation in `src/styles/scenes/<name>.css`, the behavior in `src/scripts/<name>.ts`, and keep the `.astro` file to the markup.

### Language

The website is in **Spanish** for the people who read it (texts, headings, `data/`), following DisChord's **Natural Operator** philosophy: words over symbols where possible. The **code is in English**: names, comments and commit messages.

---

## Contribution Checklist

Before submitting a Pull Request, please ensure:

- Your code follows existing formatting and style (4 spaces, single quotes, semicolons).
- Your commit messages are one line, in English, and start with `add:`, `modify:`, `fix:`, `refactor:` or `delete:`. `pnpm install` installs a `commit-msg` hook (`scripts/prepare.mjs`) that rejects any other message.
- `pnpm verify` passes: `astro check` reports 0 errors, 0 warnings and 0 hints, and no file goes over the length limits.
- `pnpm build` finishes without errors if you touched a page, a layout or `src/data/`.
- You looked at the page you changed in the browser, in a wide and a narrow window, and with the keyboard (focus is visible, nothing needs the mouse).
- Images have `alt` text, and a motion is wrapped in `prefers-reduced-motion`.
- No secret is committed: `.env` and `data/` stay out of the repository; a new setting goes into `.env.example` with a comment.
- Documentation (like `README.md`, this file or comments) has been updated if applicable.

---

## Keeping Files Short

Source files under `src/` and `scripts/` are kept short, and `pnpm check:structure` enforces it:

- **From 300 lines** it prints a `[WARNING]` for the file. It does not fail: either justify the length or split the file.
- **From 400 lines** it fails. Split the file by responsibility (not by moving lines around): the data of a scene from its markup, the styles from the script.
- **Exceptions** are listed, with their reason, in `scripts/check-structure.mjs`. The list is empty and should stay that way.

---

## Submitting a Pull Request

1. Push your changes to your fork.
2. Submit a Pull Request targeting the `main` branch.
3. Provide a clear description of the problem solved or feature added, with a screenshot if the page looks different.
4. Reference any relevant issue numbers.

---

## Code of Conduct

We are committed to creating a welcoming and inclusive community. Please be respectful of others' ideas and contributions.

## License

By contributing to the DisChord website, you agree that your contributions will be licensed under the same license as the rest of DisChord: the **ISC License**.
