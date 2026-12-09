# CLAUDE.md — Orlowsky Discovery Hotel Website

Static marketing site for Orlowsky Discovery Hotel, Candidasa, Bali. **Next.js 15 App Router** with `output: "export"`, deployed on **Netlify** (`orlowsky.id`). All content in JSON — no database, no CMS, no backend — except blog posts, which are Markdown files (see [Blog](#blog)).

## Tech Stack & Versions

| Technology | Version | Notes |
|---|---|---|
| Next.js | `^15.5.18` | App Router, SSG (`output: "export"`) |
| React | `^19.0.0` | RSC by default |
| TypeScript | `^5` | Strict mode, no `any` |
| Tailwind CSS | `^4.2.1` | CSS-first config (`@theme` in CSS, not JS config) |
| Framer Motion | `^12.36.0` | Decorative animations only |
| shadcn/ui | CLI `^4.7.0` | `npx shadcn@latest add [component]` |
| @base-ui/react | `^1.3.0` | shadcn primitives — do not import directly |
| Aceternity UI | —  | Copy-paste source only, no npm package |
| lucide-react | `^0.400.0` | Icon library used with shadcn/ui |
| Vitest | `^4.1.0` | Unit tests (jsdom + @testing-library/react) |
| marked | `^18.1.1` | Blog Markdown → tokens, build time only (lexer only, never its HTML renderer) |
| yaml | `^2.9.1` | Blog frontmatter, build time only |

> Tailwind CSS 4 uses a CSS-first configuration (`@import "tailwindcss"` + `@theme` block in a `.css` file). There is no `tailwind.config.ts` — design tokens go into `app/globals.css` under `@theme`. See the [v4 migration guide](https://tailwindcss.com/docs/v4-upgrade) if coming from v3.

## Commands

```bash
npx tsc --noEmit              # Type-check
npm run lint                  # Zero warnings required
npm run test                  # Vitest unit tests
npm run build                 # Must pass before deploy (prebuild → image manifest, postbuild → prune placeholder posts + RU lang + title guard)
node scripts/check-images.js  # Catches broken image refs in JSON
npm run check:contrast        # Catches WCAG AA text-contrast regressions
```

Run all six checks before pushing to `main`. There is no bundle-size script yet — the < 500 KB target in [Performance](#performance) is currently aspirational, not enforced.

## Keeping This File Current

**Update this file in the same commit as the change that invalidates it — not "after the push".** Everything below is read as fact by the next person or session, and copied verbatim into new code. A stale line here is worse than no line: it silently propagates the old pattern. This is not hypothetical — the `PrimaryButton` and `SecondaryButton` class strings documented above sat contradicting the code from 10 Aug to 13 Aug 2026, after a contrast fix changed both and left the doc untouched.

Waiting until after a push is already too late: the wrong version is on `main`, deployed, and readable by anyone who starts work in between. Same commit means the doc can never be wrong on `main`, and the diff shows the code change and its documentation together.

A change needs an edit here when it touches:

- **Design tokens or component class strings** — anything quoted in [Design Tokens](#design-tokens-defined-in-appglobalscss-under-theme--never-raw-hex-in-components) or [Key Patterns](#key-patterns). These are quoted literally, so they get copy-pasted while wrong.
- **Commands, scripts, or the check suite** — the list above is the pre-push contract.
- **Folder structure, or a new/renamed `lib/` module** — the data-flow rules depend on it.
- **Env vars, caching, headers, redirects, or deploy config.**
- **Dependency versions** in the Tech Stack table — especially a major bump.
- **Architecture rules** — a new exception to "pages are thin", "no `any`", the Aceternity budget, etc.

Before pushing, skim `git diff origin/main --stat` against that list. If a bullet applies and the doc is untouched in the same diff, fix it before the push rather than after.

Corrections are edits, not appendices — replace the wrong line, don't add a newer one beside it. Two contradicting statements are worse than the original error, because now nobody knows which holds.

## Folder Structure

```
app/                    # Thin page files only — import JSON, compose sections
  ru/                   # Russian-language mirror of every public route (see i18n below)
components/
  ui/                   # shadcn/ui — NEVER edit, wrap instead
  aceternity/           # 2 components only (text-reveal, spotlight-card) — budget is final
  layout/               # Navbar, Footer, WhatsAppButton, BookingBar, InnerPageLayout, LoadingScreen, BugReport, GoogleTagManager
  sections/             # Page-level sections (HeroImage, RoomsDetail, etc.)
  common/               # Reusable primitives (SectionHeading, FadeIn, PrimaryButton, SecondaryButton, BookNowButton, ExperienceTile, TextLink)
content/                # All site content as JSON
  blog/                 # Blog posts, <slug>.<en|ru>.md — the one Markdown exception (see Blog)
  guest-reviews.json    # /reviews: hand-copied real reviews + page copy (see Guest Reviews)
locales/                # en.json, ru.json — UI strings loaded by LanguageProvider
lib/
  content.ts            # Typed JSON loaders — all pages must use these, never import JSON directly
  blog.ts               # Blog post loader (fs, build time): getPost, getPosts, drafts, postStaticParams
  blog-meta.ts          # Post/index metadata and JSON-LD — keeps blog page files thin
  markdown.ts           # marked lexer wrapper + heading anchors / table of contents
  image-size.ts         # webpSize — reads a WebP's pixel size from its header (blog images)
  guest-reviews.ts      # Resolves content/guest-reviews.json to one locale for /reviews (getGuestReviews, getReviewThemes)
  offers.ts             # offerEnquiryText — the offer WhatsApp text, shared by cards and posts
  types.ts              # Single source of truth for all data shapes
  language-context.tsx  # LanguageProvider + useLanguage hook (t, tl)
  image-loader.ts       # Custom next/image loader — proxies through Netlify Image CDN in prod
  image-manifest.ts     # AUTO-GENERATED by scripts/generate-image-manifest.js (prebuild)
  typography.ts         # Render-time line-break shaping (joinSlashes, splitTitle, bindShortWords) — never changes wording
  report-error.ts       # Boundary crash reporting — `boundary_error` dataLayer event, no backend needed
  track.ts              # CTA click tracking — `book_now_click`, same tag channel as report-error
  lang-redirect.ts      # Pre-paint locale redirect emitted as an inline <head> script
  booking.ts            # BOOKING_URL + serviceForRoute — what each route actually books
  use-page-bottom.ts    # useAtPageBottom — shared by the two floating buttons
  use-own-cta-in-view.ts # useOwnCtaInView — hides the floating Book Now while a section's own CTA is on screen
  use-hide-while-reading.ts # useHideWhileReading — floating buttons step aside while scrolling down (opt-in, blog posts)
public/images/          # Organized by section
public/video/           # Hero MP4s (desktop + mobile)
scripts/                # check-images.js, check-links.js, check-contrast.js, check-rating-freshness.js, generate-image-manifest.js, fix-ru-lang.js, check-titles.js, prune-placeholder-posts.js
```

### i18n

English routes live at `/foo`, Russian routes at `/ru/foo` — each page is duplicated. Both wrap the tree in `LanguageProvider` (defaultLocale `"en"` or `"ru"`). Content JSON uses `LocalizedString` (`string | { en, ru }`); resolve with `useLanguage().t(...)` for content and `.tl` for UI strings. When editing a page, change **both** the EN and RU copies or accept the drift.

**Which locale a visitor lands on** is decided before first paint by the blocking script in [lib/lang-redirect.ts](lib/lang-redirect.ts), mounted first in `<head>`. Precedence: `?lang=en|ru` (remembered), then the stored `odh-lang` preference, then — only for a visitor with neither — their **primary** browser language. This is a redirect rather than a prompt because it exists to beat the browser's own "translate this page" offer, which appears at first paint: Edge's and Chrome's translators replace our text nodes with their own elements and React then throws on the next `removeChild`. [LanguageSuggestion](components/layout/LanguageSuggestion.tsx) still handles the *secondary*-Russian case as a soft card, where there is no translate offer to outrun.

**The hotel's name carries `translate="no"`** at all five render sites — the [Navbar](components/layout/Navbar.tsx) wordmark and logo link, the [Footer](components/layout/Footer.tsx) brand block, the [hero](components/sections/HeroImage.tsx) `<h1>`, and the [ErrorFallback](components/layout/ErrorFallback.tsx) eyebrow. A proper noun should never be machine-translated, and without the attribute Edge renders "Orlowsky Discovery" as "Открытие Орловского". Put it on the nearest wrapping element rather than each span, so one attribute also covers the logo's `alt`, which translators rewrite too.

**Do not blanket-apply `translate="no"` to animated regions.** It was considered as crash insurance for the six `AnimatePresence` blocks and rejected: the site has proper EN and RU versions, but visitors in any other language legitimately use browser translation, and marking the nav or FAQ untranslatable breaks the page for them to guard a shape this codebase does not have — bare text nodes sharing a parent with a mounting/unmounting element, which is what actually makes React's reconciler throw. Text here is consistently wrapped in elements. The defence against the translator crash is keeping Russian speakers off EN routes in the first place (see above), not opting out of translation everywhere.

**`<html lang>` is not set by the layout.** `output: "export"` gives every route the root layout's `lang="en"`, so `scripts/fix-ru-lang.js` rewrites the opening `<html>` tag of every exported Russian page (`out/ru.html` and all of `out/ru/`, blog posts included) as a `postbuild` step, and `LanguageProvider` keeps the attribute in step across client-side switches — the innermost provider owns it, since the root layout's English provider wraps `/ru`'s Russian one (until Nov 2026 the root's effect ran last and turned every hydrated Russian page back to `lang="en"`). Both halves are needed: a `router.push()` between locales never reloads the document, and the build-time fix cannot help there. The script fails the build rather than skipping a page it does not recognise — a Next release that changes the exported markup must not quietly ship `lang="en"` on every Russian page. Don't reintroduce an inline `<script>` for this: React inserts one via innerHTML on a client navigation, and scripts inserted that way never execute, which is why the previous attempt only ever worked on a hard load.

Matching only the primary language is deliberate — an `en-US`-first visitor who also lists Russian must stay on EN, since /ru would invite the reverse translate offer. The script is emitted as a string and [its tests](__tests__/lib/lang-redirect.test.ts) execute that exact string, so **add a case there rather than editing the script by eye** — a mistake in it can trap every visitor in a locale or a redirect loop.

## Architecture Rules

- **Pages are thin.** Import JSON → pass props to sections → return sections in order. No state, no effects, no styling in page files.
- **Data flow:** `content/*.json` → `lib/content.ts` (typed loaders) → page → section → static HTML → CDN. Blog: `content/blog/*.md` → `lib/blog.ts` → page → Server Component sections → static HTML.
- **No `any`.** Strict mode. All types in `lib/types.ts`. Add type before adding JSON field.
- **No runtime API calls** (except the GuestPro iframe).
- **Server Components by default.** Only add `"use client"` when component uses hooks/browser APIs. Comment the reason: `"use client"; // Uses IntersectionObserver`.
- **No additional UI libraries.** `marked` and `yaml` are build-time parsers used only by Server Components; nothing of theirs ships to the browser. Only: `framer-motion`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `tw-animate-css`. `@base-ui/react` is a transitive shadcn dep — never import from it directly.
- Aceternity budget is final — no fourth component. Each Aceternity component adds ~15–30 KB and requires copy-paste maintenance with no upstream updates. Build new effects with Framer Motion + CSS.

## Canonical Page Pattern

Inner pages use `InnerPageLayout` (it composes `Navbar`, `Footer`, `WhatsAppButton`). The home pages (`/` and `/ru`) compose those manually because the hero is full-bleed video — see [app/page.tsx](app/page.tsx).

```tsx
// app/rooms/page.tsx — canonical inner-page shape
import { getRoomsPageData, getContactData } from "@/lib/content";
import { InnerPageLayout } from "@/components/layout/InnerPageLayout";
import { PageHero } from "@/components/sections/PageHero";
import { RoomsDetail } from "@/components/sections/RoomsDetail";
import { SITE_URL } from "@/lib/site";

export const metadata = {
  // Complete and self-contained — the root layout sets NO title template, so
  // nothing appends the brand for you. Include it here, once. `check-titles.js`
  // fails the build on a title naming the hotel twice.
  title: "Rooms & Villas in Candidasa, Bali — Orlowsky Discovery Hotel",
  description: "…",
  alternates: { canonical: `${SITE_URL}/rooms` },
  openGraph: { /* … */ },
};

export default function RoomsPage() {
  const data = getRoomsPageData();
  const contact = getContactData();

  return (
    <InnerPageLayout contact={contact}>
      <PageHero
        image="/images/rooms/pool-villa.webp"
        imageAlt="Aerial view of pool villas surrounded by tropical gardens"
        heading={data.heading}
        subtext={data.subtext}
        noOverlay
      />
      <RoomsDetail data={data} />
    </InnerPageLayout>
  );
}
```

Mirror the page under `app/ru/rooms/page.tsx` with translated metadata and `alternates.languages` set for both locales.

## Design Tokens (defined in `app/globals.css` under `@theme` — never raw hex in components)

- `accent-text` — **the teal that may carry text on light grounds.** Resolves to `deep-teal`. Reach for the role, not the hue: the contrast decision is made once in `@theme` rather than at every call site. Enforced by `npm run check:contrast`.
- `brand-teal` (#0abab5) — accent strokes, focus rings, icons, fills. **Never as text on a light ground:** 2.13:1 on sand, 2.27:1 on ivory, 1.88:1 on parchment — it fails AA at every size the site uses, including the 3:1 large-text floor. It *is* correct as text on the dark footer (6.66:1 on espresso), where the polarity flips and `deep-teal` would instead fail at 2.64:1. Mark such cases with a `contrast-ok:` comment carrying the measurement.
- `cta-teal` (#4ca8b5) — softer teal used inside `PrimaryButton` solid fill where the brighter `brand-teal` would clash. **A button fill, never a section background.** White on it is 2.77:1 — below even the 3:1 large-text floor — and it spent time as the ground of all ten CTA bands with white headings on it. `npm run check:contrast` RULE C now fails the build if `text-white` appears in a file that paints `bg-cta-teal`.
- `deep-teal` (#2a6b74) — hover state, footer, dark sections, scrolled nav, **and the ground for every full-bleed CTA band** (white heading 6.08:1, `text-white/80` body 4.54:1 — `/70` is 3.91:1 and fails at body sizes). Band headings are `font-medium`: Cormorant's hairlines at 300 go fragile on a dark ground.
- `logo-gold` (#c9a84c) — hero star rating and other gilded accents.
- `sand` (#f5f0e8) — page bg | `ivory` (#faf8f4) — card/modal bg | `parchment` (#e8e3d5) — scrolled-nav bg, loading screen.
- `charcoal` (#1a1a1a) — body text, headings | `stone` (#8a8070) — captions, secondary.
- `espresso` (#2a1f17) — footer dark surface.
- `white` (#ffffff) — text on dark bg.

## Typography & Spacing

- **Headings:** Cormorant Garamond (300 display, 400 smaller). Never below 20px — the one Cormorant line under 20px is the home hero's facilities line (18px, under the 26px "Cottages & Villas"), which is not a heading: the pair is in the name's italic voice so it reads apart from the Inter-caps location line above it — "Cottages & Villas" at 700 (600 at 20px was hard to read over the video), the facilities line at 600. **Titles set on a photo are 600** (`font-semibold`) — the home hero, every `PageHero` and the blog post hero: white over a bright photo with only a text-shadow behind it, 300 broke up into hairlines once the heroes lost their `bg-black/40` overlay (Nov 2026), and the guests are mostly 35–50. **Section headings only** — `h2` band and section titles, and the few display `h3`s that behave like them (DiningDetail's headline, DiningPreview's section title, DiningDetail's letterspaced menu label). At `text-3xl` on a light ground use **500, not 300**: 300 is a hairline at that size, the same reason the CTA bands carry `font-medium`.
- **Card titles are Inter, not Cormorant** — `font-sans font-semibold text-lg` (`text-base` where the cards are small, as in LocationDetail). The two fonts were mixed for a long time: SpaDetail set programs in Cormorant and treatments in Inter on the same page, so a program and a treatment read as different kinds of thing. The size drops when converting (`text-2xl` serif → `text-lg` sans) because Inter at 600 carries far more weight per point than Cormorant, and matching the point size makes card titles louder than the section heading above them. Card body copy is `text-sm`; `text-xs` is for metadata only (duration, distance, validity), never a description. **The one exception is the Experiences photo tile** ([ExperienceTile](components/common/ExperienceTile.tsx)), whose white title sits on the photo itself and is Cormorant **700** — see [Key Patterns](#key-patterns). It has no body copy, so there is no Inter text beside it to clash with.
- **Body/UI:** Inter (400 body, 500 nav/labels, 600 buttons). 16px base, `leading-relaxed`.
- **Spacing:** 8px grid. Sections: `py-24`/`py-32`. Heading mb: `mb-16`. Content: `max-w-7xl` centered. Generous whitespace is the core design principle — never reduce spacing to fit content.

## Animation Rules

- **Scroll fade-in:** opacity 0→1, y 20→0, 0.6s easeOut via `<FadeIn>` wrapper.
- **Stagger:** 0.1s between cards, max 6 steps (0.5s cap).
- **Page transition:** opacity 0.4s, no slides. **Card hover:** scale 1.02, 0.3s. Never ≥1.1.
- **Only animate `opacity` and `transform`.** Never `width`, `height`, `top`, `left`, `margin`.
- **Name transition properties explicitly** — `transition-[background-color,scale]`, not `transition-all` (which animates layout properties too). **In a hand-written list the property is `scale`, not `transform`:** Tailwind 4 compiles `scale-*`, `translate-*` and `rotate-*` to the standalone `scale:`/`translate:`/`rotate:` CSS properties, so a list naming only `transform` animates nothing and the change snaps silently — which is exactly how `PrimaryButton` shipped a hover animation that never ran. Each of the three needs naming individually. The `transition-transform` utility is safe on its own (it expands to `transform, translate, scale, rotate`); it just cannot be combined with colours in one list, since the last `transition-property` wins.
- **Gate hover/press scales behind `motion-safe:`** so `prefers-reduced-motion` drops the movement while colour changes still ease. There is no global reduced-motion CSS reset — `MotionConfig reducedMotion="user"` in `MotionProvider` covers Framer Motion only, not CSS transitions.
- Respect `prefers-reduced-motion: reduce` — show static fallback.
- Framer Motion is decorative only. CSS transitions for functional state changes.

## Image Rules

- Always `next/image`, never `<img>`. Full-bleed: `fill` + `sizes="100vw"`. Grid: explicit `width`/`height`.
- Paths in JSON: `/images/...` (not `public/images/...`). Naming: `[section]-[descriptor]-[sequence].ext` — **kebab-case, no spaces** (legacy `Deluxe Cottage/` etc. folders are scheduled to be renamed).
- Every image needs descriptive `alt` from JSON. Decorative: `alt=""` + `aria-hidden="true"`.
- Because `output: "export"` disables Next's built-in optimizer, [lib/image-loader.ts](lib/image-loader.ts) proxies image requests to Netlify Image CDN (`/.netlify/images`) in production. The CDN resizes on demand at the edge and negotiates AVIF/WebP via the Accept header. In dev the loader passes paths through unchanged.
- **Cache-busting is automatic — don't rename a file to force a refresh.** `netlify.toml` serves `images/*` and `video/*` `immutable` for a year under filenames that are not content-hashed, so a file replaced in place would otherwise keep serving the old bytes. The prebuild hashes every referenced image *and* video into `ASSET_VERSIONS` in [lib/image-manifest.ts](lib/image-manifest.ts); the loader appends `?v=<hash>` for images, and `versionedAsset()` from [lib/site.ts](lib/site.ts) for anything that bypasses the loader — chiefly the hero `<video><source>` tags. Any **new** asset type served from `public/` under a long cache (a PDF, a downloadable rate card) needs one of these two paths, or it will go stale for a year. `ASSET_VERSION` in `lib/site.ts` is only the manual fallback for paths assembled at runtime that the build-time scanner cannot see.

## Key Patterns

- **SectionHeading:** optional uppercase label (Inter, `accent-text`, `text-sm tracking-widest`), H2 (Cormorant Garamond), optional `rule` (a 40px `accent-text` hairline under the heading — the Experiences section uses it), optional subtext.
- **ExperienceTile:** the six experience cards on `/` and `/experiences` are one component, so the two pages cannot drift apart again. A 4:5 photo tile (`rounded-2xl`, `shadow-lg shadow-espresso/20`, a `ring-white/50` keyline) with the title in white and **no gradient over the photo**: legibility comes from a dark halo that follows the letters, so the photo stays fully visible. A full-card gradient and then a shorter one behind the title were both tried and rejected as darkening too much of the photo — don't bring one back. The halo's strength is per photo, set by `titleShadow` in the content (`light` → `text-shadow-halo-light`, `medium` → `text-shadow-halo-medium`, default `strong` → `text-shadow-strong`; the two halo utilities live in `globals.css`). **It is measured, not eyeballed** — white against the 95th-percentile pixel in a 1px ring around every glyph, EN and RU, home and `/experiences`, at 320/360/390/1280px: strong (spa, rental, excursions, tours) ≥4.79:1; light (diving, dark water) ≥12.5:1; medium (events) ≈3.1:1. **Events is a deliberate exception chosen by the owner (Oct 2026):** it clears the 3:1 large-text floor wherever the title is ≥18.66px bold, but not the 4.5:1 that applies on 320px phones, where the titles shrink to 16.5–17.9px; setting it to `strong` gives ≥4.6:1 everywhere. Re-measure before softening a shadow or adding a photo with a bright lower edge (an earlier title-on-photo attempt without a halo was dropped at 1.3:1 over the wedding dress). Titles are always two lines, split by `splitTitle` in [lib/typography.ts](lib/typography.ts) (Russian one-letter conjunctions and prepositions stay with the next word, `&` with the previous), in Cormorant 700 from the separate `--font-serif-bold` instance. They shrink on narrow phones by container width (`100cqi`), and every tile in a grid shares one size via `fitChars` (the grid's longest line). The tile shows only 45–60% of a landscape photo's width, so set `imagePosition` in the content when the subject is off-centre. Hover is the site's `scale-[1.02]`, `motion-safe:` only.
- **PrimaryButton:** `inline-block bg-brand-teal hover:bg-cta-teal motion-safe:hover:scale-[1.04] motion-safe:active:scale-[0.97] text-charcoal font-sans font-semibold px-8 py-3 rounded-full tracking-wide uppercase text-sm transition-[background-color,scale] duration-300 ease-out` + focus-visible ring. The transition names `scale`, not `transform` — see [Animation Rules](#animation-rules); it was `transition-colors`, so the two scale steps snapped and the hover animation never actually ran. See [components/common/PrimaryButton.tsx](components/common/PrimaryButton.tsx) — supports `href` and `external`. A call site that cannot render the component imports `PRIMARY_BUTTON_BASE` from it rather than hand-copying the classes, the way `SECONDARY_BUTTON_BASE` is used: `BugReport`'s `mailto:` cannot go through `LocalizedLink`, and `external` would force `target="_blank"` and strand an empty tab. **The label is charcoal, not white** (white on `brand-teal` is 2.41:1; charcoal is 7.21:1), and hover is `cta-teal` rather than `deep-teal`, which would drop dark text to 2.86:1. The fill is unchanged — the brand teal stays.
- **SecondaryButton:** `inline-block bg-transparent border border-deep-teal text-accent-text hover:bg-brand-teal hover:text-charcoal motion-safe:hover:scale-[1.04] motion-safe:active:scale-[0.97] px-5 py-2 rounded-full tracking-wide text-xs font-sans font-semibold whitespace-nowrap transition-[color,background-color,border-color,scale] duration-300 ease-out`. The explicit property list replaced a `transition-all`, which also animated layout properties. Use for secondary CTAs (e.g., "View All", "Learn More"). Border and text are `deep-teal`/`accent-text`, not `brand-teal`: as text that was 2.13:1 on sand, and the border missed the 3:1 non-text floor too. Do not inline these styles — use the `SecondaryButton` component in `components/common/`. Supports `href` (internal or `external`) and `onClick` (renders as `<button>`). A call site that cannot use the component — a `<span>` inside a card-wide `<a>`, since anchor-in-anchor is invalid HTML — imports `SECONDARY_BUTTON_BASE` / `SECONDARY_BUTTON_HOVER` from it instead of hand-copying the classes. None does today: the two that did were the old experience cards, which ExperienceTile replaced.
- **BookNowButton / BookingBar:** the booking CTA is a component, not a class string — the treatment is a gradient fill, a white keyline, two shadow layers and an animated sheen, which is far past the point where hand-copying `PRIMARY_BUTTON_BASE` stays safe. [BookNowButton](components/common/BookNowButton.tsx) is rendered by the floating mobile button, the navbar, the mobile drawer and the home hero, so they cannot drift; it has one treatment (the hero's outlined `ghost` variant was dropped in Nov 2026 as too quiet), and call sites pass only position and size — the hero's is `px-10 py-3.5 text-base`, one size up as the page's main CTA. A `\n` in a custom `label` breaks it onto two lines below `sm` (leading 1.15, `py-1.5`, still 44px tall) and is a space from `sm`. Its label comes from `nav.bookNow`, the same key the navbar uses — all three surfaces are one word by construction, after English briefly said "Book Stay" in the navbar and "Book Now" on the button. **The label is charcoal**: measured 7.36:1 on the gradient's top stop and 7.23:1 lower down. espresso was tried and is warmer but dimmer (6.64 / 5.86); white is 2.41:1 and is the regression `PrimaryButton` already fixed once. The keyline is a box-shadow layer rather than a `border` or Tailwind's `ring` — a border adds 2px and breaks both the 44px height and the midline alignment with the WhatsApp mark, and `ring` is also box-shadow and would fight the declaration. `logo-gold` is not an option for that keyline: it is 1.06:1 on `brand-teal` and 2.01:1 on sand. [BookingBar](components/layout/BookingBar.tsx) owns only *when* the button shows (and, through its optional `cta` prop, a page-specific label and link that win over the route's service mapping — blog posts with a live offer use it) — it and `WhatsAppButton` both hide once `#footer-legal` is in view, via [useAtPageBottom](lib/use-page-bottom.ts), so neither covers the privacy and terms links. BookingBar alone also hides while any element marked `data-hides-booking-bar` is on screen ([useOwnCtaInView](lib/use-own-cta-in-view.ts)) — put that attribute on the wrapper of a section's own booking button (every CTA band has it) so the floating pill never sits on top of it. The footer's "Book a stay" link carries `data-hides-booking-bar="and-below"`, which keeps the pill hidden after the link scrolls past too, so it does not flash back before the legal bar arrives. `WhatsAppButton` sits at `z-50`, above BookingBar's `z-40`, or its layer washes the mark out.
- **The engine books rooms, and only rooms.** `secure.guestpro.net/odch` cannot book a dive, a treatment, a car or a wedding, so [serviceForRoute](lib/booking.ts) maps the routes that sell those to a `ServiceKey`, and `BookingBar` sends them to WhatsApp with wording from `serviceCta` in `locales/*.json` instead. Routes absent from that map book a room, which is right for `/`, `/rooms`, `/offers` and the rest. The `serviceCta.topics` are **not** the button labels: the labels are verb phrases ("Book a Treatment", "Записаться в спа") and reusing one inside the enquiry sentence yields "I'd like to ask about book a treatment" and, in Russian, a verb where «про» needs an accusative noun — so `topics` carries those noun forms separately. Adding a service page means adding it to that map, or its CTA silently points at a room reservation form; that shipped once, and on `/experiences/diving` it put a permanent "Book Now" directly over the page's own identically-worded button that already pointed at WhatsApp.
- **The offer cards are the exception on a room route.** `/offers` and the home page's offers section are absent from `SERVICE_BY_ROUTE` — correctly, since their page-level CTA books a room — but the per-offer "Check Availability" buttons in [SpecialOffers](components/sections/SpecialOffers.tsx) go to WhatsApp instead. The engine has no page per offer and is not getting one, so pointing them at `secure.guestpro.net/odch` dropped a guest who had just read the early-bird terms into a blank room search that knew nothing about them, and the offer's conditions never reached the person who could honour them. The prefilled text is written **for reception, not for the guest**: it names the offer, repeats the description and the advertised rate as the card showed them — a stale price is then visible in the thread rather than argued about afterwards — folds in `code`, `validity` and `terms` when the content carries them (the promo code first, so reception can apply it by hand — the engine has a Promo Code field, seen 30 Oct 2026, but no offer code is known to be set up there), and leaves labelled blanks for dates, guests, room category and name. The template lives in `offers.enquiry` in `locales/*.json`, with `enquiryCode`/`enquiryValidity`/`enquiryTerms` as the optional lines; `offerEnquiryText` in [lib/offers.ts](lib/offers.ts) builds it for both the cards and blog posts. Each card's button wrapper carries `data-hides-booking-bar`, so the floating Book Now steps aside instead of covering it on a phone. **Substitution goes through `fill()` in [lib/utils.ts](lib/utils.ts), never a bare `String.replace` replacement string** — a price here can be a dollar amount, and `$&`/`` $` ``/`$'` are replacement patterns, so a literal `from $65/night` is one authored `$&` away from a mangled message nobody sees until a guest sends it.
- **WhatsApp:** `https://wa.me/[number]?text=[encoded]`. Number from `process.env.NEXT_PUBLIC_WHATSAPP_NUMBER`, international format, no `+`, no spaces. Never hardcode the number in components.
- **GuestPro:** iframe from `https://secure.guestpro.net/odch`. On failure/timeout >5s, fall back to "Book Now" button opening URL in new tab.
- **Gallery:** all images come from `galleryPreview.images` in [content/home.json](content/home.json) — one array feeding both surfaces, so a photo added or removed there changes both at once. [GalleryMosaic](components/sections/GalleryMosaic.tsx) (`/gallery`) renders the full set in a CSS-columns masonry with category filter pills; [GalleryPreview](components/sections/GalleryPreview.tsx) (home) shows one slide plus a **fixed 5-column** thumbnail grid. **The home strip renders only a whole number of rows** — it trims the array to a multiple of `THUMB_COLUMNS` — so it can show fewer photos than `/gallery`, and its slide cycles only the trimmed set; a 26th photo is invisible on the home page and present on `/gallery`. Add photos in fives if you want every one of them fronted on the home page. The grid is a fixed 5 rather than `auto-fill`, because auto-fill re-flowed the row width with the viewport (3 tracks at 320px, 5 at 414px, 9 at 768px) and so left an orphan tile at some width for any photo count. Both surfaces are fully SSG — that trim is a deterministic slice at render, not lazy loading; no sentinel, no network. Lightbox via shadcn Dialog with arrow-key nav.
- **Footer:** [Footer](components/layout/Footer.tsx) was rebuilt in Sept 2026 to a design brief whose rules erode easily, so they live here. **Icons only where they speed recognition** — contact (phone, WhatsApp, email), location pin and the social circles. Page and product links are plain words; do not put lucide icons back on Explore or On the grounds. Every icon is one stroked system at `strokeWidth` 1.75: Telegram and WhatsApp come from [OutlineBrandIcons](components/common/OutlineBrandIcons.tsx), not the filled `TelegramIcon` or the full-colour `WhatsAppIcon`, which stay on their other surfaces. **Colours on espresso are measured:** body, links and icons `parchment/75` (7.62:1), labels `/65` (6.07), legal and microcopy `/60` (5.41) — nothing lower, `/50` is 4.18 and fails; `brand-teal` for actions at rest and every hover (6.66). **DOM order is the phone's order** (brand, contact, location, offers, nav, follow); from `lg` the blocks are placed on a grid without reordering — the brand lockup centred across the top, set off by space alone — no rule under the tagline, which only repeated the star row's hairlines; the legal bar's border is the footer's one divider — then Contact | Location | Explore | On the grounds with their labels on one line, and under the first two Follow us | Offers, again on one label line. Offers is fixed at `lg:w-80`, which sets Location's width (the address alone gives 271px, too tight for the field beside the RU button). **The RU payment note is its own grid item**: under the address on a phone, under Follow us on desktop — under Location it made that column ~120px taller than Contact and pulled both row-3 labels down. The grid is **seven tracks**: four `max-content` columns with three `minmax(3rem,1fr)` spacers between them, so the visible gap between every pair of columns is equal and nothing wraps at 1024. Use spacer tracks, not `justify-content: space-between` — WebKit leaves distributed space out of a subgrid's gutters, which slid the nav's second list and the offers form out of line in Safari only. The nav is a `grid-cols-subgrid` over the last three tracks, with `[column-gap:normal]` — its phone `gap-10` would otherwise add 40px. Every column steps at 36px (`lg:min-h-9`). Rows are `auto auto auto 1fr`: only the last absorbs the tall nav, so Follow us and Offers sit directly under Contact and Location. The wrapped link lists put their `·` separators absolutely in the margin between items, and a small effect hides the dot on any item that starts a line — a separator that takes space oscillates, since hiding it can pull its item back up. **The offers form has no backend** and does not pretend to: it validates, then opens a prefilled `mailto:` to `contact.email` built by `offersMailto`, and says so in its status line. Its submit stays disabled until hydration, because a pre-hydration native submit would GET the page with `?email=` and hand a guest's address to GTM's page view. Swap it for a real list endpoint when one exists (see the TODO there). "Book a stay" is a text link to `BOOKING_URL`, deliberately not `BookNowButton` — the footer must not grow a second pill competing with the navbar's.
- **BugReport:** footer bug reporter — a `Bug` icon at the bottom-left of the bottom bar opens a shadcn Dialog carrying a note from the maintainer and one pre-composed `mailto:` to the maintainer — **not** reception's `contact.email`. That address is a constant in the component and deliberately **not** in `content/contact.json`: `contact` is a prop to the client `Footer`, so React serialises the whole object into every page's RSC payload, putting a plain-text address in all 39 pages at once. There is no backend to POST a form to under `output: "export"`, so the speed has to come from leaving the visitor nothing to type: page URL, viewport and user agent are filled into the body when the dialog opens — not at render, since prerendered markup has no location to read.

- **CTA tracking:** [BookNowButton](components/common/BookNowButton.tsx) reports every click through `trackBookNowClick` in [lib/track.ts](lib/track.ts) — one `book_now_click` event, separated by a `cta_location` of `floating` | `navbar` | `drawer` | `hero`, plus a `cta_destination` bucket (`engine` | `menu` | `whatsapp` | `other`). **`location` is a required prop**, so a new call site cannot ship untracked. [SecondaryButton](components/common/SecondaryButton.tsx) does the same for an external link given `data-cta-location` (`room_card`, `rooms_page`, `dining`, `dining_page`, `booking_band`, `book_direct`, `offer_card`, `blog_offer`, `blog_band`); without the prop it pushes nothing. The footer's "Book a stay" text link pushes `footer` from its own `onClickCapture`. **GTM v6 reads `cta_location` for `booking_engine_click` from this push, not from the anchor** — a GuestPro link that pushes nothing inherits the previous push's value, which is why a new booking CTA needs a location. **The push is in `onClickCapture`, never `onClick`:** GTM's Link Click listener and React's root listener share `document`, so in the bubble phase GTM can read before the push lands and report the previous surface. Tests in both components pin this. The call site's own `onClick` (the drawer closing) stays on bubble. Every engine link the site renders pushes a location; [InnerPageCtas.test.tsx](__tests__/components/InnerPageCtas.test.tsx) pins it for `/rooms` and `/dining`. The `bookingCta` blocks in the inner-page JSON are validated but rendered by no page. The raw href is deliberately not sent: a service enquiry is a URL-encoded sentence that exceeds GA4's 100-character limit. **Both this and `report-error.ts` push to `dataLayer` and never call `gtag`, even when it exists** — GTM loads gtag.js for the container's Google tag, so `window.gtag` *is* present in production, and calling it pushes an `arguments` object that no GTM Custom Event trigger matches; the hit would reach GA4 while the Google Ads conversion tag stayed silent. Neither ever *creates* `dataLayer`, so a build with no container stays silent. **Console-side, not code:** each event needs a Custom Event trigger of the same name in the container, and `cta_location`/`cta_destination` stay invisible until registered under GA4 Admin → Custom definitions. See [docs/analytics.md](docs/analytics.md).

- **Error boundaries:** [app/error.tsx](app/error.tsx) catches anything below the root layout; [app/global-error.tsx](app/global-error.tsx) catches the layout itself and replaces the whole document. Both render [ErrorFallback](components/layout/ErrorFallback.tsx) — inline CSS and raw hex on purpose, since a failed CSS chunk is one of the things it exists to survive, so **the "never raw hex in components" rule does not apply to that file**. Both also call `reportBoundaryError` from [lib/report-error.ts](lib/report-error.ts), which sends a GA4 `exception` event carrying `translator`, `browser_lang`, `page_locale`, `error_digest` and `fatal`. `translator` is the one to watch: Edge's and Chrome's page translators swap our text nodes for their own elements, and React then throws on the next `removeChild`/`insertBefore` — a real crash source for Russian-speaking visitors on EN routes. The reporter never creates `dataLayer`, so dev and deploy previews send nothing, and it caps at three hits so a crash loop can't flood the property. **Custom parameters stay invisible in GA4 reports until registered under Admin → Custom definitions** — collection starts immediately, reporting does not.

## Accessibility (WCAG 2.1 AA — non-negotiable)

- 4.5:1 body text, 3:1 large text. Focus: `focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2`.
- Semantic HTML, one `<h1>` per page. Focus trap in modals, return focus on close.
- Skip link as first focusable element. Hero video: `muted loop playsInline preload="none"` + pause button — no `autoPlay`; it is started from script after window `load` (see [Performance](#performance)).

## Performance

Targets: LCP < 2.5s (`priority` + `<link rel="preload">` on hero poster), CLS < 0.1, INP < 200ms, first-load JS < 500 KB. The bundle target is not yet enforced in CI — eyeball it from `npm run build` output.

**The hero poster owns the first seconds of the connection** (Dec 2026). Two things used to compete with it on the home page:
- **Below-the-fold images preloaded ahead of it.** `RoomSlideshow` set `priority` on its first slide, and `priority` emits a `<link rel="preload">` in `<head>` — four room, dining and gallery photos were queued before the hero. No slideshow is above the fold, so it carries no `priority`; give `priority` only to an image visible on first paint.
- **The hero clip.** It is `preload="none"` with no `autoPlay`, and [HeroImage](components/sections/HeroImage.tsx) starts it after window `load`, then runs the warm-then-rewind reveal. The mobile clip is a 2-pass H.264 encode at 1 Mbps, 720×1280 (~1 MB, was 2.5 MB); re-encode a replacement the same way rather than dropping in a camera export.

Fonts are not a lever here: Inter and Cormorant Garamond are variable fonts, so each style is one file whatever weights `app/layout.tsx` lists.

## Git & Deploy

- Branches: `feat/`, `fix/`, `content/` + short description. Squash-merge to `main`.
- Commits: imperative, lowercase, ≤72 chars. E.g., `add spa treatment grid section`.
- Push to `main` → Netlify auto-deploys to `orlowsky.id` (30–90s); PRs get deploy-preview URLs.
- **Every change goes through a branch and a PR — never push to `main` directly.** `main` *is* production, so the deploy-preview URL on the PR is the only chance to see a change before guests do.
- **Netlify is the only automatic deploy.** [.github/workflows/deploy.yml](.github/workflows/deploy.yml) publishes a second full copy to GitHub Pages (built with `NEXT_PUBLIC_BASE_PATH=/DiscoveryHotel`) but is `workflow_dispatch` only, so it runs when someone asks for it and not on every push. It exists as a fallback if Netlify is down. The pages it serves still declare `orlowsky.id` as their canonical URL, which is what keeps the duplicate from competing in search — don't make that copy canonical to itself.
- Build config: [netlify.toml](netlify.toml) (`npm run build` → publish `out/`). Security headers (HSTS, CSP, X-Frame-Options) and long-cache headers for `_next/static`, `images/*`, `video/*` live there too.

## Content Editing

- All changes are JSON edits in `content/`. **Add type in `lib/types.ts` before adding JSON fields.**
- **Room rates are in rupiah, tax included, copied from GuestPro** (`secure.guestpro.net/odch`, lowest rate shown, rounded down to the thousand) — the same figure a guest sees in the engine, so no exchange rate to keep in step. Update `price` in both `content/rooms.json` and `content/home.json`. Both room components print `rooms.taxIncluded` from `locales/*.json` under every price, so a pre-tax figure here would be a false claim.
- **Offer prices are a discount or the inclusions, never a dollar rate** ("20% off the room rate", "Free upgrade, spa & dinner") — a dollar figure went stale against the engine's rupiah and promised reception a price it would not honour.
- Offers: set `"active": false` — never delete expired offers. An offer may carry a promo `code` (shown on the card and put into the WhatsApp text), an `id` (lets a blog post embed it) and a `link` (`PageLink`, rendered by `TextLink` under the description — the race offer points at its guide). The `id` only links post → offer; without `link` the card has no way back to the post, which is how the runner offer shipped.
- **Ratings in `content/reviews.json` are verified claims, not decoration.** Each aggregate carries a
  `verifiedOn` date, and `RatingSummary` publishes the *oldest* one across the four platforms as
  "Scores verified: <month> <year>" — so the stamp can never read fresher than the least-recently-checked
  figure. Only move a `verifiedOn` after actually opening that platform and reading the score and count
  off the page; bumping the date alone turns the word "verified" into a false claim. Counts drift **down**
  as well as up (platforms prune reviews — Booking went 140 → 135 between July and August 2026), so
  re-read both numbers rather than assuming they only grow. Tripadvisor 403s every automated request and
  needs a human. A `SessionStart` hook (`.claude/settings.json` → `scripts/check-rating-freshness.js`)
  flags the stamp when its month is no longer the current one; it never edits the file.
- New page: create page file (follow canonical pattern) → link it from the navbar or the footer's Explore / On the grounds lists → create sections → add JSON + types → verify with `tsc && build`. **A page nothing links to is reachable only from Google** — Location, Transfer, FAQ, Contact and Weddings sat like that from March to Nov 2026. A link from inside another page's content goes through `link` (`PageLink`: locale-agnostic `href` + `label`), rendered by [TextLink](components/common/TextLink.tsx) — the Location page's airport route and the Events wedding card use it.
- New blog post: see [Blog](#blog) — two Markdown files, no code.

## Blog

Posts live in `content/blog/<slug>.<en|ru>.md`: YAML frontmatter, validated by `blogFrontmatterSchema` in [lib/validation.ts](lib/validation.ts), then Markdown. Routes are `/blog/[slug]` and `/ru/blog/[slug]` (static, `dynamicParams = false`), plus the `/blog` and `/ru/blog` indexes. Everything is a Server Component — the Markdown is walked into elements at build by [ArticleBody](components/sections/ArticleBody.tsx), so no parser or post text ships as JS.

- **Writing.** `##` and `###` only (the title is the page's one `<h1>`); `##` headings become the "In this guide" list and get anchor ids in any script. A photo is an image alone in its own paragraph, `![alt](/images/….webp "optional caption")` — WebP under `/images/`, alt required, size read off the file by `webpSize` so nothing is typed by hand. Photos the hotel did not take carry their credit: as the image's caption in the body, and as `hero.credit` (shown on the hero photo) for the top photo. The hero is set two ways: below `lg` the photo sits under the navbar (square on phones, 16:10 on tablets, capped at 70svh) and melts into an espresso panel that carries the title; from `lg` it fills the hero, cropped from the left (`object-right`), with the title bottom right over a scrim measured at ≥4.7:1 for the breadcrumb. So pick a hero whose subject sits left of centre, or the title lands on it. Post-specific photos live in `public/images/blog/`, named `blog-<slug>-<descriptor>.webp`. For link previews give the post an `ogImage`: a 1200×630 JPEG crop of the hero (`blog-<slug>-og.jpg`) — not every messenger renders a WebP preview, WhatsApp being the one to worry about. Without it the WebP hero is used. Internal links are written locale-agnostic (`/spa`) and go through `LocalizedLink`, so the Russian post gets `/ru/spa`. A blockquote renders as a tinted tip box. A list written `- [ ] item` renders as a checklist — drawn boxes, not `<input>`s, which would announce "checkbox, not checked, dimmed" before every line — for packing lists and the like. Raw HTML, `#` headings and inline images fail the build on purpose.
- **Facts that age.** A post about someone else's event carries `factsChecked` (shown under the key facts). Only move it after re-reading the source — same rule as `verifiedOn` in reviews.
- **Event.** A post about a dated event sets `event:` (`start`, `end` as ISO dates, `place`), and the hero sets the dates large under the title — "12–13 / December 2026 / Candidasa, East Bali" — with a gold hairline between; Russian months come out in the genitive via `datePartsOf`. A one-day event shows one number. Without `event` the hero has the title alone.
- **Drafts.** `draft: true` builds the post locally and on deploy previews (with a banner and `noindex`) and leaves it out of Netlify's production build entirely — page, sitemap, `/blog` list and `ALL_ROUTES`. So a draft PR can be merged; flipping the flag is the publish step. Unresolved questions are written inline as `TO CONFIRM: …` (highlighted on previews); `lib/blog.ts` refuses to load a non-draft post that still has one.
- **Empty locale.** `output: "export"` fails on a dynamic route with no params, which is what production sees while every post is a draft. `postStaticParams` then returns the placeholder `NO_POSTS_SLUG`, whose page is a 404, and `scripts/prune-placeholder-posts.js` deletes it first thing in `postbuild` (before `fix-ru-lang.js`, which would fail on the RU error page). The empty `/blog` index is `noindex` and left out of the sitemap.
- **Routes.** `scripts/generate-image-manifest.js` expands `[slug]` from the files (same draft rule) and scans `.md` for images. A post missing from `ALL_ROUTES` would never get the Russian-reader redirect or a working language switch.
- **Blocks in the prose.** A paragraph that is exactly `[[name]]` places a page-supplied block; an unknown name fails the build. `[[offer]]` → [ArticleOffer](components/sections/ArticleOffer.tsx) for the frontmatter's `offer: <id>` (an entry in `content/home.json` offers with that optional `id`); it is drawn as a race bib — the `code` set large as the bib number (slashed zeros), pin holes, and a perforated tear-off holding the details and the button — uses the same `offerEnquiryText` as the card, and renders nothing once the offer is `active: false`. Prose that mentions the offer still needs editing by hand when it ends. `[[distance]]` → [ArticleDistance](components/sections/ArticleDistance.tsx) from the `distance:` frontmatter: two points, travel times, an optional map link. It is a diagram, not a map — it makes no claim about direction or scale — so only put measured times in it. `[[races]]` → [ArticleRaces](components/sections/ArticleRaces.tsx) from `races:` (`currency`, then per distance `km`, `name`, `day`, `start`, `climb`, `cutoff`, `entry.local`/`entry.foreign`): an espresso band with each distance's climbing drawn **to scale** as gold contour rules, so the columns step down from the hilliest race — only published climbs belong there. Numbers stay numbers in the frontmatter and are formatted per locale by `formatPostNumber` (2,350 / 2350; 1 090 000 with no-break spaces). It is the one edge-to-edge block: `Article` passes `bleed={["races"]}` and `ArticleBody` renders bleed slots *between* runs of the text column instead of inside one, so the band spans the page without `100vw` (which counts the scrollbar and scrolls sideways on desktops with classic scrollbars). `[[schedule]]` → [ArticleSchedule](components/sections/ArticleSchedule.tsx) from `schedule:` (per day an ISO `date` and `items` of `time`, `what`, optional `key: true` for race starts, set in bold): a timeline with the day numbers in the rail, weekday and month formatted from the date. Days must be in order; `lib/blog.ts` refuses a post whose text uses `[[distance]]`, `[[races]]` or `[[schedule]]` without the frontmatter for it. A test checks that the EN and RU twins carry the same race facts (dates, distances, climbs, fees, times).
- **CTA.** A post with a live offer can set `cta:` (heading, subtext, band `button`, short `floating` label). While the offer is active, `postCta` in [lib/blog-meta.ts](lib/blog-meta.ts) points both the foot-of-page band ([PostCtaBand](components/sections/PostCtaBand.tsx) → `BookingCta` with the code between subtext and button, tracked as `blog_band`) and the floating mobile pill (`InnerPageLayout`'s `bookingCta` → `BookingBar`'s `cta`) at the offer's WhatsApp enquiry. When the offer is switched off, `postCta` returns null and both fall back to the generic "Book Stay" band and the engine — no edit to the post. Keep `floating` under 26 characters, and put a `\n` at the natural break (`"Book with\n15% Off"`): `BookNowButton` sets a label with `\n` on two lines on every phone (below `sm`) at the same 44px height, and on one line from `sm`, so the pill stays small and centred and never reaches the WhatsApp mark. Shifting the pill off-centre below a width (it then looked different from phone to phone) and a full-row bar were both tried and rejected.
- **Headings.** Blog `h1`/`h2` are Cormorant at **600** (`font-semibold`) — the h1 because it is a title on a photo (see [Typography](#typography--spacing)), the `h2`s heavier than the 500 section headings elsewhere — chosen for long-form reading, where section headings have to stand out from a lot of body text. 600 is the heaviest weight of the shared `--font-serif` instance in [app/layout.tsx](app/layout.tsx). 700 is loaded only as a separate instance, `--font-serif-bold` — not preloaded, upright for the navbar/drawer wordmark and ExperienceTile, italic for the home hero's "Cottages & Villas" — because adding it to the shared instance would preload both styles on every page (~44 KB). Unpreloaded, each face is fetched only where used: the upright one on every page (the wordmark), the italic one on the home page only. Reach for 700 through `font-[family-name:var(--font-serif-bold)]`, not `font-serif font-bold`. The shared CTA band keeps the site's 500.
- **Reading layout.** Text column `max-w-[42rem]` (624px of text) with an 18px body from `md` (16px on phones): ~70 characters a line, measured — `max-w-3xl` at 17px gave 82. `###` is Inter 20px so it stands clear of the body. Paragraphs, list items and the FAQ use `text-pretty`. A Markdown table renders twice — cards below `sm`, the table from `sm` — and only one is displayed, so assistive tech reads it once. Photos are edge to edge on phones and from `sm` step out of the column to 64rem with negative margins (`calc(50% - min(32rem, 50vw - 1.5rem))`), captions staying on the text column. Display numerals — the hero dates, race distances, climbs, schedule days — use `lining-nums`: Cormorant's default figures are old-style, which suit running text but read as "I2–I3" and "5o" set large. Posts pass `hideFloatingWhileScrollingDown` to `InnerPageLayout`: below `lg`, `BookingBar` and `WhatsAppButton` step aside while the reader scrolls down and return on any scroll up ([useHideWhileReading](lib/use-hide-while-reading.ts)); deliberately not on a pause, which is when people read.
- **FAQ.** Rendered by `Article` as native `<details name="post-faq">` cards: one open at a time, no JavaScript, answers kept in the HTML (search engines and find-in-page see them). Don't port the /faq page's `useState` + `AnimatePresence` accordion here — it unmounts closed answers and animates height.
- **Key facts.** `keyFacts` is the box under the hero: label/value rows plus any number of `links` (registration, official site, socials).
- **SEO.** Title and description come from the frontmatter (`metaTitle` carries the brand once — `check-titles.js`). hreflang is emitted only when the same slug exists in both languages; a lone post has a canonical and nothing else. Sitemap entries use each post's own `updated` date, not `LAST_CONTENT_UPDATE`. JSON-LD is `BlogPosting` + breadcrumbs, plus `FAQPage` when the post has `faq` — Google ended FAQ rich results in May 2026, so that earns nothing visible in Google; it stays for other readers of the markup. **Never add `Event` markup for an event the hotel does not organise** — Google ties event results to the organiser's page and ticket link.
- **Linking in.** `RelatedPosts` on `/location` and `/experiences` shows posts tagged `east-bali`; the footer's Explore list links `/blog`. Not in the main navbar until there are enough posts to justify it.

## Guest Reviews

`/reviews` and `/ru/reviews` show real reviews from `content/guest-reviews.json`, copied by hand from the hotel's public Google, Booking.com and Agoda listings (Tripadvisor blocks automated access — copy by hand). Rules:

- **Word for word.** Passages are never edited, merged or tidied — typos stay — and are cut only at a sentence end; they render joined by " … ", so every cut is visible. `copiedOn` is the date the text was checked against the live listing.
- **Only `text[language]` is the guest's.** `en` and `ru` must both exist; any version not in the review's own language is our translation and the card labels it ("Translated from Russian") with the original behind a native `<details>`. The schema refuses a translation whose title/passages/disliked shape differs from the original.
- **Representative, not a highlight reel.** The wall mirrors each platform's own spread of scores (checked Dec 2026 over all 110 Booking.com and 225 Google reviews: roughly two-thirds top marks, a quarter good-with-caveats, the rest critical), so it carries the beach-works, breakfast and maintenance complaints in about that share. Adding only praise skews it; the note under the wall tells readers the critical ones exist.
- **Theme quotes** (`themes.items`) must be substrings of their review's text in both languages — the schema enforces it, so the band can only repeat what is on the wall.
- **Dates:** Booking.com/Agoda give the month of stay (`date: YYYY-MM`, `dateKind: stay`). Google shows only "a year ago", which spans two years — set a `YYYY` only when it is certain, otherwise leave the date out.
- **"Read on …" links** go to the listing URL from `content/reviews.json` aggregates, so the scores band and the cards cannot disagree.
- **No review structured data**, and no `aggregateRating` on the Hotel entity: Google's review-snippet guidelines forbid marking up ratings or reviews taken from other sites, and breaking them can bring a manual action. The site-wide `aggregateRating` was removed for this reason (Nov 2026).
- **The home page's scrolling strip reads the same file** through `getStripReviews` in [lib/guest-reviews.ts](lib/guest-reviews.ts): each card shows the platform's own score on its own scale, the passages joined by " … ", and the translation label. It used to carry 51 quotes of its own in `content/reviews.json` (now aggregates only) that matched no listing — all 5 stars, one praising a "private beach" the hotel does not have — so it has no content of its own any more and cannot drift from the wall. It links to `/reviews`.

## Environment Variables

- `NEXT_PUBLIC_WHATSAPP_NUMBER` (required) — used in all WhatsApp links, read via `process.env.NEXT_PUBLIC_WHATSAPP_NUMBER`. This is the single source of truth for the number; do not hardcode it elsewhere.
- **There is no GA4 environment variable.** Every tag is owned by the GTM container (`GTM-KHDV2SW2`) in [components/layout/GoogleTagManager.tsx](components/layout/GoogleTagManager.tsx), which renders only in production builds so dev and deploy previews stay out of the data. A direct `gtag.js` mount used to sit beside it behind `NEXT_PUBLIC_GA_MEASUREMENT_ID`; it was removed in Sept 2026 because two GA4 configurations on one page double-count page views, and because code that prefers `window.gtag` bypasses GTM's triggers entirely — see [docs/analytics.md](docs/analytics.md). Adding another Google/analytics origin means widening `script-src`/`connect-src` in [netlify.toml](netlify.toml), by exact host — no `*.google.*` wildcards. It already allows `*.google-analytics.com`, the Google Ads hosts (`www.googleadservices.com`, `googleads.g.doubleclick.net`, `td.doubleclick.net` and the collect hosts) and Yandex Metrica (`mc.yandex.ru`, `mc.yandex.com`, `yastatic.net`), which GTM loads as a Custom HTML tag.
- **Google Tag Manager has no env var.** Container `GTM-KHDV2SW2` is hardcoded in
  [components/layout/GoogleTagManager.tsx](components/layout/GoogleTagManager.tsx) — a container ID
  ships in every page, so it is not a secret. What the component gates on is Netlify's build-time
  `CONTEXT`: deploy previews and branch deploys render nothing, so only `orlowsky.id` feeds the
  container. The two halves (`GoogleTagManagerHead` in `<head>`, `GoogleTagManagerNoScript` first in
  `<body>`) are mounted in [app/layout.tsx](app/layout.tsx), which `/ru` nests inside — one mount
  covers both locales. **A tag added inside the GTM UI that calls a new origin is blocked by the CSP
  in [netlify.toml](netlify.toml) until that origin is added there**; GTM cannot widen a response
  header, and the failure looks like a tag that silently never fires. GTM **Preview /
  Tag Assistant** needs its own origins in that CSP (`tagmanager.google.com` in
  `script-src` + `style-src`, `www.google.com` in `connect-src`, `data:` in `font-src`)
  — without them Tag Assistant reports "0 Google tags found" and times out even though
  the container is installed correctly. Note that ad-blocking browsers (Brave's Shields,
  uBlock) block `googletagmanager.com` outright, so verify in a clean Chrome profile
  before concluding the site is at fault.
- `GOOGLE_SITE_VERIFICATION` (optional) — Search Console HTML-tag token, emitted via `metadata.verification.google`. Not `NEXT_PUBLIC_`; it is build-time only. Safe to drop once DNS TXT verification is in place.
- Never put secrets in `NEXT_PUBLIC_` — they're inlined into client JS.

## Common Mistakes

- Don't put logic (`useState`/`useEffect`/conditionals) in page files — move to section components.
- Don't add `"use client"` to fix type errors — fix the types instead.
- Don't nest `<section>` elements — sections are siblings within `<main>`.
- Don't skip `alt` attributes or use non-descriptive text.
