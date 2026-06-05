# Performance Budget & Strategy

---

## Core Web Vitals Targets

| Metric                              | Good    | Needs Improvement | Poor    | Our Target  |
| ----------------------------------- | ------- | ----------------- | ------- | ----------- |
| **LCP** (Largest Contentful Paint)  | < 2.5s  | 2.5–4s            | > 4s    | **< 1.8s**  |
| **CLS** (Cumulative Layout Shift)   | < 0.1   | 0.1–0.25          | > 0.25  | **< 0.05**  |
| **INP** (Interaction to Next Paint) | < 200ms | 200–500ms         | > 500ms | **< 150ms** |
| **FCP** (First Contentful Paint)    | < 1.8s  | 1.8–3s            | > 3s    | **< 1.2s**  |
| **TTFB** (Time to First Byte)       | < 800ms | 800ms–1.8s        | > 1.8s  | **< 400ms** |

---

## Bundle Size Targets

| Bundle                              | Target  | Limit |
| ----------------------------------- | ------- | ----- |
| Initial JS (gzipped)                | < 80KB  | 150KB |
| Per-route JS                        | < 20KB  | 50KB  |
| CSS                                 | < 15KB  | 30KB  |
| Total page weight (images included) | < 500KB | 1MB   |

**Measure:** `npm run build` → check Next.js build output sizes. **CI Gate:**
Build fails if initial bundle exceeds limit (configure in `next.config.ts`).

---

## Image Strategy

- **Always use** `next/image` with explicit `width` and `height`
- **Format:** WebP preferred, AVIF where browser support is adequate
- **Sizes attribute:** always set for responsive images
- **Priority:** set `priority` on LCP images
- **Placeholder:** use `blurDataURL` for above-fold images

```tsx
import Image from "next/image";
// ✅ Correct
<Image
  src="/hero.webp"
  alt="Hero illustration"
  width={1200}
  height={600}
  priority // LCP image
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>;
```

---

## Font Strategy

- Self-host fonts via `next/font` — eliminates Google Fonts render-blocking
  requests
- Use `display: swap` to prevent invisible text during load
- Load only the weights you use (typically 400, 500, 600, 700)

```ts
import { Inter } from "next/font/google";
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});
```

---

## Data Fetching Performance

- **Prefer** Request deduplication via React cache
- **Cache** with Next.js fetch tags:
  `fetch('/api', { next: { tags: ['user'] } })`
- **Revalidate** with ISR where appropriate: `{ next: { revalidate: 3600 } }` (1
  hour)
- **Paginate** all list APIs — never return unbounded results
- **Use** Server Components for data fetching — avoids client-server waterfalls

---

## Performance Budget Enforcement

```bash
# Check bundle sizes (run in CI)
npm run build 2>&1 | grep "First Load JS"

# Lighthouse CI (add to CI pipeline)
npx lhci autorun --upload.target=temporary-public-storage
```

**Monitoring:** Vercel Analytics + Sentry Performance monitoring in production.
