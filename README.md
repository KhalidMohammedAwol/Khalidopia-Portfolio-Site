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
