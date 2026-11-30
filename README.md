# Krishna Naithani — Developer Portfolio

A cinematic, single-page developer portfolio built around a 3D coder workstation.
An anonymous figure in a black hoodie sits with their back to the camera, typing at
a monitor that renders a live code editor. Scrolling drives the camera into the
screen; the rest of the site continues from there.

## Run it

```sh
bun install
bun run dev        # http://localhost:5173
bun run build      # dist/client (assets) + dist/portfolio/index.js (Worker)
bun run typecheck
bun test
```

## Stack

React 19, TypeScript, Vite, Tailwind CSS v4, React Three Fiber + drei + Three.js,
GSAP + ScrollTrigger, Lenis, Zod, Hono (Cloudflare Worker).

## Where things live

| Path | Purpose |
| --- | --- |
| `src/content/profile.ts` | Name, tagline, rotating roles, introduction, email, résumé URL |
| `src/content/projects.ts` | Project list and the RAJMAHAL case study |
| `src/content/skills.ts` | Toolkit groups — no percentage bars |
| `src/content/achievements.ts` | Milestones; only `published: true` entries render |
| `src/content/journey.ts` | Timeline milestones (no invented dates) |
| `src/content/socials.ts` | GitHub, LinkedIn and repository links |
| `src/three/` | Workstation, character, monitor texture, scene canvas, post-processing |
| `src/fluid/` | WebGL2 fluid solver and its shaders |
| `src/hooks/` | Smooth scroll, reveals, theme, magnetic hover |
| `src/styles.css` | Design tokens for Midnight Developer and Light Studio |

## Personal details to fill in

- `profile.email` is empty on purpose: no address was supplied, so none was invented.
  Add it and the contact form gains a `mailto:` fallback.
- `profile.resumeUrl` stays empty until a résumé is actually published; the terminal's
  `resume` command reports the truth rather than linking a dead file.
- Achievements ship empty. Add entries with `published: true` once they are real.

## Contact form

`/api/contact` (Hono, in `src/worker/index.ts`) validates name, email, subject and
message with Zod on the client and re-checks email/message on the server. The starter
route acknowledges with `{ demo: true }` because no mailbox is connected; the UI shows
that the message was **not** delivered and offers copy / LinkedIn instead of faking
success. Wire the route to an email API or D1 to make delivery real.

## Motion and accessibility

Lenis and ScrollTrigger share one GSAP ticker loop, so scrub timelines, sticky pins and
the 3D camera read the same smoothed scroll position. The cinematic layers are:

1. **Hero** — a 320vh pinned section. A Catmull-Rom camera path sweeps past the desk and
   presses toward the monitor while fog, exposure and a chapter readout follow the scroll.
2. **Interlude** — a 300vh pinned liquid study. `src/fluid/FluidSimulation.ts` runs a
   stable-fluids solve (advection, vorticity confinement, 30 Jacobi pressure iterations)
   at up to 1280px dye resolution, rendered through a refractive, chromatic display pass
   with pointer and scroll impulses.
3. **Projects** — the featured card pins on desktop while its arch artwork parallaxes.
4. **Contact** — the camera pulls back out of the scene.

The workstation canvas adds bloom, depth of field, chromatic aberration, grain and a
vignette. Every layer has a fallback: no WebGL2 means a styled static scene, a failed
fluid means layered gradients, and `prefers-reduced-motion` disables smooth scrolling,
camera movement, the liquid loop, typing and the preloader.

Append `?motion=full` to the URL to force the cinematic path on a machine set to reduce
motion, or `?motion=reduce` to force the static one.

## Deploy

`deploy.json` points at the build output after `bun run build`; deploy with the
`sites_deploy` tool from this directory. For Vercel, the standard Vite build
(`bun run build`) can be served as a static site.
