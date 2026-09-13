# Ranjith — Systems in Motion

Personal portfolio. React + Vite + TypeScript, Tailwind CSS v4, Three.js via @react-three/fiber / drei, GSAP ScrollTrigger, Lenis.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build → dist/
npm run preview
```

## Where things live

| What | File |
| --- | --- |
| Every project fact (copy, contribution, tech, workflow, architecture, metrics, links, assets) | `src/data/projects.ts` |
| Identity, contact, experience, timeline, skills | `src/data/site.ts` |
| Constellation relationships | `src/data/graph.ts` (derived from project `tags`) |
| Design tokens | `src/styles/index.css` (`:root` + `@theme`) |
| 3D scenes (lazy-loaded) | `src/scenes/` |
| Project interactions | `src/projects/interactives/` |
| Home sections | `src/sections/` |

## Filling in placeholders

Missing information shows as an amber `[ADD …]` chip in **development only**; production builds hide it (and never render a broken button).

- **Resume** — `public/assets/resume/ranjith-kumar-reddy-resume.pdf`, set as `resume` in `src/data/site.ts`. Replace the file to update it.
- **Links** — set `links.live`, `links.github`, `links.demo`, `links.caseStudy` on a project. A button appears only for links that are set (no placeholder).
- **Screenshots / videos** — drop files in `public/assets/<project-id>/` and add them to `assets.screenshots` / `assets.videos` (videos take an optional `poster`). Videos load only when played.
- **Outcome / lessons** — set `outcome` / `lessons` on a project.


Only add documented facts — no invented metrics, users or results.

## Testing fallbacks

- No WebGL: open `/?nowebgl`
- Reduced motion: enable "reduce motion" in the OS / DevTools rendering panel

Screenshots in `public/assets` were converted from `Project assets/` to WebP (max 1600px wide).
