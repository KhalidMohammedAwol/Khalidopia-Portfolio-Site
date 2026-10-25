# Khalidopia Development Plan

**Status:** Local implementation in progress — interactive UI implemented; content, production integration, and release validation incomplete  
**Last updated:** 2026-10-25  
**Source of truth:** This file is the working record for scope, task status, dependencies, decisions, blockers, and acceptance. Update it whenever work is started, completed, blocked, or materially changed.

## Stronger depth and page fades — 2026-10-25

Owner requested more defined home parallax and loading-style fades on other pages. Increased hero image translation to ±18% with 60% overscan, keeping both native scroll timelines and the passive-scroll fallback. Browser measurements now show 111–117px of image travel per 400px scroll (previously 64–68px). All four heroes cover the viewport without gaps in desktop/mobile native and fallback checks. Reduced-motion behavior still cancels/restores the effect.

Secondary pages now use one-time 500ms opacity fades, staggered by 60ms with at most 180ms delay for simultaneously visible elements. Applies to page headings, collection links, cards, flat images, wedding images, About sections, inquiry form and privacy content. Photos wait for image load when necessary. Nested parent/child reveals are deduplicated; content remains visible without JavaScript. Reduced motion skips or cancels fades. Home keeps its 300ms entrance reveal.

Verification: 9 secondary routes checked for fades, scrolling images checked for later reveals, reduced-motion/no-JavaScript visibility checked. Astro diagnostics: zero errors/warnings (15 hints); static build: 54 pages. Real-device performance remains a separate acceptance check. No deployment.

## Collection navigation revision — 2026-10-25

Owner simplified the collection scope: **only Weddings keeps albums**. Portraits and Events now open direct image grids with full-screen viewing; Videos renders its films directly when approved content exists and currently shows an empty state. Old non-wedding album URLs redirect to their collection, preserving shared links. Collections in desktop/mobile navigation now opens a real `/collections/` overview, and `/work/` redirects there.

Added natural filename sorting across each portrait/event source tree, including folders with fewer than 15 images (the old album threshold no longer applies to these collections). The generator supports numeric prefixes such as `001-`, `002-`, `010-`; originals remain untouched. Refresh with `npm run media:collections --workspace apps/site`, also included in `media:local`. Preview now shows all 72 portraits and 69 event images. Local manifests use content-hashed WebP URLs and dimensions. Production flat galleries project only approved referenced images, order them using server-side authoring filenames, and discard those private paths from the rendered projection.

Extracted the existing dialog into a shared Lightbox component for wedding albums and flat grids, retaining keyboard/swipe/focus restoration and no-JavaScript direct-image fallback. Checks: filename-order tests 2/2; Astro zero errors/warnings (15 inference hints); 54-page static build. Browser checks passed desktop/mobile Collections navigation, all 141 image positions matching the sorted manifests, both direct-gallery viewers, wedding album/viewer retention, non-wedding legacy redirects, no-JS image opening and mobile overflow checks. No deployment or content-publication approval was inferred.

## Parallax correction — 2026-10-25

The owner reported that home hero parallax was not visible. The previous implementation was only ±24px over the entire view range and excluded touch/smaller viewports and browsers lacking ViewTimeline. Replaced it with a visible ±12% image translation and 40% image overscan. Parallax now works on desktop and touch; native ViewTimeline runs when available, with a passive-scroll/requestAnimationFrame transform fallback otherwise. Fallback geometry reads and writes are batched; it does not run an idle frame loop. Reduced-motion changes cancel animations and restore normal image framing.

Verified in desktop and mobile browser contexts, with both native timelines and the forced fallback. A 400px scroll changes image translation by 64–68px. All four heroes cover their visible bounds without gaps; toggling reduced motion off/on restores/stops parallax. No browser errors. Astro check: zero errors/warnings (13 existing hints); static build: 53 pages. Physical-device performance remains unverified.

## Latest owner revisions — 2026-10-25

This section supersedes the previous design/navigation and mailto descriptions, which remain below as history.

- **Implemented:** home is four consecutive photographic category heroes: Weddings → Portraits → Videos → Events. Each opens its existing dedicated collection, with album grids there. Removed the home introduction and Selected Work grid. Template-style full-bleed images, centered cream type, guides and corners remain; no gradients are applied to hero backgrounds. Light sage/peach gradients apply to surrounding pages and footer only.
- **Implemented:** album card names are 18px, detail headings 30–54px and previous/next names 16–22px. Every album has Home and collection links at the top and bottom. Home / Collections / Studio / Contact navigation replaces the prior primary labels. Legacy category query URLs are forwarded to collections.
- **Implemented motion:** 300ms first-view opacity/8px reveals, native desktop scroll-timeline parallax limited to ±24px. No mobile parallax, scroll hijacking or continuous motion. Reduced-motion preference cancels reveals and parallax; unsupported browsers remain static. Physical-device review remains open.
- **Private contact:** removed the owner’s address and mailto links from the frontend and docs. Replaced the email-app composer with a POST form and prepared a separately hosted Worker/Resend integration. Recipient exists only in ignored backend configuration. Owner confirmed no mail service yet and explicitly requested preparation. No service account, credentials, DNS changes, mail delivery or deployment was performed. See `docs/inquiry-setup.md` and `docs/adr/001-private-inquiry-endpoint.md`. W2.6 and W3.8 remain open until live service/staging delivery evidence exists.
- **Verification:** static build passes; schema tests 8/8 and backend tests 7/7 pass. Astro diagnostics have zero errors/warnings with existing inference hints. Browser checks passed four category hero links, four 10-entry collections, collection/album/Home round trips, smaller title sizes, light theme, parallax/reduced motion, 9 mobile routes without overflow, mobile menu, native viewer, no-JS navigation/POST form, and mocked submission failure/success. Worker packaging dry-run passes. No real email was sent. Real-device, sender authentication, inbox delivery, final content and staging/release gates remain open.

## Latest execution update — 2026-10-25

This update supersedes the earlier visual-direction description and historical implementation counts where indicated. The website is still a local preview, not accepted for production release.

- **New owner direction:** replace the rejected Apple-inspired design with the cinematic editorial direction of [Margin(s) Studio](https://margins-studio.framer.website/studio). Inspected its live desktop layout and page structure. Implemented charcoal/cream colors, monospace labels, framed photographic heroes, flat work grids, Studio page, editorial contact layout, and a large typographic footer. Shared navigation now reads Work / Video / Studio / Contact, retaining existing URLs and four filters.
- **W1.2–W1.5 / W2.4, in progress:** portrait categories now validate in both shared schemas. Added server-side ingestion of canonical authoring records, draft exclusion and sanitized public projection, plus all seven layout branches. `src/content/projects.json` is intentionally empty until real project approvals are recorded. Existing session/catalog studies remain preview-only. Do not mark the integration or renderer accepted without populated-content integration coverage.
- **W2.6 / W3.8, still in progress:** owner supplied a private recipient address. Booking now prepares an email with name, email, session type, optional date/location and message. It explicitly requires sending in the visitor’s email app. Without JavaScript, disabled form controls prevent personal data from becoming a GET query; a direct email link remains. This is a fallback, not the plan’s durable provider integration. Provider selection/delivery/retention testing remains open.
- **W3.1, in progress:** declared Sharp as a direct dependency and ensured local media output directory creation. Responsive production-image attributes are supported by the project renderer; generation of responsive AVIF/WebP sets and hashes is still open.
- **W3.3–W3.5, in progress:** added an explicit `SITE_RELEASE=true` build path, excludes study routes/catalog records and removes copied `local-media` from release output. Preview pages use noindex and disallow crawling; sitemap and robots are generated according to mode. Release path still needs a full privacy/output test and must not be deployed with the empty content set.
- **Fresh verification:** schema tests 8/8 passed, schema type check passed; local Astro build produced 53 pages. Browser regression passed all four 10-entry category filters; modal open/next/Escape; mobile menu navigation; and overflow checks on six routes at 390px. No browser JavaScript errors were reported. Desktop/mobile screenshots reviewed. Full app check reports zero errors/warnings with type-inference hints. These checks do not substitute for real-device, content, provider, staging or release acceptance.
- **Unchanged blockers:** required genuine project/session inventory and consent records; owner biography/business facts; ten actual films and playback acceptance; responsive-media processing; CI; Hostinger staging/deployment/rollback; real-device/performance tests and W4 acceptance. No production deployment, Git push, or CLI implementation has occurred.

## 1. Product sequence and governing rules

1. **Build and complete the public website first. Do not start CLI implementation before the website is accepted as complete.** CLI design/build, CLI-specific tooling, and CLI tests belong to the later CLI phase.
2. Implement the shared content schema during the website foundation because the website needs it and the CLI will later consume the same package. Do not build CLI commands or CLI-specific scaffolding alongside it.
3. Do not start production UI components until the owner approves `docs/design-direction.md`. Any prototype created before approval must be clearly labeled provisional.
4. Never treat passing tests as creative approval, project consent, or production release approval. These are distinct, explicit owner decisions.
5. Use only real, owner-provided, permissioned project content. Do not invent clients, locations, dates, images, testimonials, pricing, contact information, business claims, or consent.
6. Do not modify the live production site or deploy to production without explicit owner approval.
7. Record a proposed architecture deviation as an ADR, including cost, performance, maintenance, privacy, and migration consequences; get owner approval before implementing it.
8. Keep sports out. The owner has expanded the photography scope to weddings, portraits, and events; Video is a format/filter with one video per film entry. The current shared schema still needs portrait support.
9. Build from scratch. If an existing domain or indexed URLs are found, preserve valid routes with evidence-based redirects; prove staging and rollback before release.

## 2. Scope and brief authority

- **Website:** mobile-first static Astro portfolio for weddings, portraits, video and events. Home is four consecutive category heroes in that order. Weddings shows albums; Portraits and Events show images directly, and Videos shows films directly. Wedding albums offer return links to both the collection and home. Collections navigation opens `/collections/`. Main navigation: **Home / Collections / Studio / Contact**; Studio retains `/about/` and Contact retains `/inquire/`. Latest owner revisions above govern design and interaction scope.
- **Shared contract:** `packages/content-schema/src/index.ts` is the one canonical Zod/TypeScript contract used by both the Astro website and the future CLI. Public output must be a sanitized projection, never a private authoring manifest.
- **CLI:** a later, macOS-first local publishing workflow for importing, previewing, validating, publishing, listing, updating, and unpublishing projects. It is explicitly deferred until the website phase passes its completion gate.
- **Architecture defaults:** Astro static output, no CMS/database/admin app, Hostinger pending audit, Bunny Stream for short public films, optimized photo renditions in Git only up to the agreed review threshold, no always-on backend for content.
- **Reference briefs:** `KHALIDOPIA_WEBSITE_BRIEF-2.md` (v2.1, 2026-10-23) and `KHALIDOPIA_PIPELINE_CLI_BRIEF.md` (v1.0, 2026-10-23), provided outside the repository under `/Users/khalid/Downloads/`. The owner has clarified that no PHP website exists; this is a greenfield website build. Where the website brief assumes a PHP migration, this plan adapts those tasks to verify whether any existing domain, URLs, SEO presence, or hosting setup needs preservation. The active sequencing decision remains: website first; CLI after website completion.

## 3. Status key and tracking policy

- `[ ] Not started`
- `[~] In progress`
- `[x] Complete` — acceptance evidence is recorded; do not mark complete based only on code compiling.
- `[!] Blocked` — a dependency or owner-provided input is missing; explain the blocker and next action.
- `[?] Needs owner decision`

Tasks should be updated in place. Preserve completed evidence and decisions; add a dated note when scope changes. Mark a task blocked rather than silently substituting mock facts, assets, credentials, or infrastructure assumptions.

## 4. Current implementation and remaining work

This section supersedes earlier “finished” summaries. The UI is a working local preview, **not a completed or publish-ready website**. Historical build/test results below do not certify the latest code or production readiness.

### Completed local work

- [x] Astro workspace, schema package, and website-first sequencing established; no CLI implementation.
- [x] Owner selected Apple-inspired Modern Art Gallery: photography-led cards, system typography, near-neutral gradients, static hero, and normal page scrolling.
- [x] Shared responsive shell with Home / Video / About / Book, mobile menu, skip link, focus styles, and footer.
- [x] Work moved into home with four in-place category filters, default Weddings, URL state, browser Back support, and a legacy `/work/` redirect to `/#work`.
- [x] Ten catalog slots per category with individual session routes; placeholders remain explicitly pending.
- [x] Category-scoped previous/next session links, looping at the ends, plus top and bottom “Back to home page” links.
- [x] Photo viewer: modal open/close, X/Escape/outside dismissal, arrows, horizontal swipe, focus return, scroll unlock, and Fill screen / Fit photo.
- [x] Mobile viewer uses full viewport width with overlaid controls. Mobile photo cards use near-viewport heights.
- [x] One-time 450ms opacity/12px rise reveals on load/scroll; 200ms viewer image fades. Reduced motion cancels/disables these effects. No infinite content loading or forced scroll snapping is implemented.
- [x] Film detail routes use a single immersive placeholder instead of an image-frame grid.
- [x] Local 1600px sRGB WebP preparation and session manifest generation; raw originals remain Git-ignored.

Implementation references: [shared shell](apps/site/src/layouts/SiteLayout.astro), [home and filters](apps/site/src/pages/index.astro), [category navigation](apps/site/src/components/CollectionNav.astro), [cards](apps/site/src/components/CollectionGrid.astro), [session viewer](apps/site/src/pages/work/gallery/[slug].astro), [scroll reveals](apps/site/src/scripts/reveal.ts).

### Content coverage — placeholders are not finished galleries

Verified against [catalog](apps/site/src/data/catalog.ts) and [session manifest](apps/site/src/data/session-manifest.json) on 2026-10-24:

| Collection | Requested | Local source sessions | Sessions displaying 15–20 images | Remaining content |
|---|---:|---:|---:|---|
| Weddings | At least 10 | 4 | 3 | 1 source folder below 15 images; 6 additional sessions |
| Portraits | At least 10 | 6 | 2 | 4 source folders below 15 images; 4 additional sessions |
| Events | At least 10 | 3 | 2 | 1 source folder below 15 images; 7 additional sessions |
| Video | At least 10 individual videos | 0 videos inventoried | Not applicable | 10 videos, posters, captions/playback details |

There are **128 generated session images across 7 populated galleries**. The script uses the first 20 alphabetically sorted JPEGs and suppresses galleries with fewer than 15 files. Its `ready` flag means “enough source images,” **not curated, consent-verified, or approved for publication**. Folder names do not prove distinct publishable sessions. No images should be duplicated or unrelated sessions mixed to reach the target.

### Remaining work, in execution order

1. **Unify the production content path (W1.2–W1.5, W2.4, W3.3).** Add portraits to the canonical schema and tests; route the site through validated public projections. The UI currently reads separate catalog/study/session data and does not enforce the schema’s consent/draft gates. Implement all seven layout blocks, remove/redirect duplicate legacy three-image study routes, and add integration coverage. These engineering tasks do not require waiting for final copy.
2. **Finish real content (W0.4, W2.2, W2.5).** Select/order the real sessions, supply missing sessions/images/videos, record per-project permissions, and replace numbered titles, generic alt text, and preview copy with owner-approved content. Confirm titles, dates, About copy, contact information, and whether Experience remains a launch route.
3. **Complete media delivery (W3.1–W3.2).** Responsive AVIF/WebP sizes, dimensions, `srcset`/`sizes`, hashed names, metadata/color checks, and dedicated larger viewer renditions where justified. Current viewer reuses the same 1600px image; it is not a separate high-resolution zoom pipeline. Review actual face crops at mobile/desktop sizes—12% positioning is a default, not a face-preservation guarantee.
4. **Connect Book and Video (W2.6, W2.9, W3.8).** Choose/configure the inquiry provider, validation, abuse protection, durable lead storage and delivery/failure states; supply contact details and extend event types to portraits. Configure real click-to-load video, captions, posters, playback errors, and privacy behavior. Film cards still have stale image-count placeholder text to correct.
5. **Finish quality and release tooling (W2.10, W3.3–W3.5, W3.9–W3.11).** Fresh build and app-level type checks, real-browser regression checks, no-JS/filter/lightbox fallbacks, CI, broken-link/media checks, privacy gating, accurate sitemap/metadata, and staging noindex/access restrictions. Remove misleading “Save inquiry draft” wording (the preview neither saves nor sends). Fix local-media setup for a clean checkout: output directory creation and an explicit Sharp dependency are missing.
6. **Validate and release (W3.6–W4.5).** Real iPhone/Android/Safari and VoiceOver review, performance measurement, staging deployment, tested rollback/cache behavior, final acceptance, and explicit production release approval. No production deployment has been performed.

### Verification evidence and limits

- Earlier recorded static build: **53 generated routes**, including pending and legacy routes. This is historical evidence; the latest home/filter/navigation/motion changes have not had a fresh successful production build in this session.
- Earlier shared-schema tests: **6/6 passed**; the root TypeScript command checks the schema source only, not all Astro/client code.
- Recent browser checks: four category filters each show 10 matching slots; Weddings default; Back navigation; old Work redirect; desktop/mobile main navigation; top/bottom gallery links; X/Escape/outside close; viewer next/swipe/focus return/scroll unlock; fit/fill geometry; mobile card sizing; reveal animation and reduced-motion behavior.
- Recent editor diagnostics: no reported errors in the touched layout, home, collection, gallery, and reveal files. This is not a substitute for a full app type check/build.
- Earlier output searches found no raw JPEGs or selected private-field strings. They do **not** establish consent enforcement, complete metadata removal, or draft exclusion end-to-end.
- Browser viewport emulation has been used; physical phone behavior, Safari/VoiceOver, slow-network performance, and release infrastructure remain unverified.

## 5. Website delivery plan

### Phase W0 — Discovery, audit, and safeguards

- [~] **W0.1 — Confirm public site details.** Domain provided: `https://khalidopia.com/`. Still confirm studio contact details and any existing Search Console/SEO records that need preservation. Keep credentials out of this plan and source control.
- [~] **W0.2 — Configure deployment workflow.** Earlier Hostinger evidence showed private-main cloning/Composer into production `public_html`, without an Astro build; auto-deploy behavior is unverified. The historical 403 has not been rechecked. Local source now has pages, but deployment still needs a verified encrypted upload/build-output path, staging, rollback, and explicit release approval.
- [ ] **W0.3 — Check for existing URLs or SEO presence.** Since there is no PHP site to migrate, do not assume legacy routes or create redirects without evidence. If a domain or indexed content already exists, inventory it and prepare only the redirects needed to preserve valid URLs.
- [~] **W0.4 — Inventory real content and permissions.** Recorded 220 JPGs in `docs/content-inventory.md`: 79 wedding, 69 event, and 72 portrait source files, approximately 634 MB. The owner confirms permission for public website use. Publishable projects, final selections, per-project consent scopes, film metadata, and owner copy remain open; raw originals stay local and excluded from Git.
- [ ] **W0.5 — Decide initial operational boundaries.** Confirm privacy/analytics default (none unless selected), inquiry-provider evaluation criteria, hosting limitations, and provisional media repository cap (review threshold: 1 GB generated assets).
- [~] **W0.6 — Record discovery findings and blockers.** Content inventory and unresolved owner inputs are documented in `docs/content-inventory.md`; URL/SEO inventory and staging/rollback evidence remain open.

**Phase exit:** launch environment and available content facts are audited or explicitly documented as unavailable; no production deployment has occurred.

### Phase W0.5 — Creative direction and owner approval

- [x] **W0.5.1 — Select reference sites with the owner.** Owner requested proposed references. Reviewed KT Merry, Greg Finck, and Jose Villa; record patterns and anti-references without copying proprietary assets/designs.
- [x] **W0.5.2 — Prepare three art-directed directions.** Proposed three directions using the same three owner-provided wedding photos; include 390px/1440px rough layouts, font samples with SIL OFL availability, hero treatment, three gallery compositions, palette, and motion notes.
- [x] **W0.5.3 — Draft `docs/design-direction.md`.** Initial proposal and alternatives documented. Subsequent owner decisions are authoritative; synchronize the older approval/category/motion language with this plan.
- [x] **W0.5.4 — Obtain creative direction sign-off.** Owner selected the Apple-inspired static hero/card direction and authorized implementation. Later approved home-based Work, portraits/video, modal viewing, and subtle reveals. This is design-direction approval only; final content/device acceptance remains W4.

**Phase exit:** Creative direction approved in conversation; implementation is authorized. Final content and production release remain separate gates.

### Phase W1 — Website foundation and canonical content contract

- [x] **W1.1 — Establish a minimal workspace.** npm workspace, static Astro application, and shared schema package exist. Local routes and UI are now implemented; no CLI package was started.
- [~] **W1.2 — Implement shared schema package first.** Schema v2 and the seven-block union exist, but both authoring/public category enums still allow only `wedding | event`. Add `portrait` and align the site with this canonical contract.
- [~] **W1.3 — Enforce schema invariants.** Schema-level validation for dates, references, consent, visible-image approval, distinct pair/offset images, film duration, and published slug stability exists. Site data bypasses these validators; wire them into the content/build path and verify with integration tests.
- [~] **W1.4 — Separate private authoring from public projection.** Allowlisted `toPublicProject` excludes private fields and drafts in schema tests. Public pages currently consume `catalog.ts`, `studies.ts`, and `session-manifest.json` instead; integration remains unfinished.
- [~] **W1.5 — Add schema fixtures and tests.** Six schema tests previously passed. Add portrait, focal-point bounds, app ingestion/public projection, and all-layout rendering coverage. Document schema migration when the contract changes; do not confuse source-count readiness with publication approval.
- [x] **W1.6 — Establish design tokens and accessible primitives.** Shared system typography, near-neutral gradients, cards, navigation, skip link, focus styles, reduced-motion handling, and upper-frame crop defaults exist. Per-image crop approval and full accessibility/device QA remain open.

**Phase exit:** the website imports one tested shared schema, invalid/unapproved content cannot enter public output, and no parallel schema exists.

### Phase W2 — Public website routes and content rendering

- [x] **W2.1 — Build shared site shell.** Home / Video / About / Book navigation implemented on desktop/mobile, with semantic landmarks, mobile-menu dismissal, footer, skip link, and focus styles. Book targets `/inquire/`; Video selects the home-page video filter.
- [~] **W2.2 — Build home page.** Static photographic hero and full Work catalog now share the home page, with inquiry CTA and film placeholder. Final media selection, genuine session titles, and remaining preview copy are still required.
- [x] **W2.3 — Build local Work browsing and filters.** Home-page Weddings / Portraits / Events / Video filters work in place; Weddings is default, All is removed, Back restores category state, and `/work/` redirects home. Ten slots per category exist; this completes browsing UI, not the required real content. No-JS behavior remains part of W2.10.
- [~] **W2.4 — Build project detail renderer.** All 40 catalog slots have routes; 7 sessions display 15–20 images in card grids, others have pending states. Home links at top/bottom and category-scoped previous/next loops are implemented. Films render one video placeholder. Implement canonical seven-block rendering and consolidate duplicate three-image legacy routes; missing public manifests do not block renderer development.
- [~] **W2.5 — Build About and supporting information pages.** About/Experience route shells exist with placeholder copy. About needs owner biography and business facts. Experience is no longer in primary navigation; confirm whether to retain it at launch. Portrait collection UI exists; content is still incomplete.
- [~] **W2.6 — Build Book/inquiry flow.** `/inquire/` provides labeled name/email/event-type/message inputs and a preview-only notice; it neither sends nor saves drafts. Correct the save-draft label, add portrait and optional date/location fields, prevent no-JS submission of personal data, and implement a real provider with validation, abuse protection, durable records, error/success handling, and contact fallback.
- [~] **W2.7 — Build Privacy and 404 pages.** Local privacy and recovery routes exist. Production privacy text must reflect chosen inquiry/video/analytics services; current text is explicitly preview-only.
- [x] **W2.8 — Add local image lightbox.** Implemented native dialog with closed-state CSS, X/Escape/outside dismissal, arrows, horizontal swipe, focus return, and scroll lock/unlock. Mobile overlays controls and offers Fill screen / Fit photo; fit preserves the full image. Browser checks pass; real-device/screen-reader and dedicated high-resolution media review remain W3.
- [~] **W2.9 — Add on-demand film playback.** Ten video routes have single immersive placeholders and previous/next navigation, not 15-frame grids. No playable video/provider integration exists. Supply approved video/poster/captions and verify Bunny capabilities before completing playback.
- [~] **W2.10 — Preserve motion and navigation resilience.** Added one-time 450ms fade/rise reveals and 200ms viewer image fades, with reduced-motion cancellation; no nested swipe rooms, Three.js, looping hero, or infinite loading. Browser filter Back navigation and viewer dismissal were checked. Finish no-JS category/viewer behavior, interrupted navigation, and Safari/device testing.

### Phase W3 — Quality, privacy, SEO, and operational readiness

- [~] **W3.1 — Implement responsive image delivery.** Local script produces up-to-1600px WebP images at quality 82 with rotation/sRGB conversion and session manifest generation. Responsive AVIF/WebP widths, dimensions, srcset/sizes, hashed names, explicit metadata checks, and larger viewer delivery are not done. Harden setup for missing output directories and explicit image dependency.
- [ ] **W3.2 — Verify image quality and toolchain.** Test representative real wedding imagery, skin tones and Display-P3 conversion; verify HEIC support on the supported Mac toolchain or document accepted export formats.
- [~] **W3.3 — Meet privacy and publication gates.** Historical output searches found no raw JPEG/source-path/private-fixture strings. These were string checks, not an integrated consent test. Prevent pending/draft/unapproved projects from release output through the canonical schema and test actual metadata and generated output.
- [~] **W3.4 — Implement SEO and migration behavior.** Canonical/basic Open Graph and static sitemap/robots exist. Robots currently allows crawling and the sitemap is manually maintained/incomplete; add staging indexing/access controls and derive launch URLs from approved content. Audit existing live URLs before adding migration redirects.
- [~] **W3.5 — Add CI checks.** Earlier static build reached 53 routes; 6 schema tests and schema-only TypeScript check passed. Latest edits have browser/editor checks, not a fresh full build. No CI workflow is present. Add app-level type checks, content/publication tests, link/media checks, reproducible clean setup, and build verification without deploying.
- [ ] **W3.6 — Deploy and validate staging.** Configure the GitHub Actions workflow for the confirmed secure Hostinger method; verify that actual `dist/` reaches staging and review release/rollback behavior. Owner adds secrets directly to repository settings. Do not change production without explicit approval.
- [ ] **W3.7 — Prove rollback and cache behavior.** Test staging restore, hashed-asset retention, HTML/cache invalidation, SSL and routing against actual hosting. Keep the current production site intact.
- [ ] **W3.8 — Verify inquiry reliability.** Test accepted, rejected, provider outage, spam/rate limit, durable lead retention/export, notification routing, SPF/DKIM/DMARC, and optional confirmation email in staging.
- [ ] **W3.9 — Measure performance budgets.** Throttled mobile/Lighthouse and network inspection; target p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; initial route JS ≤100 KB compressed (excluding lazy video/WebGL); hero transfer target ~250 KB at 390px subject to visual approval.
- [~] **W3.10 — Complete accessibility and device checks.** Browser emulation checked desktop/mobile navigation, filters, dialog dismissal/focus return/swipe, fit/fill sizing, and reduced-motion reveals. Still test real iPhone/Android, Safari, VoiceOver, keyboard traversal, no-JS/reduced-data, slow networks, and overflow at all specified widths.
- [ ] **W3.11 — Prepare launch handoff.** Document staging, tested deployment/rollback, environment variable names (never values), inquiry test evidence, URL/redirect map, performance results, and remaining risks.

### Phase W4 — Website completion and release gate

- [~] **W4.1 — Demonstrate final creative acceptance.** Owner approved the current design direction and requested subsequent refinements. Final review must use actual curated galleries, owner copy, video playback, typography/crops, and real-phone motion. Rejecting earlier hero/room experiments does not block the accepted card direction.
- [~] **W4.2 — Demonstrate functional acceptance.** Local filter/navigation and viewer behavior have browser evidence. Complete real inquiry delivery, actual video, no-JS fallbacks, and device/back-forward validation before final acceptance.
- [ ] **W4.3 — Demonstrate privacy, launch readiness, and reliability.** Show draft/private-data exclusion, form provider outage behavior, retained test lead, any evidence-based redirects, staging release, and rollback.
- [ ] **W4.4 — Obtain explicit production release approval.** Human approval is required; technical success alone does not authorize a production deployment.
- [ ] **W4.5 — Mark website complete.** Only after route scope, quality gates, required owner approvals, migration and release evidence are accepted. Record completion date and links/evidence here.

**Website completion gate:** W4.1–W4.5 accepted, or owner explicitly records an approved launch scope/deferred items. The CLI phase remains locked until this gate is met.

## 6. CLI plan — deferred until website completion

**Start condition:** Phase W4 website completion gate is met. No CLI implementation, package skeleton, or CLI-specific tests before that point. The shared content schema created in W1 is the planned contract; any mismatch requires coordinated schema evolution, not a duplicated CLI model.

### Phase C1 — CLI foundation and safe project workflow

- [ ] **C1.1 — Confirm CLI scope and command UX.** Finalize macOS-first assumptions, paths, config, prompts, exit codes, and defaults; keep import as draft-only.
- [ ] **C1.2 — Add minimal CLI package.** TypeScript/Node LTS and pnpm workspace wiring, parser, help, and shared-schema dependency; no unnecessary daemon, database, or hosted admin UI.
- [ ] **C1.3 — Add safe input discovery.** Supported-format detection, symlink/path traversal protection, decode/file-size/dimension checks, duplicate SHA-256 detection, actionable unsupported-format warnings.
- [ ] **C1.4 — Add metadata capture.** Read optional notes/sidecars; ask only for missing title/category; permit owner order, alt text, focal point, cover, and explicit overrides.
- [ ] **C1.5 — Add deterministic import staging.** Keep originals untouched, stage generated outputs, atomic manifest writes, resumable journal/cache, clear rollback on failure, and safe reruns.
- [ ] **C1.6 — Add image processing.** Resize without upscaling, preserve color/aspect ratio, strip GPS, hash outputs, write approved public renditions and metadata, report failures per asset.
- [ ] **C1.7 — Add editorial layout suggestions.** Deterministic rules using the shared layout vocabulary; preserve supplied ordering; never claim semantic understanding or override explicit owner choices.
- [ ] **C1.8 — Generate schema-valid draft projects.** Use shared Zod validators and referential integrity; keep consent/private processing data out of public manifests.
- [ ] **C1.9 — Implement `import`, `preview`, `validate`, and `list`.** Draft-only import, local draft preview, readiness validation, stable output and exit codes.
- [ ] **C1.10 — Test import safety and determinism.** Unit/integration coverage for hashing, metadata, EXIF, resizing, duplicate files, dry-run, idempotence, interrupted processing, and invalid assets.

### Phase C2 — Optional video, controlled publishing, and operations

- [ ] **C2.1 — Add video inspection and poster workflow.** FFprobe duration/codec checks, maximum 300 seconds, owner-approved poster selection/override, optional captions, and no video copied into static hosting.
- [ ] **C2.2 — Add Bunny Stream adapter.** Least-privilege local credentials, progress, rate-limit/error handling, safe retries/resume state, playability verification, and no credentials in code/logs/manifests.
- [ ] **C2.3 — Implement `update` and `unpublish`.** Preserve curated metadata/order; preview changes; remove public visibility without deleting private authoring data.
- [ ] **C2.4 — Implement `publish` as reviewable workflow.** Dry-run and confirmation, production-readiness checks, branch/PR or equivalent reviewable Git workflow; never direct-publish by default.
- [ ] **C2.5 — Harden repository privacy.** Ignore incoming originals, raw media, local state/cache, provider credentials, and temporary files; test that only intended optimized output can be staged.
- [ ] **C2.6 — Test end-to-end and failure recovery.** Mock Bunny upload, offline/deferred video, upload interruption, provider failure, update/unpublish, site rendering, draft exclusion, and reviewable publication.
- [ ] **C2.7 — Document and verify CLI operations.** Three-command happy path, config/environment guidance, sample fictional fixtures, JSON/quiet/verbose modes, supported formats, recovery, and performance on moderate inputs.
- [ ] **C2.8 — Complete CLI acceptance.** Import a representative owner-approved selection, preview at mobile/desktop sizes, validate, publish through review and approved deployment, and confirm originals remain private.

## 7. Cross-cutting acceptance criteria

- Public content contains only consent-approved published wedding/portrait/event projects and approved film content; sensitive approval metadata, pending slots, and drafts never enter release output.
- The website and later CLI import the same shared schema package and exhaustively support the canonical seven-block layout union (current schema version: 2).
- No fake images, copy, claims, client information, contact links, permissions, or business facts.
- Film is optional, click-to-load, accessible, caption-aware, and never longer than 300 seconds in the public portfolio.
- Core experience is usable without JavaScript; keyboard access, visible focus, reduced-motion support, and sensible responsive behavior are verified.
- The site is tested against real content and actual hosting/provider behavior before production release; staging/rollback is proven.
- Production deployment has explicit human authorization.
- No CLI-specific implementation begins before the website completion gate.

## 8. Decision and blocker log

| Date | Type | Decision / blocker | Resolution / next action |
|---|---|---|---|
| 2026-10-25 | Design change | Owner rejected the earlier design and requested Margin(s) Studio as the reference. | Cinematic editorial implementation replaces prior visual direction; see latest execution update and docs/design-direction.md. |
| 2026-10-24 | Scope update | Owner added portraits, targets of 10 sessions per photo category (15–20 images each), and 10 individual films. | UI slots exist; only 7 photo galleries meet image-count targets and no video assets are inventoried. Update canonical schema and curate/supply remaining content. |
| 2026-10-24 | Approved UX | Home hosts Work; Weddings default; four category filters; Home / Video / About / Book navigation; gallery home/previous/next links; full-screen viewer and subtle reveals. | Local implementation/browser evidence recorded above. Final release/device/content acceptance remains open. |
| 2026-10-24 | Audit correction | Earlier completion statements overstated overall readiness. | Schema integration, real booking/video, responsive media, staging/privacy controls, CI, and launch validation remain unfinished. Do not mark the website or CLI gate complete. |
| 2026-10-23 | Decision | Website is the first deliverable; CLI implementation starts only after website completion. | Shared schema is implemented as website foundation; CLI-specific work is deferred to Phase C1. |
| 2026-10-23 | Baseline | Repository currently contains only `README.md`. Owner confirmed there is no existing PHP website; media, domain details, and any SEO records remain unknown. | Build from scratch. Request media and public-site facts; assistant will configure deployment workflow after confirming Hostinger details. |
| 2026-10-23 | Gate | Production UI requires approved creative direction based on actual imagery. | Complete W0.5.1–W0.5.4 before production components. |
| 2026-10-23 | Gate | Explicit consent and project selection are required before content can be publish-ready. | Track consent and owner verification in private authoring data; never expose it publicly. |
| 2026-10-23 | Gate | Production release needs explicit human approval. | Preserve production; require W4.4 approval after staging and rollback evidence. |
| 2026-10-23 | Clarification | Owner confirmed that no PHP website exists and requested a website built from scratch. | Removed PHP source/archive audit and backup as prerequisites. Retain a conditional check for any existing domain, URLs, or indexed content that should be preserved. |
| 2026-10-23 | Clarification | Owner asked for assistance configuring Hostinger deployment as well. | Assistant will prepare the workflow and staging validation; owner retains account control and enters credentials in GitHub settings, not chat or source files. |
| 2026-10-23 | Deployment input | Owner provided `https://khalidopia.com/` and confirmed Hostinger Git deployment is connected to the private repository's `main` branch, targeting production `public_html`. | The captured log shows clone, Composer, and publish, but no frontend build; the deployed repository has no website entry point and returns 403. Owner reports auto-deploy is enabled, while the latest run is labeled manual. Confirm actual push-trigger behavior and Hostinger build support; do not deploy production output before approval. |
| 2026-10-23 | Foundation started | Added the npm/Astro workspace and shared schema with validation, privacy projection, and fictional tests. | Tests, typecheck, build, and dependency audit pass; the build emits zero pages. Continue W1.5 and wait for approved design direction and real, permissioned media before UI. |
| 2026-10-23 | Creative discovery | Owner provided local photo assets and confirmed public-use permissions; requested proposed design references. | Audited sample wedding imagery and proposed three non-copying directions based on reviewed portfolio references. Keep `Photos/` ignored; wait for explicit design sign-off and per-project publication selection. |

## 9. Change log

| Date | Update |
|---|---|
| 2026-10-24 | Reconciled task statuses with current source and browser evidence. Added completion summary, accurate 7-gallery content coverage, ordered remaining work, and verification limits; corrected obsolete category/navigation and historical build claims. Documentation-only audit; no new build, deployment, or source changes. |
| 2026-10-24 | Expanded the mobile lightbox to use the full viewport with overlaid controls and a Fill screen / Fit photo toggle. Added near-viewport mobile photo cards and one-time 450ms fade/rise scroll reveals, disabled for reduced motion. Verified image navigation, dismissal, scroll unlock, and reveal behavior in browser emulation; real-device feel testing remains outstanding. |
| 2026-10-24 | Moved Work browsing into the home page with Weddings selected by default and Portraits, Events, and Video filters; removed All. Main navigation is Home / Video / About / Book on desktop and mobile. Added top and bottom home links to session and legacy study galleries; previous/next session links remain. Verified all four filters and home/video navigation in the browser. |
| 2026-10-23 | Implemented the local Astro site shell and route set: home, work index, project studies, experience, about, inquire, privacy, and 404. Added shared layout/accessibility tokens, local content-study data, face-safe focal points, canonical metadata, robots, and sitemap. Kept raw media ignored and did not deploy. Final project records, optimized renditions, owner copy, inquiry provider, and release verification remain open. |
| 2026-10-24 | Reworked project detail pages from a plain image stack into Apple-inspired hero and paired image cards. Added reproducible local WebP preparation, removed raw JPEGs from generated output, and verified build/test/typecheck plus private-data leakage checks. |
| 2026-10-24 | Added Weddings, Portraits, Events, and Films collection pages with ten slots each. Populated available local folders with optimized WebP studies and marked unselected projects and all films as pending rather than inventing content. |
| 2026-10-24 | Added a dedicated route for every catalog slot. Ready source folders now open to 15–20 image session galleries; folders without enough curated material and all films open to explicit pending-selection galleries. Static build now produces 53 routes. |
| 2026-10-24 | Added Previous/Next session navigation inside every session gallery, scoped to the current category, so visitors can continue through wedding, portrait, event, or film slots without returning to the category index. |
| 2026-10-23 | Initial plan created from the website and CLI briefs. Set website-first sequence and deferred all CLI-specific implementation until website completion. Recorded repository baseline and missing discovery inputs. |
| 2026-10-23 | Updated discovery baseline after owner clarification: greenfield website; PHP migration and backup are not in scope. |
| 2026-10-23 | Added Git ignore protection for local image inputs; deployment responsibility updated to assistant-configured workflow with owner-managed credentials and approval. |
| 2026-10-23 | Recorded Hostinger screenshot capabilities without account identifiers. Deployment will use a verified encrypted method; no credentials are stored in the repository or chat. |
| 2026-10-23 | Started W1 foundation: added the static Astro/npm workspace, schema v2, consent/publication validation, allowlisted public projection, and fictional tests. Kept production UI and deployment gated. |
| 2026-10-23 | Owner confirmed Hostinger Git deploy works for the private `main` branch into production `public_html`; deployment logs show no site build, and the current 403 is consistent with the repository having no entry page. Started the Astro/schema foundation without production UI or deployment. |
