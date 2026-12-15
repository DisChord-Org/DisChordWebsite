# DisChord Website

The website of [DisChord](https://github.com/DisChord-Org/DisChord): the home, the installation guide and the documentation of the language, at <https://dischord.theindiebrand.es>.

Built with [Astro](https://astro.build) (static pages plus a few `/api/*` endpoints on the Node adapter), Tailwind CSS 4 and TypeScript.

## Quick start

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Then open <http://localhost:4321>. See [CONTRIBUTING.md](CONTRIBUTING.md) for the project structure, the conventions and how to add a page.

## Scripts

| Command                | What it does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `pnpm dev`             | Development server.                                             |
| `pnpm build`           | Type-checks, builds, and generates `llms.txt` and `llms-full.txt`. |
| `pnpm preview`         | Serves the build.                                               |
| `pnpm typecheck`       | `astro check`.                                                  |
| `pnpm check:structure` | Length limits of the source files.                              |
| `pnpm verify`          | `typecheck` and `check:structure`.                              |

## Layout

```
src/
  pages/        routes (docs/ and api/)
  layouts/      page shells
  components/   ui, layout, pixel, scenes, install, home, docs
  data/         the content as data (data/docs: the tutorial indexes)
  lib/          pure logic (pixel art, scenes, doc index)
  server/       environment, SQLite and authentication
  scripts/      client-side code of long components
  styles/       global CSS, prose and scene styles
public/         static files
scripts/        build tools and git hooks
```

Imports use the `@/` alias for `src/`.
