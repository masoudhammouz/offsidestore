# OFFSIDE JERSEYS — store notes (`src/custom/`)

Football shirts, Palestine. Traffic: mobile, from Instagram ads.
Concept **"Matchday"**: the site feels like walking into a stadium on match day. Dark, sporty and alive, but fast and simple to buy from.

## Identity

| Token | Hex | Use |
|---|---|---|
| `--pitch-black` | `#07080B` | page background (site is dark) |
| `--surface` / `--surface-2` | `#11141A` / `#181C24` | raised panels, inputs |
| `--navy` | `#0E2346` | logo navy: surfaces/cards only, never small text on black |
| `--signal-yellow` | `#FFE300` | primary, focus ring, LED text |
| `--kick-orange` | `#F16A21` | accent, sale, stock hints |
| `--chalk` | `#F4F1EA` | text, pitch lines |
| `--grey-1/2/3` | `#C9C3B8` `#A39D92` `#8C867C` | secondary text |

- Signature gradient: yellow → orange (`--ofs-gradient`, `.ofs-gradient-bg`, `.ofs-gradient-text`). Used for primary buttons, progress and highlights.
- Tailwind names: `bg-pitch`, `bg-surface`, `bg-navy`, `text-signal`, `text-kick`, `text-chalk`, `text-grey1..3`, `bg-grass`.
- **Contrast (WCAG):**
  - On pitch-black: chalk 17.8, yellow 15.5, orange 6.5, grey1 11.4, grey2 7.4, grey3 5.6.
  - On navy: grey3 is only 4.3, so **never use grey3 on navy**.
  - Black on yellow is 15.5; black on orange is 6.5. Buttons use black ink on the gradient.
- Yellow, orange and navy were **sampled from `logo.png`**: the average of opaque pixels in each color cluster. The brief's values were within 1–2 units.

**Logo** (`public/custom/logo.png`, transparent, 1081×1080):
- The logo is a four-quarter ring (yellow top-left/bottom-right, orange top-right/bottom-left, split at 12/3/6/9 o'clock), a navy ball on a hanger, and the wordmark "OFFSIDE JERSEYS" (navy + orange).
- The logo's navy parts read at only about 1.2:1 on the black site. So:
  - On dark, the site shows `logo-mark.png` (ring + ball; the white panels and ring carry it) plus an HTML wordmark in chalk + orange.
  - The full logo appears only on a light card, in `og.png`.
- `scripts/custom/brand-assets.mjs` regenerates `logo-mark.png` (192 px), `logo-mark-96.png` (header/footer), `logo-mark-640.webp` (hero fallback), `favicon.png` (96 px) and `og.png` (1200×630; the logo on a chalk card, centred so square crops on WhatsApp/Instagram keep it).

**Fonts** (`fonts.ts`, next/font):
- Changa 700/800, arabic + latin → `--ofs-font-head`, class `.font-head`.
- Anton 400, latin, not preloaded → `--ofs-font-num`, class `.font-num`.
- Body: IBM Plex Sans Arabic (admin setting, unchanged).

**Motifs** (`brand.tsx`, `theme.css`):
- `<Ring>`: the logo's four-quarter ring, the centre circle (loader, hero, decoration).
- `<PitchLines draw>`: chalk markings drawn with stroke-dashoffset, ≤ 1.15 s.
- `.ofs-stripes` / `.ofs-divider`: diagonal kit stripes, mirrored in RTL.
- CSS film grain: inline SVG noise on `body::before`, opacity 0.07.

## How the dark theme works
- The dark palette applies only under `html:has([data-offside])`. The OFFSIDE header renders that marker, so the **admin panel stays light**.
- Core store pages (cart, checkout, product page…) use Tailwind neutrals. `theme.css` **inverts the neutral scale** (50 = darkest, 900 = chalk) and remaps the red/green/amber status tints. No core code changes are needed.
- `bg-white` maps to `--surface`, while `text-white` stays white (lightbox, WhatsApp button).
- Light fills with `text-white` (`bg-primary`, `bg-accent`, `bg-neutral-700..900`) get black ink.
- Primary (`--store-primary`) is forced to yellow and accent to orange on the storefront. The colors in admin → Look & colors don't affect this store's front.
- **Rule: nothing in `theme.css` may affect `/admin`.** Every element or global selector is under `html:has([data-offside])`, including the reduced-motion reset. The only exceptions are `:root` custom properties and `.ofs-*` / `.font-head` / `.font-num` classes, which admin markup never uses. Checked on 2026-11-29: in the admin at 390 px with touch, `elementFromPoint` on every image button hits the button itself.

## Data mappings (`config.ts`, the one place)

| Parent slug | Badge | Color | Card number | Price label |
|---|---|---|---|---|
| `player-version` | PLAYER | yellow | 10 | 120₪ |
| `fan-version` | FAN | orange | 12 (the 12th man) | 100₪ |
| `economy` | ECONOMY | chalk | 08 | 80₪ |
| `kids` | KIDS | light navy `#7F9CD6` | 06 | none |
| `tracks` | TRACK | grey `#A8A39A` | 90 | none |

- `versionOfProduct(p)`: the product's parent category (for team shirts) or its own category (kids and tracks have no team children).
- **Teams:**
  - The team key is the child slug minus the parent prefix (`economy-barcelona` → `barcelona`).
  - `groupTeams(tree)` merges a team across versions. Teams in more versions come first.
- **Team colors:**
  - The order is: the category's admin accent color, then `TEAM_COLORS` (plain kit colors, no crests), then a stable fallback.
  - Team images come only from category images the owner uploads. The fallback is the accent color plus initials.
- **Player attribute** `player`:
  - `parsePlayer("Lamine Yamal 10")` → `LAMINE YAMAL` / `10`.
  - "No name" / «بدون اسم» means a plain shirt.
- **Logo:**
  - The order is: the admin logo URL (when set), else `LOGO_MARK` plus the HTML wordmark.
  - `LOGO_FILE` = the full lockup, used on light surfaces only.
- **Policy text** (`policy.ts`):
  - `exchangeText(days)` reads the `exchangeDays` prop, with proper Arabic plurals.
  - `zonesText(zones)` uses the `zones` prop.

## Header & announcement bar (phase 1)
- **LED board:**
  - A CSS marquee with two copies for a seamless loop, reversed in RTL.
  - Hover or keyboard focus pauses it.
  - Reduced motion: the marquee is hidden, and the messages swap statically every 5 s (`LedRotator`).
- **Header:**
  - Sticky. Transparent on home until 24 px of scroll, then solid with a 12 px blur.
  - Home detection runs during SSR (`usePathname`), so there's no flash.
- **Match clock:**
  - Home only. Scroll progress maps to 0'–90', with "HT" at 45' and "FT" at the end.
  - A yellow→orange progress line sits under the header.
  - One passive listener plus rAF. It writes to the DOM directly, with no re-render per frame.
- **The bench** (mobile menu):
  - A side sheet that slides from the inline-start edge.
  - The 5 versions are big colored cards (Player spans two columns), followed by the team list with version chips that link to each version.
  - Focus moves to the close button, Escape closes it, and body scroll is locked.
- **Language switch:** a compact AR/EN pill in the header (sm+), in the bench and in the footer.

## Footer
- Players' tunnel: a navy → black gradient, a stripe divider, faint pitch lines, and a «FULL TIME» whistle line.
- Content: versions, info pages, contact and social links, the logo, COD, the exchange window (the `exchangeDays` prop, linking to the exchange page) and delivery (the `zones` prop with prices, linking to the delivery page).

## Home page (phase 2)
`HomePage.tsx` and `home/*`. The order is fixed by the brief. The admin's section switches still turn sections off:

| # | Section | Admin switch | Data |
|---|---|---|---|
| 1 | Kickoff hero | hero | `hero` (title, subtitle, image, 2 buttons) |
| 2 | Pick your team | categories | `categoryTree` → `groupTeams` |
| 3 | Versions | categories | `categoryTree` + `productCount` + config prices |
| 4 | Today's line-up | featured | `featured` |
| 5 | Countdown scoreboard | countdown | `countdown` (hidden when not set or past) |
| 6 | Player or fan? | — | `compare.ts`; shown when both versions exist |
| 7 | Latest drops | new | `newArrivals` |
| 8 | Trust strip | trust-bar | `zones`, `exchangeDays` |

Banners (after the hero) and "Most wanted" (best sellers, after latest drops) show only when they're enabled and have content.

**Fallbacks:**
- Hero:
  - Title «البس فريقك» / "Wear Your Club".
  - Buttons «تسوّق الآن» → /shop and «اختار فريقك» → #teams.
  - The subtitle falls back to the tagline, then to a COD/delivery line.
  - With no image, the logo emblem floats inside the hero.
- The line-up uses featured products, else best sellers, else new arrivals.

**Decisions:**
- **Hero LCP:**
  - The image is preloaded through `react-dom` `preload()` with a srcset and `fetchPriority=high`, and is never faded in from 0.
  - The rotating ring is a separate element.
  - The pitch lines draw in ≤ 1.15 s.
  - Parallax runs only with a fine pointer, at ≥ 1024 px, without reduced motion, through CSS variables (no re-render).
- **Teams:**
  - Native scroll-snap, plus mouse drag-to-scroll; a drag never triggers a click.
  - A team in one version is a link. A team in several opens a dialog sheet (focus moves in, Escape closes, focus returns).
  - Kids and tracks have no team children, so they don't appear here; they're in Versions.
- **Line-up on mobile = vertical pitch (goal to goal), not a carousel:**
  - The whole line-up stays visible at once, which is the point of the idea.
  - Four players per row still fit at 360 px (56 px shirts).
  - A carousel would hide most of the team and lose the formation.
  - From lg up, the pitch turns landscape and attacks toward the reading direction (`inset-inline-start`, so RTL mirrors).
  - The formation adapts to the count (11 → 4-3-3, 8 → 3-3-1, …), and the first product leads the attack.
- **Scoreboard:** ticks once a second by writing text into the digit cells. React doesn't re-render. It hides itself at zero.
- **Player or fan:**
  - A real `<input type=range>` over the images, so drag, tap, keyboard and screen readers all work.
  - The player image is clipped from the inline-start side (RTL-aware).
  - The points sit in a `<table>`.
  - Placeholder fabric textures live in `public/custom/compare/*.svg`. To use real close-ups, swap the paths in `compare.ts`.
- **Entrance motion:** CSS scroll-driven animation (`animation-timeline: view()`), with zero JS. Browsers without support show the sections as they are, and reduced motion turns it off.
- **Checked at 360 px (ar) and 1440 px (en):** no horizontal overflow (scrollWidth = viewport). Header: solid after scrolling, clock running, progress line filling from the inline-start side.

## Product card & category page (phase 3)
**ProductCard** ("player card"):
- **Layout:**
  - A 1 px gradient frame (`.ofs-card`) around a dark card.
  - The image sits on a navy panel with faint kit stripes (they show behind cut-out shirts and while loading).
  - Images use the Cloudinary srcset, with fixed width/height and an aspect of 4/5, so there's no layout shift.
- **Price:**
  - It sits in the top-start corner as a big Anton "rating", taken from `pricing` as given. `price.ts` only splits it into number + symbol for display.
  - On sale: the new price shows in orange, the old one small and struck through, plus the sale badge (core's `badge` text).
- **Version badge:** top-end, from `versionOfProduct`. It's the parent category, or the category itself for kids/tracks.
- **Player chips:**
  - In-stock values of the `player` attribute: the first 3, then "+N".
  - "No name" is hidden unless it's the only value, in which case it shows as «بدون اسم».
- **Stock states:**
  - Sold out: the image is greyed out, with a slanted «نفدت / SOLD OUT» stamp.
  - Low stock: an orange «آخر القطع» pill.
- **Hover (desktop):**
  - CSS only, so there's no JS per card: a light 3D tilt (mirrored in RTL) plus a passing shine.
  - Only on `(hover:hover) and (pointer:fine)` without reduced motion.
- **Detail:** `dir="ltr"` goes only on the number spans. On the positioned box it would flip `start-0` to the left in Arabic.

**CategoryHeader:**
- **Accent color:**
  - Order: the admin accent, then the team color (`TEAM_COLORS`), then the version color.
  - It's used as a gradient (`color-mix` with black), with stripes and a bottom rail.
- **Content:** a huge name, the team image or the initials circle, the version badge, a link to the parent version, the product count (`productCount`), and the version price label.
- **Contrast:** secondary text is chalk/80, so it stays readable on light team colors.
- **Also in:** on team pages, the same team in the other versions, as chips with badge, name and price. They come from `categoryTree` (Base), matched by team key, and only visible categories are linked.

**Filters ("tactical chips"):**
- CSS only in `theme.css`. The core `Listing` logic is untouched.
- It uses Base's data hooks `[data-filter-chip]` and `[data-listing-toolbar]`.
- Chips are squared Changa labels with a gradient when checked, and legends are Anton in yellow.
- On mobile, the toolbar (Filters · count · sort) sticks under the header.

## Product page (phase 4)
**VariantPicker:**
- **Player → team sheet:**
  - A grid of buttons, each with a numbered circle (Anton) and the name, parsed from the localized label.
  - "No name" shows "—".
  - Players unavailable with the current size are faded and struck through, but still selectable. Disabling them could trap the user after picking a size first.
- **Size:** big Anton buttons. A size out of stock for the chosen player is struck through and `disabled`, with an aria-label "… sold out".
- **Other attributes:** simple chips or swatches.
- **Size help:**
  - The guide shows only if the category has a size chart (none yet).
  - "Find my size" shows only when core passes it, which happens only when the setting is on.
- Each group is a `role=group` labelled with the attribute name and the current choice, or «اختار» (choose) in orange.

**ProductHeroExtras → «اطبع ظهرك» (back print):**
- **The print:**
  - It uses the ENGLISH value of the selected player: `parsePlayer("Lamine Yamal 10")` → LAMINE YAMAL / 10.
  - The name is uppercase in Anton, arched on a `textPath`, and auto-sized to its length. It sits above a big number.
  - "No name" gives a clean back. With no player chosen yet, a prompt shows.
- **Shirt:**
  - If a product image's alt text contains back / ظهر / خلف, that image is used, clipped to the shirt shape with a chalk print on top. **To use a real back photo, set that image's alt text to "back".**
  - Otherwise an SVG silhouette tinted with the team color (`teamColor`, from the category slug). Ink is black or chalk for contrast.
- **Updates and accessibility:**
  - It updates instantly, with a small pop-in (`.ofs-print`, keyed on the player).
  - The caption is `aria-live`, and the SVG has a matching aria-label.
- **Fonts:** Anton now loads `latin-ext` too (MODRIĆ, CUBARSÍ…). The browser fetches it only when such a glyph appears.

**Kept from core:**
- **Stock hint:** core shows «باقي N قطع بس» when the variant has ≤ `lowStockThreshold` (3). It's recolored kick-orange via `--color-amber-600` (the only use of that color), so there's no duplicate hint in the slot.
- **Description, delivery zones and the exchange policy:** they stay in core's details blocks. The description and delivery are open by default.
- **Headings:** store page `h1`s use the heading font (Changa).

## Feedback & states (phase 5)
- **AddToCartFeedback:**
  - **Ball:**
    - A small ball flies along a quadratic-Bézier arc from the pressed button (or the product image) to `[data-cart-icon]`, spinning and shrinking. It uses the Web Animations API, transform + opacity only, and `pointer-events: none`.
    - When it lands, the cart icon bounces.
  - **Toast:** yellow, «GOOOL! انضاف للسلة ⚽» / "GOAL! Added to cart ⚽", with «كمّل تسوّق» (close) and «روح للسلة» (go to cart).
    - It closes itself after 4.5 s, and the timer pauses while it's hovered or focused.
    - The buttons are 44 px tall.
  - **Reduced motion:** the toast only.
- **EmptyCart:** a raised linesman's flag (yellow/orange checks, gently waving), «تسلّل! سلتك فاضية», a button to /shop and chips for the five versions.
- **NotFound:**
  - The flag over drawn pitch lines, a big 404, «تسلّل! الصفحة مش موجودة», and buttons for home and all shirts.
  - Core renders it outside the store layout (no header), so the slot carries `data-offside` itself to get the dark palette.
  - Unknown URLs like `/ar/xyz` need Base's `[locale]/[...rest]` catch-all (Base commit `78e89b3`) to reach this slot.

**Motion polish:**
- **Timings:** UI transitions 0.15–0.35 s on `cubic-bezier(.2,.8,.2,1)`, entrances 0.25–0.35 s, the hero draw ≤ 1.15 s, and the ball 0.72 s.
- **Scroll:** passive listeners + rAF, writing to the DOM directly. Entrances use scroll-driven CSS.
- **Grain:** it no longer uses `mix-blend-mode`. Blending a fixed full-screen layer re-composited the page on every scroll frame.
- **Taps:** every decorative layer (`.ofs-stripes`, `.ofs-divider`, `.ofs-hero-glow`, `.ofs-card-s## Audit (phase 6, 2026-11-29)
Production build (`next start`), real store data, read-only except for one test order.

**Static checks:** `typecheck`, `lint` and `build` are clean (0 errors, 0 warnings).

**Sweep: 9 pages × 360 / 768 / 1440 px × ar / en = 54 loads.**
- Pages: home, version, team, product, cart, checkout, exchange page, track, unknown URL.
- Each page is scrolled through (lazy images and reveals load) and checked for:
  - horizontal overflow: none;
  - CLS: max 0.004;
  - `<img>` without dimensions or alt: none;
  - heading count: exactly one `h1` per page;
  - console errors or HTTP ≥ 400: none;
  - the first 8 Tab stops all show a visible focus ring.

**Admin on a phone (390 px):** dashboard, orders, products, settings and an order page.
- No overflow, and the storefront theme never applies (white body, no `[data-offside]`).
- Product images: every button is ≥ 44 px, pending → ✓ feedback, and the order survives a reload (tested on Base data).

**Test order (real flow, 390 px):**
- Barcelona Home 25/26 · Pedri 8 / S → cart → checkout → order **#100001** (₪50 + ₪20 delivery = ₪70 cash on delivery).
- Stock went 5 → 4. The order was cancelled through admin → Change status, and stock went back 4 → 5.
- What stays in the DB: the cancelled order, its history and stock movements, the guest customer «OFFSIDE TEST ORDER (cancel)» / 0599000000, and 2 notifications. No emails were sent (`RESEND_API_KEY` is empty).

**Lighthouse (mobile, simulated slow 4G, local production server):**

| Page | Perf | A11y | LCP | CLS |
|---|---|---|---|---|
| /en (home) | 90–91 | 100 | 3.3–3.5 s | 0–0.003 |
| /ar (home) | 90 | 100 | 3.3 s | 0.002 |
| /ar/c/player-version | 81–84 | 100 | 3.6–4.0 s | 0 |
| /ar/c/player-version-barcelona | ~79–82 | 100 | 4.1 s | 0 |
| /ar/products/… | ~82 | 100 | 4.1 s | 0 |

- **Accessibility fixes from the audit:**
  - Card titles are no longer `h3` (heading order).
  - `readableOn()` darkens kit colors whose initials fell short of 4.5:1 (Portugal, AC Milan reds hit 4.31).
- **Performance fixes:**
  - Cloudinary `preconnect`. React sends it as an HTTP `Link` header, together with the hero preload.
  - Right-sized emblems (96 px PNG, 640 px WebP).
  - Changa reduced to one weight (700).
  - Grain without `mix-blend-mode`.
  - Changa stays **preloaded**: turning the preload off raised CLS to 0.05–0.08 and didn't improve LCP.
- **What's left on category/product pages:**
  - The images are small (6–10 KiB), so they aren't the problem.
  - Fonts are: about 300 KiB, 9–13 files per Arabic page. Most come from core IBM Plex (400/500/700, every subset), plus the render-blocking CSS (about 160 ms).
  - These are core items; see below. Expect real devices on 4G with a CDN (Vercel) to do better than this local simulation.

## Needs Base (core)
1. **Push Base `78e89b3`** (unknown URLs → store 404 via a `[locale]/[...rest]` catch-all). It's committed locally and already merged into OFFSIDE.
2. **Fonts:**
   - `globals.css` loads IBM Plex Sans Arabic (and Cairo/Tajawal) through @fontsource, with every weight and subset.
   - Moving the chosen family to `next/font` would give only arabic + latin, preloaded, with a size-adjusted fallback. That should help Arabic pages most (~150–250 KiB less on first load).
3. **Render-blocking CSS:** try Next's `experimental.inlineCss` (or trim the Tailwind bundle). Lighthouse estimates 0.6–1.8 s of savings on throttled mobile.
4. **Admin, other screens:**
   - Other admin forms (variants, stocktake, orders) still use plain server-action forms with small controls and no pending state.
   - A shared submit button with pending and ✓/⚠ feedback, plus ≥ 44 px controls, would bring them in line with the new images manager.
5. **404 inside the store layout:**
   - `[locale]/not-found` renders without the store header and footer, so OFFSIDE adds `data-offside` itself.
   - A store-group not-found (or passing the store chrome) would give the 404 the normal header/footer. Also give it a "404" `<title>`.
6. **Stock hint hook:**
   - The product page "only N left" text has no hook. OFFSIDE recolors it through `--color-amber-600`.
   - A `data-stock-hint` attribute, or a slot, would be cleaner.
7. **Base's default product card** uses `h3` titles. That breaks heading order on Base's own category pages (h1 → h3).

egoryHeader, plus the `data-listing-toolbar` / `data-filter-chip` hooks.

## Settings to check in admin
- **Size assistant:** `show_size_assistant` is currently **on** in the DB, but the brief says off. Turn it off in Settings → Look & colors.
- **Favicon:** set it to `/custom/favicon.png`.
- **Default share image:** set it to `/custom/og.png`. Paths resolve against `NEXT_PUBLIC_SITE_URL`, so set that to the real domain.
- **Home page:**
  - Pick up to 11 featured products for the line-up.
  - Set the hero image (a cut-out shirt on a transparent PNG looks best inside the ring).
  - Set a countdown to show the scoreboard.

## Done in Base (pulled)
- Favicon and og:image accept site paths, and there's a default og:image setting.
- `zones` and `exchangeDays` reach the Footer and HomePage.
- `productCount` on categories.
- `categoryTree` on HomePage.
