<<<<<<< HEAD
# College Productions

The published Framer site is now an editable Next.js App Router application.
All 18 public routes render from React components and typed local content; the
served site no longer depends on the Framer runtime or CMS.

## Run locally

```bash
npm install
npm run dev
```

Production checks:

```bash
npm run lint
npm run build
npm run test:e2e
```

## Structure

- `app/(site)/` contains the home, work, about, gallery and contact routes.
- `app/(site)/work/[slug]/` renders all six project pages from static params.
- `app/(site)/gallery/[slug]/` renders all seven gallery pages from static params.
- `content/` owns visible copy, link targets, image paths, ordering and SEO data.
- `components/` contains the shared UI, layout, cards, motion and page sections.
- `styles/globals.css` contains the responsive design system and local font faces.
- `public/assets/` contains the retained image and font files.
- `app/update-tool/` contains the existing image replacement workflow.

Edit page content in `content/`, not inside the rendered page components.
Images keep their original filenames so the update tool can continue replacing
every responsive variant in a group.

## Route behavior

The retired Framer service worker is replaced by `/f2c-sw.js`, which unregisters
itself for visitors with an old registration. Navigation uses the Next.js App
Router, with the original page-wipe motion, responsive menu, image parallax,
scroll reveals and reduced-motion fallbacks.
=======
# Khalidopia-Portfolio-Site

## Website foundation

The public site is a static Astro app in `apps/site`; the shared content contract lives in `packages/content-schema`. The local site follows the cinematic editorial reference selected on 2026-10-25 in `docs/design-direction.md`; final public media, project records, copy, contact details, and inquiry provider remain gated.

Requirements: Node.js 22+ and npm.

```sh
npm install
npm run media:local --workspace apps/site
npm test
npm run typecheck
npm run build
```

The build output is `apps/site/dist/`. Do not deploy it yet: Hostinger's connected Git deployment clones the repository into production `public_html` but does not run the Astro build shown so far; deployment setup remains blocked on a safe build-and-publish path and staging/rollback verification.

Owner-provided source media belongs in the local `Photos/` folder; it is ignored by Git and must never be copied into public output without project-level approval and generated web renditions.


## Local design review

Run `npm run dev` and open `http://localhost:4321/`. The current direction keeps the Margin(s)-style photographic heroes with light gradient backgrounds on surrounding pages. Home presents Weddings, Portraits, Videos and Events; each opens a dedicated album collection.

`npm run check` checks Astro diagnostics. `npm run test:inquiry` tests private inquiry delivery with mocked transport. The backend setup is documented in `docs/inquiry-setup.md`; the local form returns an honest failure until the delivery service is configured. The owner’s recipient and mail credentials belong only in backend secrets.

`npm run build` creates a private study preview. `npm run build:release` excludes preview catalog routes and local study media, using validated published records from `apps/site/src/content/projects.json`. That file is currently empty, so release output is **not launch-ready**. Do not deploy until the development plan’s content and release gates are satisfied.


## Ordering portraits and events

Portraits and Events are direct image galleries; Weddings retains albums. The Collections navigation link opens `/collections/`. Existing non-wedding album URLs redirect to their collection.

To set the image order, name files in `Photos/portraits/` and `Photos/events/` with numeric prefixes, for example `001-opening.jpg`, `002-next.jpg`, `010-ending.jpg`. Files can remain in subfolders: the collection sorts globally by filename, rather than folder. Matching names use relative folder paths as a deterministic tie-breaker. JPEG, PNG and WebP sources are supported. No originals are renamed or modified by the generator.

After adding or renaming files, refresh the local galleries:

```sh
npm run media:collections --workspace apps/site
```

This regenerates optimized, metadata-stripped WebP images and the sorted local manifest. Restarting the server is unnecessary; refresh the page after generation. The full `media:local` command also runs this step. Local preview currently contains 72 portrait and 69 event images. Renaming changes display order without changing content-hashed image URLs. Release collections still require approved canonical project records; private filenames are used for ordering on the server and are excluded from rendered output.
>>>>>>> destination/main
