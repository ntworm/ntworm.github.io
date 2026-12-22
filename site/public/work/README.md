# Portfolio project media

Public case-study media lives in one folder per project slug under `site/public/work/`.

## Current implementation

- Discovery: `site/src/utils/project-images.ts` reads supported media from `public/work/<slug>/` and sorts it naturally. Numeric prefixes come before alphabetic filenames, so `1.jpg`, `2.jpg`, and `10.jpg` stay in numeric order.
- Cover: the first image in that order becomes the cover. A project with no image has no discovered cover; videos are not used as a fallback cover.
- Trailer: the first video whose filename contains `trailer` (case-insensitive) becomes the dedicated trailer and is removed from the gallery.
- Gallery: every remaining supported media file, excluding the cover and dedicated trailer, stays in natural-sort order.
- Ignored files: `.gitkeep`, unsupported extensions, and non-media files such as `links.txt` are ignored.
- Rendering: `site/src/pages/work/[slug].astro` renders the dedicated trailer above the main project media. It renders the cover unless a YouTube embed or `seasons` presentation replaces it.
- Layout: the text sits on the left; the facts and one primary visual (trailer, YouTube video, seasons or cover) sit on the right. When a trailer exists, the cover image joins the gallery. Every other gallery item renders after the project prose, in justified rows under the text and facts, and gallery images and inline text figures open in a lightbox. Gallery videos expose controls, while the dedicated trailer currently autoplays muted and loops.
- Special cases: season images replace the ordinary cover and are removed from the gallery. Kakofoni Orquestra hides its discovered gallery, and an `interactiveEmbed` uses the split cover-and-metadata layout.

## Supported formats

- Images: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`
- Videos: `.mp4`, `.webm`, `.mov`

Each folder can hold `thumb/cover.webp` (or `cover.avif` when the cover is animated): the light copy the cards use. `node scripts/make-thumbs.mjs` writes the still ones; run it after changing a cover. Animated images are AVIF, at most about 4 MB each.

Use numbered image filenames when presentation order matters. Image and video dimensions are recorded by `site/scripts/asset-dimensions.mjs` in `site/src/data/asset-dimensions.json`.

## Asset state (2026-10-14)

All 30 project cases currently have an image cover. The table reflects the exact output of the discovery rules above; `—` means no dedicated trailer or gallery item.

| Project | Cover | Trailer | Gallery |
|---|---|---|---|
| a-quermesse | 1.jpg | — | — |
| ableton-mcp-server | 1.jpg | — | — |
| ai-am | 1.jpg | — | — |
| arvore-seca | 1.jpg | — | 2.jpg, 3.jpg |
| bed-time | 1.jpg | — | — |
| bem-ali-sessions | 1.png | — | — |
| caio | 1.jpg | — | — |
| eletronik-fields | 1.webp | — | 2.webp, 3.avif, 4.webp, 6.avif |
| el-tono-del-mar | 2.jpg | trailer1.mp4 | 3.jpg, trailer2.mp4, trailermain.mp4 |
| em-agosto-chove | 1.png | — | 2.webp |
| ep-rinoceronte | 1.jpg | — | 2.jpg |
| errant-space-podcast-117 | 1.jpg | — | — |
| futuro-realizado | 1.jpg | — | — |
| fxhash | 1.avif | — | 2.avif, 3.avif, 4.avif |
| invasao-do-pequi | 1.jpg | — | — |
| kakofoni-orquestra | 1.jpg | — | 2.webp (discovered, hidden on the case page) |
| lucy | 1.avif | — | 2.avif, 3.avif, 4.avif |
| o-clube | 1.jpg | — | 2.jpg |
| o-compositor | 1.jpg | trailer.mp4 | 2.jpg–7.jpg |
| noise-machine | 1.jpg | — | 2.jpg, 3.jpg |
| rc-setlist | 1.jpg | — | 2.jpg–5.jpg |
| rc-surface | 1.jpg | — | — |
| soundwalking-lisboa | 1.jpg | — | — |
| conservatorio-orchestra-binaural | 1.jpg | — | 2.jpg |
| this-feminine-side | 1.jpg | — | — |
| ticha-penicheiro | 1.jpg | — | — |
| trisal | 1.jpg | — | — |
| unconscious-vision | 1.jpg | — | — |
| unveiling-new-futures | 1.jpg | — | — |
| lusofona-av-performance | 1.jpg | — | 2.jpg–5.jpg |

`site/public/work/code/` contains supporting Gaussian posters and splat captures for the Code chapter; it is not a project case folder.
