# Inside Photosynthesis: A 3D Journey from Sunlight to Sugar

An interactive scroll-based educational experience built with Next.js, React Three Fiber, GSAP ScrollTrigger, Framer Motion, and Tailwind CSS.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## If `npm run dev` shows 500 / SegmentViewNode / webpack errors

1. **Stop the dev server** (Ctrl+C in the terminal).
2. Clear caches and reinstall:

```bash
npm run clean
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue
npm install
npm run dev
```

On macOS/Linux, replace the `Remove-Item` lines with `rm -rf node_modules package-lock.json`.

3. Use **`npm run dev`**. If errors persist, try **`npm run dev:turbo`** only after a clean install — otherwise stick with the default dev server.

4. In Chrome DevTools, turn off **Disable cache** while testing unless you need a hard refresh.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server (webpack, most stable) |
| `npm run dev:clean` | Clear `.next` then start dev |
| `npm run build` | Production build |
| `npm run start` | Run production server |

## Tech stack

- Next.js App Router + TypeScript
- React Three Fiber + drei
- GSAP ScrollTrigger
- Framer Motion
- Tailwind CSS v4
