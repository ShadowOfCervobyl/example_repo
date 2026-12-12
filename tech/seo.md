# SEO and AEO

How public pages get found by search engines and quoted by answer engines. Read
it before adding or changing a public page, its metadata or structured data, the
sitemap or the robots rules. It covers every page a crawler can reach: landing
and marketing pages, public product pages, articles and docs.

Brand comes first: the positioning (`product/positioning.md`) and the voice
(`product/voice-and-tone.md`) decide the words. Never rewrite a key heading to
fit a keyword, and never invent search volumes, rankings or click rates.

## Every public page

- A unique title (about 60 characters at most) and description (about 160),
  exported as `metadata` or from `generateMetadata`. They are user-facing copy:
  keep them in `src/content/strings.ts`.
- A canonical URL (`alternates.canonical`), resolved against `metadataBase` in
  the root layout.
- Open Graph and Twitter card fields, with a 1200×630 image (an
  `opengraph-image` file or a static image) and its alt text.
- `lang` on `<html>` in the root layout; with more than one locale, an
  `alternates.languages` entry (hreflang) for each.
- One `h1`, headings in order, each a plain question or noun phrase.
- JSON-LD for its page type (table below) that passes Google's Rich Results
  Test.
- Alt text on every meaningful image (`design/accessibility.md`); images through
  `next/image`.
- Inside the performance budgets (`tech/performance.md`).
- Linked from at least one other page and listed in the sitemap; no `noindex`
  unless the page must stay out of search.

## Site setup

- Before the first public page, add `robots.ts` and `sitemap.ts` in `src/app/`;
  they generate `/robots.txt` and `/sitemap.xml`. The sitemap lists every
  indexable URL.
- Only production is indexed: `robots.ts` disallows all crawling unless
  `NEXT_PUBLIC_APP_ENV` is `production`. Before `robots.ts` ships, each deploy
  build sets `NEXT_PUBLIC_APP_ENV` (`staging`, `production`); that is a CI
  change, so ask first (`docs/guardrails.md`).
- AI crawlers (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`) are
  allowed unless the user decides otherwise for a legal or business reason; that
  is a product decision (`product/decisions/`).
- A product with developer or technical docs serves `llms.txt` from the public
  folder: a short Markdown index of the pages that matter.
- URLs are lowercase kebab-case, descriptive and stable (`/how-it-works`, not
  `/p/123`). A URL that changes gets a permanent redirect in `next.config.ts`.
  Pick one trailing-slash style (`trailingSlash`) and keep it.

## Structured data

Render JSON-LD in a `<script type="application/ld+json">` tag, built with
`JSON.stringify` and every `<` replaced by `\u003c`. This is the one use of
`dangerouslySetInnerHTML` without a sanitiser (`tech/security.md`). Mark up only
what the page shows.

| Page type                  | Schema.org type                                          |
| -------------------------- | -------------------------------------------------------- |
| Home                       | `Organization`, `WebSite`                                |
| Product or feature         | `SoftwareApplication` or `Product`                       |
| Pricing                    | `Offer` inside the product type                          |
| Article                    | `Article` with `author`, `datePublished`, `dateModified` |
| Page in a hierarchy        | `BreadcrumbList`                                         |
| Questions and answers      | `FAQPage`                                                |
| Business serving one place | `LocalBusiness`                                          |

## Answer engines

Answer engines quote pages that answer plainly.

- Open each section with the answer, then the detail.
- Call each thing by the same name on every page; the names live in
  `docs/glossary.md`.
- Put facts in lists and tables; give each number its source and date.
- Answer the questions readers ask; an FAQ uses real questions from support or
  research.

## Content

- One topic per page, in the words the audience uses (`product/personas.md`).
- Keywords go where they fit: the title, the first paragraph, a heading. Never
  repeat one for its own sake.
- No claim the product cannot back (`product/voice-and-tone.md`).

## Local SEO

For a product that serves a place:

- The city or region in the title and description of each location page.
- `LocalBusiness` with address, opening hours and service area.
- The same name, address and phone number everywhere, directories included.

## Checking

- Before a public page ships: read its metadata in the rendered HTML, run its
  JSON-LD through the Rich Results Test, and find it in `/sitemap.xml`.
- After launch: add the site to Google Search Console and Bing Webmaster Tools,
  submit the sitemap, and watch the indexing and Core Web Vitals reports.
