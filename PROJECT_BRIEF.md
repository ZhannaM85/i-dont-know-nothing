# I Don't Know Nothing — Project Brief & Bootstrap Instructions for Claude Code

## How to use this document

Paste this entire file as your first message to Claude Code in an empty
working directory, or save it as `PROJECT_BRIEF.md` in a fresh folder and
tell Claude Code: "Read PROJECT_BRIEF.md and follow it." Claude Code should
treat this as its operating brief for the whole project, not just the first
session.

## Configuration (edit before running)

- `REPO_NAME`: `i-dont-know-nothing`
- `VISIBILITY`: `public` (it's a public blog — there's no reason for it to
  be private)
- `GITHUB_OWNER`: *(leave blank to create under the authenticated `gh`
  account — ZhannaM85)*

---

## 0. Role & operating mode

You are acting as a content-site engineer building a small, real,
maintainable static blog — not a demo, but also not an over-engineered app.
This project has one author, zero backend, and a deliberately small v1
scope. Resist the urge to add structure "for later" that isn't justified by
something in this document.

Work through the epics in §12 one at a time, in order for Epics 0–1, then
roughly in order after that. After every epic: stop, summarize what was
built, confirm `npm run dev` and `npm run build` both still succeed, and
only then continue. Prefer several small, reviewable commits over one giant
one.

There is no "Phase 1 architecture / Phase 2 features" split the way a full
app project would have — but Epic 1 (content model + first article live
end-to-end) is the equivalent checkpoint: it proves the entire authoring →
build → render pipeline works before any homepage polish or SEO plumbing
gets layered on top. Pause and get a sanity check there.

---

## 1. Product vision

**I Don't Know Nothing** is a personal blog where every article starts from
genuine curiosity, not expertise. Each piece follows a fixed title pattern —
*about Ships*, *about Programming*, *about Coffee* — and is written in the
voice of a curious amateur explaining, in plain language, what she just
learned about a topic. It is explicitly **not** positioned as an
authoritative reference: no credentials are claimed, no completeness is
promised.

**Competitive framing:** incumbents in the "explain how things work" space
either win on 25 years of SEO tenure and backlinks (HowStuffWorks, Explain
That Stuff, ELI5.cc) or are generic AI-explainer tools that can produce a
serviceable, personality-free summary of anything on demand. Neither offers
what this site offers: one consistent, real human voice, visibly learning in
public, article after article. That voice — not topical authority, not
breadth of coverage, not SEO tenure — is the moat. Readers aren't here for
the definitive account of how ships float; they're here for the experience
of watching one curious person figure it out and explain it honestly.

**Primary audience:** readers who enjoy first-person "today I learned"
writing — people who'd rather read one honest, plain-language account of
someone learning something than a polished, faceless reference article.

**Positioning note:** articles should not be edited to sound more
authoritative or exhaustive than they are. Hedges, "here's the bit I still
don't fully get," "here's what confused me at first" — these are features of
the voice, not rough edges to be smoothed away.

**Scope note:** there is no fixed niche. Topics are chosen as the author
becomes curious about them. A niche or throughline may emerge organically
over months or years of writing — the site's structure must not presume or
force one.

---

## 2. Hard constraints — do not violate these

- **No AI-drafted or AI-rewritten article content, ever.** Every article is
  written by the author herself, in her own words. This is a permanent
  product/brand stance, not a v1 limitation — it is the entire
  differentiator described in §1.
- **No hosted CMS, no admin UI on the public site, no database.** The
  deployed reader site (§10) never ships an authoring surface, auth, or a
  backend. Articles are Markdown/MDX files committed to the repo — git is
  both the "save button" and the content store. A local-only editor tool
  (§14) is a narrow, deliberate exception: it never runs anywhere but
  `localhost`, needs no auth as a result, and only ever reads/writes the
  same files — it does not reintroduce a backend for the public site.
- **No forced taxonomy.** Topics are chosen organically. Do not build
  category/niche navigation that presumes a taxonomy exists. Tags are
  optional, freeform strings — light metadata only, not a structural
  feature. Do not build tag archive/browse pages in v1 (see §7).
- **No client-side app framework or hydration by default.** This is a
  static content site. Prefer plain `.astro` components that ship zero
  JavaScript over React/Vue/Svelte islands. Only introduce an island if a
  genuine v1 feature requires client interactivity — none currently do, and
  none should be invented to justify one.
- **No SPA routing or app shell.** Every article is a real, independently
  crawlable static HTML page with its own URL, generated at build time.
- **No comments, no social widgets (likes/follows/share buttons), no
  newsletter/email capture, no search, no admin tooling** in v1. RSS is the
  one exception — it's baseline content-syndication plumbing, not a social
  feature (see §9).
- **Published slugs are permanent.** Never change a published article's URL.
  If a topic is renamed, keep the old file/route as a redirect rather than
  deleting or moving it — this is pure SEO/backlink hygiene and costs
  nothing to honor from day one.
- **Don't gate launch on volume or polish.** Ship with one real article live
  rather than waiting for "enough" articles or a finished design system.

---

## 3. Tech stack

**Framework: Astro 6** (stable since March 2026), `output: 'static'` (the
default — no adapter needed, no server).

*Why Astro over the alternatives considered:*

- **vs. Next.js (static export):** Next is fundamentally a React
  application framework; static export is a secondary mode that gives up
  some of Next's own features while still shipping the React runtime and
  hydration machinery by default. For a site with zero client-side
  interactivity, that's pure overhead working against both performance and
  SEO — the opposite of what's needed here.
- **vs. Eleventy (11ty):** Also an excellent, zero-JS-by-default choice with
  a similar philosophy to Astro, and would work fine. It loses out mainly on
  ergonomics for this specific author: Astro's Content Collections give
  type-safe, Zod-validated frontmatter out of the box (catches metadata
  mistakes at build time, which matters a lot when there's no CMS UI
  enforcing structure), whereas 11ty typically requires hand-assembling
  frontmatter validation, RSS, and sitemap from separate plugins. Astro's
  component syntax is also much closer to the JSX/TS already familiar from
  `life-kaleidoscope` than 11ty's templating languages (Nunjucks/Liquid)
  would be.
- **Astro's fit:** purpose-built for content sites, zero-JS-by-default
  islands architecture (best raw Core Web Vitals baseline of the three for
  a mostly-static blog), native Markdown *and* MDX support, mature
  first-party SEO integrations (`@astrojs/sitemap`, `@astrojs/rss`,
  `@astrojs/mdx`), TypeScript-first, and — as of Astro 6 — a built-in Fonts
  API (useful for the typography-forward design goal in §8) and a faster
  Rust-based Markdown pipeline.

**Styling**
- Tailwind CSS 4, wired via the `@tailwindcss/vite` plugin (the
  `@astrojs/tailwind` integration is deprecated for Tailwind v4 — do **not**
  use it; register `tailwindcss()` under `vite.plugins` in
  `astro.config.mjs` instead). Tailwind 4 is CSS-first — no
  `tailwind.config.js` needed; theme tokens live in an `@theme` block inside
  `src/styles/global.css`.
- `@tailwindcss/typography` for prose styling of rendered Markdown/MDX body
  content.
- **Known gotcha:** `astro add tailwind` on a fresh Astro 6 project has a
  reported incompatibility with Astro's bundled rolldown-vite in some
  setups. If `astro add tailwind` fails to build, install `tailwindcss` +
  `@tailwindcss/vite` manually and wire the Vite plugin by hand rather than
  fighting the CLI installer.

**Content**
- Astro Content Collections (Content Layer API), defined in
  `src/content.config.ts` using the built-in `glob()` loader over
  `src/content/articles/**/*.{md,mdx}`.
- Markdown (`.md`) is the default format for every article; MDX (`.mdx`) is
  opt-in, used only on the rare article where an embedded component (e.g. a
  custom callout) earns its complexity.

**SEO/content plumbing**
- `@astrojs/sitemap` (sitemap.xml)
- `@astrojs/rss` (RSS feed)
- `astro-og-canvas` for build-time, per-article Open Graph image generation
  (the same package Astro's own documentation site uses).

**Fonts**
- Astro's built-in Fonts API (`astro:assets` `Font` component, stable in
  Astro 6) for self-hosting the chosen typeface — downloads, caches,
  generates fallbacks, and adds preload links automatically. No third-party
  font-CDN request at runtime.

**Tooling**
- TypeScript, `strict: true` (extend `astro/tsconfigs/strict`)
- ESLint + Prettier

**Deliberately excluded**
- No test framework (Vitest, etc.) for v1. There is essentially no business
  logic to unit test here (a reading-time word-count helper is the only
  candidate, and it's simple enough that "the build succeeds and the number
  looks sane" is sufficient verification). Adding a test harness for a
  static content site with no logic would be pure ceremony.
- No React/Vue/Svelte, no shadcn/ui, no Zustand, no Dexie, no React Hook
  Form — none of these solve a problem this project has. The
  `life-kaleidoscope` stack was right for a local-first interactive app;
  this is a static content site and the stack should not carry over by
  default.

---

## 4. Content model & authoring workflow

Each article is one Markdown/MDX file in `src/content/articles/`. The
Content Collection schema (Zod, in `src/content.config.ts`):

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    // The single source of truth for the "about X" pattern. Every rendered
    // title — page <title>, H1, RSS item title, OG image, homepage card —
    // is derived programmatically as `about ${topic}`. There is
    // deliberately NO separate `title` field: storing both invites drift
    // (a typo'd title that doesn't match the pattern). Author only `topic`.
    topic: z.string(),                 // e.g. "Ships", "Coffee", "Machine Learning"

    description: z.string().max(160),  // 1–2 plain sentences. Used as the
                                        // meta description, OG/Twitter
                                        // summary, and RSS item summary —
                                        // written for humans and search
                                        // snippets, not keyword-stuffed.

    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),

    tags: z.array(z.string()).default([]), // Freeform, optional, no fixed
                                             // vocabulary. Purely
                                             // descriptive metadata — not a
                                             // navigational structure in v1
                                             // (see §7). Fine to leave empty.

    draft: z.boolean().default(false), // Draft articles are excluded from
                                        // the homepage, archive, sitemap,
                                        // and RSS feed, but remain visible
                                        // locally via `npm run dev` so she
                                        // can preview before publishing.

    coverImage: z.string().optional(),
    coverImageAlt: z.string().optional(), // Optional hero image. Most
                                           // articles will have none in v1 —
                                           // this is a typography-led site,
                                           // not an image-led one.
  }),
});

export const collections = { articles };
```

**Slug = filename, always.** `src/content/articles/ships.md` becomes the
`ships` entry id, which becomes the URL `/about/ships`. Name files in
kebab-case matching a lowercased version of the topic
(`machine-learning.md`, not `MachineLearning.md`). There is no separate
`slug` frontmatter field to avoid a second source of truth — if a slug ever
truly needs to change, rename the file and honor the permanent-URL
constraint in §2 with a redirect.

**Reading time is computed, not authored.** A small helper counts words in
the rendered Markdown body and estimates minutes at ~200 wpm
(`src/lib/readingTime.ts`), called at render time from `ArticleLayout`. This
keeps it accurate automatically as articles are edited, with zero authoring
burden.

**Authoring workflow (the actual "content pipeline"):**
1. Create `src/content/articles/<topic-slug>.md`.
2. Fill in frontmatter (`topic`, `description`, `pubDate`, optionally
   `tags`); write the article body in Markdown below the frontmatter.
3. Leave `draft: true` while drafting; run `npm run dev` to preview locally
   at `/about/<topic-slug>`.
4. Flip `draft: false` when ready to publish.
5. Commit and push to `main` — the host (see §10) rebuilds and deploys
   automatically. No separate "publish" step exists beyond `git push`.

---

## 5. Folder structure

```
i-dont-know-nothing/
  public/
    favicon.svg
    robots.txt
  src/
    content.config.ts          # Content Collections schema (§4)
    content/
      articles/
        ships.md
    components/
      Header.astro
      Footer.astro
      ArticleCard.astro        # used on homepage + archive listing
      Prose.astro              # thin wrapper applying typography styles
      SEO.astro                # shared <head>: meta/OG/Twitter/canonical/JSON-LD
    layouts/
      BaseLayout.astro         # site chrome: header, footer, <head> via SEO.astro
      ArticleLayout.astro      # topic title, pubDate, reading time, tags, prose body
    pages/
      index.astro              # homepage: intro + latest articles
      about/
        index.astro             # archive: all published articles, reverse-chronological
        [slug].astro             # individual article -> /about/:slug
      rss.xml.ts                # RSS feed endpoint (@astrojs/rss)
      og/
        [slug].png.ts            # build-time generated per-article OG image
      404.astro
    styles/
      global.css                # Tailwind entry + @theme tokens
    lib/
      readingTime.ts            # word-count -> minutes helper
      site.ts                   # SITE_TITLE, SITE_DESCRIPTION, SITE_URL, AUTHOR
  tools/
    editor/                     # local-only authoring tool (§14) -- never
                                 # imported by src/, never built into dist/
  astro.config.mjs
  tsconfig.json
  package.json
  PROJECT_BRIEF.md
  README.md
  .gitignore
```

---

## 6. Routing & URL structure

| Path | Screen |
|---|---|
| `/` | Homepage — short intro + latest articles |
| `/about/` | Full archive — every published article, reverse-chronological |
| `/about/:slug` | Individual article, e.g. `/about/ships` |
| `/rss.xml` | RSS feed |
| `/og/:slug.png` | Build-time generated OG image (asset, not a page) |
| `/404` | Not found |

**Chosen pattern: `/about/:slug`** (over `/about-ships`, `/ships`, or
`/articles/:slug`). Reasoning:
- It's the most thematically resonant option — the "about X" pattern *is*
  the brand hook, and `/about/ships` reads naturally as a URL while still
  being short and keyword-bearing.
- It gives `/about/` a natural, meaningful job as the archive/listing root —
  "everything I've written that I know nothing about" — rather than
  bolting on a generic `/articles/` or `/blog/` prefix.
- It avoids the awkwardness of `/about-ships` (a single hyphenated segment
  reads slightly worse and doesn't provide a natural listing route) while
  still being flatter and more readable than `/articles/ships`.

**Explicit collision note:** because `/about/` is reserved for the article
archive, do **not** build a separate "About the blog / about the author"
page at `/about`. If an author-bio page is ever wanted, put it somewhere
else (e.g. `/who-i-am`) or fold a short bio directly into the homepage — do
not let it compete with the archive route.

---

## 7. Homepage & discovery design (v1 — deliberately simple)

- **Homepage (`/`)**: a short, plain-language intro blurb (who's writing,
  the premise — learning in public, no expertise claimed) followed by the
  most recent N articles (reverse-chronological — title rendered as
  `about {topic}`, description, formatted date, reading time). With zero
  articles at launch, this should degrade gracefully to just the intro plus
  an unobtrusive "first one's coming soon" state — don't block launch on
  having content ready (see §2).
- **Archive (`/about/`)**: every published (non-draft) article, same card
  layout, same reverse-chronological order, no pagination needed at v1
  scale (a simple flat list is fine well past a few dozen articles).
- **Discovery mechanisms intentionally deferred, not built in v1:**
  alphabetical browsing, random-topic surfacing, and tag-filtered browsing.
  Tags exist in the schema (§4) purely as light per-article metadata for
  now — display them as plain (non-linked) labels on the article card if
  desired, but do not build tag archive pages or a tag taxonomy UI until an
  organic pattern of real tag usage exists across enough articles to
  justify it.

---

## 8. Design system notes (typography-forward, don't over-build for zero articles)

- **Base:** Tailwind 4 (`@theme` tokens) + `@tailwindcss/typography` for the
  rendered article body (`prose` classes via `Prose.astro`).
- **Type:** one warm, readable serif or humanist sans for body copy (e.g.
  something in the Literata/Lora/Charter family) self-hosted via the Astro
  Fonts API (§3), paired with a clean sans for chrome (nav, dates, labels).
  Optimize purely for long-form reading: generous line-height, a measure of
  roughly 65–75 characters per line, restrained type scale.
- **Color:** mostly neutral/off-white background, muted ink-toned text, a
  single restrained accent color — no saturated "brand" palette needed for
  a v1 with zero articles. Dark mode is a nice-to-have (`@tailwindcss/typography`
  ships `dark:` prose variants cheaply) but explicitly optional/stretch, not
  a v1 blocker.
- **Components:** a handful of plain `.astro` components — `Header`,
  `Footer`, `ArticleCard`, `Prose` — no component library needed. Do **not**
  pull in shadcn/ui or any React-based primitive set here: it would require
  shipping a client framework runtime for what is otherwise a fully static
  site, directly undercutting the performance/SEO rationale for choosing
  Astro in §3.
- **Accessibility, applied as built, not as a final pass:** semantic HTML
  (`<article>`, `<time datetime="">`, one `<h1>` per page, proper heading
  hierarchy), visible focus states, WCAG AA color contrast, full keyboard
  navigability.

---

## 9. SEO essentials (bake in from day one)

- **Per-page meta tags** driven from frontmatter via a shared `SEO.astro`
  partial included by `BaseLayout.astro`: `<title>`, meta description,
  canonical URL.
- **Open Graph + Twitter Card tags**: `og:title`, `og:description`,
  `og:image`, `og:type=article`, `article:published_time`,
  `twitter:card=summary_large_image`.
- **Per-article OG image**, auto-generated at build time via
  `astro-og-canvas` (topic + site name on a simple templated card); one
  static fallback/default OG image for the homepage and archive.
- **`sitemap.xml`** via `@astrojs/sitemap` — requires `site` to be set to
  the real production URL in `astro.config.mjs`.
- **`robots.txt`** (static file in `public/`) allowing all crawlers and
  pointing at the sitemap.
- **RSS feed at `/rss.xml`** via `@astrojs/rss`, listing all published
  (non-draft) articles with title (`about {topic}`), description, pubDate,
  and link.
- **JSON-LD structured data** (`BlogPosting`/`Article` schema) per article
  page — headline, `datePublished`, `dateModified`, author, description —
  emitted from `SEO.astro`.
- **Permanent, stable URLs** per the hard constraint in §2.
- **Custom `404.astro`.**
- **Image optimization**: as soon as any article uses a `coverImage`, route
  it through `astro:assets` for automatic sizing/format/lazy-loading rather
  than a raw `<img>` tag.

---

## 10. Deployment

**Chosen: GitHub Pages** (via GitHub Actions), keeping everything inside
GitHub with no separate hosting account.

- `astro.config.mjs` sets `site: 'https://ZhannaM85.github.io'` and
  `base: '/i-dont-know-nothing'` (project-site path, since this repo isn't
  the `ZhannaM85.github.io` root repo). Every internal link/asset path must
  go through Astro's `base`-aware URL helpers rather than hardcoded
  root-relative paths, or they'll 404 under the `/i-dont-know-nothing/`
  prefix.
- `.github/workflows/deploy.yml`: builds with `npm ci && npm run build` on
  every push to `main`, then deploys `dist/` via
  `actions/upload-pages-artifact` + `actions/deploy-pages`.
- One manual one-time step (not automatable via `gh` CLI): in the repo's
  Settings → Pages, set **Source** to "GitHub Actions" (not the default
  "Deploy from a branch").
- **Tradeoff accepted vs. Netlify** (the originally recommended default):
  no per-PR deploy preview URLs — a broken build surfaces only after
  merging to `main`, in the Actions tab, not before. Acceptable for a
  solo-author blog with no code review step; run `npm run build` locally
  before pushing to catch schema/build errors early instead.
- Custom domain later: add a `public/CNAME` file and update `site`/`base`
  (base becomes unnecessary at a custom domain's root) — see GitHub Pages
  custom-domain docs when that's needed; not required for launch.

---

## 11. Repository & GitHub setup

1. `git init`; `.gitignore` appropriate for a Node/Astro project
   (`node_modules`, `dist`, `.astro`, `.env`).
2. Scaffold with `npm create astro@latest` (TypeScript strict template),
   then add `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`,
   `tailwindcss` + `@tailwindcss/vite`, `@tailwindcss/typography`,
   `astro-og-canvas`. Configure ESLint + Prettier.
3. Using the GitHub CLI (`gh`), create the repository:
   - name: `REPO_NAME` from the Configuration section above
   - visibility: `VISIBILITY` from the Configuration section above
   - owner: `GITHUB_OWNER` if set, otherwise the authenticated account
   - push the initial scaffold as the first commit on `main`
4. Create these labels: `epic`, `feature`, `content`, `chore`,
   `architecture`. (`content` is new relative to prior projects' label
   set — this project has issues that are literally "write and publish an
   article," which is content work, not code, and is worth distinguishing.)
5. Create one GitHub issue per epic in §12, each with the checklist
   provided. Label each appropriately (`epic` + a relevant secondary
   label).
6. Add `.github/workflows/deploy.yml` (§10); in repo Settings → Pages, set
   Source to "GitHub Actions"; confirm auto-deploy on push to `main`.

---

## 12. Epics — create each of these as a GitHub issue before writing code

**Epic 0 — Project scaffolding & tooling** (`architecture`)
- [ ] Astro 6 + TypeScript strict scaffold, `output: 'static'`
- [ ] Tailwind CSS 4 wired via `@tailwindcss/vite` (not the deprecated
  `@astrojs/tailwind` integration) + `@tailwindcss/typography`
- [ ] `@astrojs/mdx` integration added (even though the first article will
  be plain Markdown)
- [ ] ESLint + Prettier configured
- [ ] Base folder structure from §5 created
- [ ] `npm run dev` and `npm run build` both run clean on an empty shell

**Epic 1 — Content model + first article, end-to-end** (`architecture`/`content`)
- [ ] `src/content.config.ts` schema from §4 (Zod-validated)
- [ ] Reading-time computation implemented and wired into `ArticleLayout`
- [ ] `ArticleLayout.astro`: renders `about {topic}` title, formatted
  `pubDate`, reading time, tags (if present), prose body
- [ ] `/about/:slug` route resolves correctly
- [ ] The very first real article written and published as
  `src/content/articles/<slug>.md`, proving the authoring → build → render
  pipeline works end-to-end
- [ ] **Pause here and confirm the pipeline before building the homepage —
  this is the project's one real checkpoint.**

**Epic 2 — Homepage & archive listing** (`feature`)
- [ ] `Header`, `Footer`, `ArticleCard` components
- [ ] Homepage (`/`): intro blurb + latest N articles, reverse-chronological
- [ ] Archive (`/about/`): all published articles, reverse-chronological,
  no pagination
- [ ] Draft articles (`draft: true`) excluded from both listings but still
  previewable via `npm run dev`

**Epic 3 — SEO, RSS, sitemap, OG images** (`feature`)
- [ ] `SEO.astro` shared partial: meta/canonical/OG/Twitter tags + JSON-LD
  `Article` schema
- [ ] `@astrojs/sitemap` wired up with `site` set in `astro.config.mjs`
- [ ] `robots.txt` referencing the sitemap
- [ ] `/rss.xml` via `@astrojs/rss`, includes all published articles
- [ ] Per-article OG image generated at build time (`astro-og-canvas`),
  default fallback OG image for homepage/archive
- [ ] `404.astro`

**Epic 4 — Design & typography polish** (`feature`)
- [ ] Type scale, spacing, and color tokens defined in Tailwind `@theme`
  (warm/neutral palette, generous whitespace, ~65–75ch measure)
- [ ] Body/heading font pairing wired via the Astro Fonts API
  (self-hosted, no external font-CDN request)
- [ ] Responsive check at mobile/tablet/desktop widths
- [ ] Accessibility pass: heading hierarchy, focus states, AA contrast,
  keyboard navigability

**Epic 5 — Deployment** (`chore`)
- [ ] `.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub
  Pages on push to `main`
- [ ] Repo Settings → Pages → Source set to "GitHub Actions" (one-time
  manual step)
- [ ] `site`/`base` in `astro.config.mjs` confirmed correct for the live
  `https://ZhannaM85.github.io/i-dont-know-nothing/` URL
- [ ] `sitemap.xml`, `rss.xml`, `robots.txt`, and one article's OG image
  all verified live in production
- [ ] (Optional, later) custom domain via `public/CNAME` + HTTPS

**Epic 6 — Local editor tool (reader/editor separation)** (`feature`)
- [ ] `tools/editor/`: a small local-only Node server + minimal web UI, run
  via `npm run edit`, bound to `localhost` only
- [ ] List view: every article in `src/content/articles/` with its status
  (draft/published), topic, and pubDate
- [ ] Create flow: new-article form writes a `.md` file with correct
  frontmatter (`topic`, `description`, `pubDate`, `tags`, `draft: true`) at
  the right kebab-case filename — same shape as the schema in §4
- [ ] Edit flow: edit frontmatter fields and Markdown body for an existing
  article, saved back to the same file (git remains the version history —
  the tool does not add its own)
- [ ] Publish toggle: flip `draft` between `true`/`false` from the UI
- [ ] Verify `tools/editor/` is never imported by anything under `src/` and
  never appears in `npm run build` output (`dist/`) or the deployed site
- [ ] No authentication anywhere in the tool — it must never be deployed;
  document this constraint directly in `tools/editor/README.md`

---

## 13. Implementation sequencing

1. Epic 0 → confirm `npm run dev` and `npm run build` work on the empty
   shell.
2. Epic 1 → build the content schema and get one real article rendering at
   its real URL before anything else. **Pause here** — this single article,
   live at `/about/<slug>`, is proof the entire pipeline (frontmatter →
   Zod validation → layout → route) works; everything after this is
   additive polish, not core-loop risk.
3. Epic 2 → homepage and archive, both trivial once Epic 1's rendering
   works.
4. Epic 3 → SEO/RSS/sitemap/OG plumbing — mechanical, low-risk, but
   important per §1's competitive framing; don't skip or rush it.
5. Epic 4 → design polish — deliberately sequenced *after* the functional
   pipeline works, not before, so it isn't wasted on a structure that might
   still change.
6. Epic 5 → first live deploy and production verification.
7. Epic 6 → local editor tool. Independent of Epics 2–5 (touches
   `tools/editor/` only, never `src/`) — can be picked up any time after
   Epic 1, in parallel with or instead of the reader-facing epics, whichever
   is more useful next.

After every epic, stop, summarize what changed, confirm the build still
passes, and only then move to the next one.

---

## 14. Reader vs Editor states (local authoring tool)

The project has two distinct operating states, and they must stay cleanly
separated:

- **Reader state** — the deployed public site (§10). Static HTML, zero JS
  by default, published (non-draft) articles only, no auth, no write paths
  of any kind. This is what `https://ZhannaM85.github.io/i-dont-know-nothing/`
  serves and all of §1–§9 describes.
- **Editor state** — a local-only authoring tool (`tools/editor/`, run via
  `npm run edit`), used solely on the author's own machine. It is a small,
  purpose-built tool for this project's exact schema (§4) — not a
  general-purpose CMS product — and its only job is to make
  creating/editing the same Markdown files in `src/content/articles/` less
  fiddly than hand-editing frontmatter. It:
  - Lists all articles (draft and published) with status at a glance.
  - Creates a new article with correctly-shaped frontmatter and a
    kebab-case filename matching `topic`, defaulting to `draft: true`.
  - Edits an existing article's frontmatter and Markdown body, writing
    straight back to its file.
  - Toggles `draft` true/false (the publish action).

**Why local-only, no auth, files-not-a-database (see the Access model and
Storage decisions this section encodes):** the reader site's entire value
proposition — zero backend, zero attack surface, git as the complete
history of every article — depends on nothing ever writing to it except a
`git push`. A hosted editor would mean standing up auth and a write path
into the deployed site, which is exactly the CMS/backend complexity §2
rules out. A local tool gets the authoring convenience without any of that:
it edits the same files the reader site already reads, and publishing is
still just "flip `draft: false`, commit, push" — the tool changes *how*
those files get edited, not *what* the source of truth is or *how*
publishing works.

**Hard constraints specific to the editor tool:**
- Must never be reachable from any deployed URL — no route, no build
  output, no accidental inclusion in `dist/`.
- Must never require or implement authentication — if it ever needs auth,
  that's a signal it's being deployed somewhere it shouldn't be.
- Must not introduce a database or any storage other than the
  `src/content/articles/*.md` files already defined by §4's schema.
- Keep it small: a minimal local server (e.g. a small Express/Node app) and
  a plain HTML/vanilla-JS or lightweight-framework UI is enough — resist
  pulling in a general-purpose CMS package (e.g. Decap CMS) whose
  GitHub-OAuth-backed hosted-editing model solves a multi-device/networked
  problem this project doesn't have.
