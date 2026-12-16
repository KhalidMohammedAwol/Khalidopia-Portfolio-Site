# Khalidopia content inventory

Status: local discovery record. This is not a publication manifest.

## Media observed

| Area | JPG count | Public-site role |
|---|---:|---|
| `Photos/weddings/` | 79 | Candidate wedding stories |
| `Photos/events/` | 69 | Candidate event stories |
| `Photos/portraits/` | 72 | Private/local source material; not a public category in the current brief |
| **Total** | **220** | Raw originals remain Git-ignored |

The local source folder is approximately 634 MB. No raw source should be copied into a release. The public site needs generated, sRGB, GPS-stripped AVIF/WebP renditions with dimensions, byte sizes, immutable names, alt text, and per-image focal points.

## Current local studies

The local preview uses these files only to exercise layout and crop behavior:

- Wedding study: `Photos/weddings/BKemal/A7403405.jpg`, `A7403422.jpg`, `A7403519.jpg`
- Event study: `Photos/events/Ayman/DSC06820.jpg`, `DSC06846.jpg`, `DSC06850.jpg`

These are not final project selections. Before publication, record for every project:

- approved slug, title, category, date, and owner-supplied copy;
- ordered image selection, alt text, focal point, cover, and generated renditions;
- consent status and scopes for website, photos, and optional film;
- optional film duration, poster, captions, and provider identifier;
- whether the project is draft or publishable.

## Open owner inputs

- Studio name/contact email and the inquiry destination/provider.
- About and Experience copy, inquiry tone, and optional date/location fields.
- Final project list and per-project consent scope.
- Film assets, captions, posters, and playback/privacy requirements.
- Analytics/privacy decision and retention/notification behavior.
- Existing indexed URLs or Search Console data, if any.

Until these inputs are recorded, the Astro site remains a local content study and must not be deployed.

The local collection UI reserves ten slots each for weddings, portraits, events, and films. Available source folders populate the preview; unselected project slots and all film slots are visibly marked as pending.
