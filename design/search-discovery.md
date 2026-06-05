# Search Discovery — SEO and AEO Reference

> The canonical reference for all search-engine and AI-engine optimisation
> decisions. Read before writing or changing any publish-facing page, metadata,
> structured data, sitemap, or robots.txt. Brand voice and message hierarchy
> take precedence over any SEO tactic.

---

## Scope

Applies to all indexed or indexable surfaces:

- Marketing and landing pages
- Product pages with public URLs
- Blog and editorial content
- App store listings
- Any route that is or could be crawled

---

## Core principles

- **Useful over optimised** — content that genuinely answers a question ranks
  and converts better than keyword-stuffed content.
- **Brand wins** — never paraphrase the primary `<h1>` on a key marketing
  surface for SEO purposes.
- **No fabricated metrics** — do not invent search volumes, CTR estimates, or
  ranking predictions.
- **Structured over clever** — clear, direct answers in the page body serve both
  search engines and AI engines.
- **No year lock** — do not write "latest SEO practices as of [year]". Best
  practices evolve; the doc must stay current.

---

## Technical SEO

### Every public page must have

- [ ] Unique `<title>` (50–60 characters)
- [ ] Unique `<meta name="description">` (120–160 characters)
- [ ] Canonical `<link rel="canonical">` — especially on paginated or filtered
      pages
- [ ] Open Graph tags: `og:title`, `og:description`, `og:image`, `og:url`,
      `og:type`
- [ ] Twitter Card tags: `twitter:card`, `twitter:title`, `twitter:description`,
      `twitter:image`
- [ ] `<html lang="[locale]">` attribute set correctly

### Crawlability

- `robots.txt` at the root — disallow admin, staging, and internal routes
- `sitemap.xml` auto-generated and submitted to search consoles
- `<link rel="hreflang">` for every locale pair if multi-language
- No `noindex` on pages that should rank; always review before shipping
- No orphan pages (every indexable page reachable by at least one internal link)

### Core Web Vitals targets

| Metric                          | Target   |
| ------------------------------- | -------- |
| LCP (Largest Contentful Paint)  | ≤ 2.5 s  |
| CLS (Cumulative Layout Shift)   | ≤ 0.1    |
| INP (Interaction to Next Paint) | ≤ 200 ms |

Measure with Lighthouse CI in the pipeline before shipping. Page-level
regressions beyond these targets block merge.

### URL conventions

- Lowercase kebab-case paths (`/how-it-works`, not `/HowItWorks`)
- Descriptive slugs — avoid `/p/123` for indexable content
- Stable URLs — do not change slugs without 301 redirects
- Trailing slash consistent with `next.config.js` setting

---

## Structured data (JSON-LD)

Use `<script type="application/ld+json">` — do not use microdata or RDFa.

### Required by page type

| Page type          | Schema                                                     |
| ------------------ | ---------------------------------------------------------- |
| Home / brand       | `Organization`, `WebSite` with `SearchAction`              |
| Product or feature | `SoftwareApplication` or `Product`                         |
| Blog post          | `Article` (with `author`, `datePublished`, `dateModified`) |
| FAQ section        | `FAQPage`                                                  |
| Pricing            | `Offer` inside `Product`                                   |
| How-to guide       | `HowTo`                                                    |
| Person / team      | `Person`                                                   |

Validate with Google Rich Results Test before shipping. Errors in structured
data fail the SEO checklist.

---

## AEO — AI Engine Optimisation

AI-powered search surfaces (answer engines, AI overviews, voice) prioritise
content that is structured, direct, and entity-rich.

### Formatting for AI discoverability

- **Direct answers near the top** — open each section with the answer, then
  elaborate.
- **FAQ blocks** — `<FAQPage>` schema with clear question–answer pairs for
  common user queries.
- **Entity definitions** — define key product terms, features, and roles clearly
  and consistently across pages. Use the same name for the same entity
  everywhere.
- **Bullet and table formatting** — structured lists are quoted more often than
  prose paragraphs.
- **Concise headings** — headings should be answerable questions or clear noun
  phrases, not clever wordplay.

### Entity consistency

Maintain a canonical glossary of product and brand terms in `docs/glossary.md`.
Use those exact terms on every surface — inconsistent naming confuses entity
resolution in AI engines.

### Crawl access for AI agents

- Allow `GPTBot`, `ClaudeBot`, `PerplexityBot`, and `Google-Extended` in
  `robots.txt` unless there is a specific legal or business reason to exclude
  them.
- Provide an up-to-date `llms.txt` at the root if the product has developer or
  technical documentation.

---

## Content quality gate

Before shipping any publish-facing copy or metadata, verify:

- [ ] Title and description are unique — not a duplicate of another page
- [ ] Primary keyword appears naturally in title, once in meta description, once
      in first paragraph
- [ ] No keyword repetition that reads as stuffing
- [ ] Structured data validates without errors
- [ ] Brand voice and message hierarchy satisfied (`design/search-discovery.md`
      does not override brand-voice)
- [ ] Core Web Vitals targets met in Lighthouse run
- [ ] `hreflang` correct for all active locales
- [ ] Canonical tag present and correct
- [ ] Open Graph image present, correct size (1200×630 px minimum), and alt text
      set
- [ ] PR includes `SEO:` line or `SEO: N/A` if no indexed pages changed

---

## Local SEO (if applicable)

If the product serves local or regional audiences:

- Include city/region in page titles and meta descriptions for location-specific
  pages
- `LocalBusiness` or `Service` schema with address and service area
- Consistent NAP (name, address, phone) across all surfaces and directory
  listings

---

## Image SEO

- All `<img>` elements on public pages have meaningful `alt` text
- Image filenames are descriptive (`dog-training-session.jpg`, not
  `IMG_4523.jpg`)
- Next.js `<Image>` with correct `sizes` prop — prevents oversized image
  delivery
- WebP format preferred; AVIF where browser support allows
- OG images generated at 1200×630 px minimum; no text-heavy images that compress
  poorly

---

## Related

- `design/design-system-central.md` — tokens and accessibility (contrast affects
  SEO indirectly via UX)
- `docs/development-plan.md` § 6 — SEO/AEO implementation checklist
- `docs/glossary.md` — canonical product and brand terms
- `tech/performance.md` — Core Web Vitals implementation details
