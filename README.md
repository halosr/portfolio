# hellosr.in

Portfolio of Subhakanta Roul. React 19, TypeScript, Vite and three.js.

One set of about 1,200 blocks flies between 3D formations as you scroll. There are no model files or textures.

## Run it

Needs Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev      # develop
npm run build    # type check, build and prerender into dist/
npm run lint
```

The contact form needs `VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID` and
`VITE_APP_EMAILJS_PUBLIC_KEY` in `.env`, and in the host's settings.

## Where things are

- `src/content.ts`: most of the copy, plus links, roles, projects and skills. Start here for updates.
- `public/people/`: photos for the People section. Add names, links and quotes in `src/content.ts`. Someone
  without a quote shows only on the dev server, along with a note of what is missing.
- `src/sections/`: one component per section.
- `src/scene/formations.ts`: the shapes the blocks make.
- `src/scene/engine.ts`: rendering, movement and scroll tracking. An element with `data-stage="globe"`
  reserves the space where that formation is drawn.
- `src/scene/quotes.ts`: flies the blocks from one testimonial card to the next. `flow.ts` holds the timing.
- `src/scene/bus.ts`: how buttons and scrolling tell the scene what to show.
- `scripts/prerender.mjs`: writes the rendered page into `dist/index.html`.

The scene respects reduced motion, and the page still works without WebGL.
