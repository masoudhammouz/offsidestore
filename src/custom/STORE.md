# OFFSIDE JERSEYS — store notes (`src/custom/`)

Football shirts, Palestine. Traffic: mobile, from Instagram ads.
Concept **"Matchday, calm"** (redesign of 2026-11-29): the same identity (logo ring, yellow/orange, Changa headings, version badges), with the noise removed so the shirts and prices come first. Light **and** dark mode.

## Principles
- Fewer elements, more whitespace, one accent at a time.
- The yellow→orange gradient is **only** on primary buttons (`.btn-primary`, core `button.bg-primary`).
- Text on yellow or orange is always navy.
- Every component uses the theme tokens below; no hard-coded colors. The only exceptions are brand constants that don't change with the theme: the ring, the flag, the version badge fills, the navy toast button, and the green line-up pitch.
- Motion: only the add-to-cart ball + toast, hover states and fades. Everything is ≤ 250 ms except the toast (300 ms) and the ball (720 ms).

## Theme (light / dark)
- **Base** puts `data-theme="light|dark"` on `<html>` for storefront pages only, never on `/admin`. It reads the `theme` cookie while the toggle is on; "system" is resolved before first paint (see PROMPT.md §7).
- **OFFSIDE settings** (admin → Settings → Look & colors): default **Follow the visitor's device**, toggle **on**. Set in the DB on 2026-11-29.
- `theme.css` scopes every element rule to `html[data-theme]`, so the admin is never touched. The `[data-offside]` marker and the `:has()` scoping are gone.

| Token (Tailwind) | Light | Dark | Use |
|---|---|---|---|
| `page` | `#F7F6F2` | `#0B0D12` | page background |
| `surface` | `#FFFFFF` | `#121826` | header sheets, inputs, footer |
| `card` | `#FFFFFF` | `#161E2E` | cards |
| `fg` | `#0E2346` (logo navy) | `#F4F1EA` | text |
| `muted` | `#5B6477` | `#A7A39A` | secondary text |
| `line` | `#E6E3DC` | `#232C3E` | borders |
| `plate` | `#ECEBE6` (light grey) | `#1B2539` (dark navy) | plain surface behind product photos |
| `kick-ink` | **`#B5470C`** | `#F16A21` | orange **text** |
| `link` | navy | yellow | small text links |
| `signal` / `kick` / `navy` | `#FFE300` / `#F16A21` / `#0E2346` | same | fills only |

- **Orange text on light:** `#F16A21` is 2.9:1 and the brief's `#C24E0F` is 4.42:1 (just under AA). `#B5470C` is 5.0:1 on the page and 5.4:1 on white.
- **Contrast (checked):**
  - Light: fg 14.4, muted 5.5 (4.9 on the plate), neutral-400 `#687082` 4.6.
  - Dark: fg 17.2, muted 7.7 (6.6 on cards), orange 6.3, yellow 15.0.
  - Navy on yellow 12.1, on orange 5.1, on kids blue 5.7, on track grey 6.2.
- **Core pages** (cart, checkout, product) use Tailwind neutrals. Each palette remaps the neutral scale: navy-tinted in light, inverted in dark (plus dark status tints).
  - `text-primary` maps to `link`, `text-accent` to `kick-ink`, and `border-primary` to navy in light.
  - White text on yellow/orange fills becomes navy.
- **ECONOMY badge:** `var(--ofs-economy)`, navy in light and chalk in dark. A chalk badge would vanish on the light page.
- **Focus ring:** navy in light, yellow in dark.

## Typography
- Changa 700 (one weight) for headings, badges and the buttons' label. Everything else is IBM Plex (the admin setting).
- **Anton was dropped:** prices are bold Plex, and the back print uses Changa. That's one font download fewer.

## Removed in the calm redesign
Match clock and scroll progress line · grain · diagonal stripes · huge faint numbers · gradient card borders · 3D tilt + shine · English micro-labels over Arabic titles (TEAM SHEET, NEW SIGNINGS…) · LED marquee · pitch-line drawing · hero glow/parallax/float · footer tunnel + FULL TIME · waving flag · scroll-driven entrances · the "Player or Fan?" home section (now a sheet on product pages) · banners and best sellers on the home page.
Files deleted: `home/PlayerOrFan.tsx`, `home/hero-client.tsx`, `price.ts`, `public/custom/compare/*`.

## Header & announcement bar
- **Announcement bar:** thin, `surface` background, muted text.
  - It shows one message at a time, fading to the next every 4 s, and pauses on hover.
  - Screen readers get the full list once, in an `sr-only` list. The rotating line is `aria-hidden`.
- **Header:**
  - Sticky with a solid `page` background, 56 px tall.
  - Contents: menu, logo (the emblem; the wordmark shows from 400 px), desktop version links with teams on hover, then the theme toggle, search, account (sm+) and cart.
- **Menu** (side sheet at every width): versions (badge, name, price), all products, sale, teams (quiet outlined chips per version), account, track, and the **language switch**. Focus moves in, Escape closes it, and body scroll is locked.

## Home page (max 6 sections, fixed order)
| # | Section | Admin switch | Notes |
|---|---|---|---|
| 1 | Hero | hero | Ring (90 s turn, static with reduced motion) holding the hero image or the logo emblem · title · one subtitle line · one primary button + one text link. About 50svh at 360×800 |
| — | Countdown | countdown | Only when set and in the future, right after the hero |
| 2 | Versions | categories | 5 compact cards: badge, name, price. Horizontal scroll on phones, 5 columns on desktop. No count |
| 3 | Pick your team | categories | Same strip, 56 px circles, the version sheet for teams in several versions |
| 4 | Today's line-up | featured | 2/4-column product grid (≤ 8): featured, else best sellers (never the newest, which section 5 shows) |
| 5 | Latest | new | Product grid + "View all" |
| 6 | Trust strip | trust-bar | 3 icons + text in one row: COD · delivery from the cheapest zone · exchange window |

- **Pitch layout:** the 4-3-3 pitch is an option, admin → Settings → Look & colors → **Store options** → "Today's line-up as a pitch". It's off by default and declared in `options.ts`, through the Base hook.
- **Hero LCP:** the image is preloaded with a srcset and `fetchPriority=high`, and is never faded in.

## Product card
- **Image:** on `plate` (4:5).
- **Badge:** a small version badge on the top-start corner.
- **Name:** 2 lines max.
- **Price:** bold, in `kick-ink` on sale, with the old price struck through next to it.
- **Players:** one quiet line, "Pedri, Yamal +2" ("No name" is left out).
- **Stock states:**
  - Sold out: a simple overlay label.
  - Last pieces: a small text tag on the image.
- **Hover:** the second image fades in (200 ms).

## Category header
- Badge + parent link, the name (h1), the team image or initials, and a short 3 px accent line. The accent is the admin color, then the team color, then the version color.
- Below it: the count, the version price and the "also in" links.
- Filters stay CSS-only through Base's `[data-filter-chip]` / `[data-listing-toolbar]` hooks. Checked chips are yellow + navy, and the toolbar is sticky on mobile.

## Product page
- **Pickers:**
  - Player: a "team sheet" with a number circle and the name.
  - Size: buttons. A size that's out of stock for the chosen player is struck through and disabled.
  - The selected state is solid `fg` (no gradient).
- **«شو الفرق بين لاعب وجمهور؟» / "What's the difference?":** on player and fan products. It opens a small sheet with the comparison table, prices and tip (`compare.ts`).
  - Focus goes to Close, Escape closes the sheet, and focus returns to the link.
- **«شوف طباعة ظهرك» / "Preview your print":**
  - A `<details>` block, closed on phones and opened from 1024 px.
  - It has a smaller shirt (96–112 px). It shows the ENGLISH player value (`parsePlayer`), arched name + number, in Changa.
  - To use a real back photo, set that image's alt text to "back".
- **Stock hint:** styled through Base's `[data-stock-hint]` (`kick-ink`), no longer by recolouring `--color-amber-600`.

## Footer, 404, empty cart, loader, add to cart
- **Footer:** `surface`, with the logo, tagline, policies (COD, exchange days, delivery zones), versions, info pages, contact and social.
- **404:** inside the store layout (Base). It shows the flag, a muted 404, «تسلّل! الصفحة مش موجودة», a primary button and a text link. The duplicate logo block is gone.
- **Empty cart:** the flag, the title, a primary button and quiet version chips.
- **Loader:** the spinning ring.
- **Add to cart:** the ball arc (Web Animations, transform/opacity) with the cart bounce, and a yellow toast with navy text (4.5 s, pauses on hover/focus).
  - Reduced motion: the toast only.

## Data mappings (`config.ts`, the one place)
| Parent slug | Badge | Fill / ink | Price label |
|---|---|---|---|
| `player-version` | PLAYER | yellow / navy | 120₪ |
| `fan-version` | FAN | orange / navy | 100₪ |
| `economy` | ECONOMY | navy·chalk by theme | 80₪ |
| `kids` | KIDS | `#7F9CD6` / navy | none |
| `tracks` | TRACK | `#A8A39A` / navy | none |

- `versionOfProduct(p)` gives the version from the parent or own category. `versionOfSlug(slug)` also understands team slugs (`player-version-barcelona`).
- **Teams:**
  - `teamKey` = the child slug minus the parent prefix. `groupTeams(tree)` merges a team across versions; teams in more versions come first.
  - Team color: the admin accent, then `TEAM_COLORS`, then a stable fallback.
  - `readableOn()` darkens a kit color until its initials pass 4.5:1.
- **Player attribute** `player`: `parsePlayer("Lamine Yamal 10")` → `LAMINE YAMAL` / `10`. "No name" / «بدون اسم» means a plain shirt.
- **Logo:** the admin logo URL when set, else `LOGO_MARK` + the HTML wordmark (`fg` + `kick-ink`, so it reads in both themes).
  - `scripts/custom/brand-assets.mjs` regenerates the emblem, favicon and og.png.
- **Policy text:** `policy.ts` (`exchangeText`, `zonesText`).

## Verification (2026-11-29, production build, real store data)
- `typecheck`, `lint` and `build` are clean.
- **Sweep: 6 pages** (home, version, team, product, cart, unknown URL) **× 360/1440 × ar/en × light/dark = 48 loads.**
  - For each load: no horizontal overflow, exactly one h1, no console errors or HTTP ≥ 400, every `<img>` has alt, the toggle is present.
  - The cookie theme wins over an opposite OS setting.
  - `data-theme` is already set at DOMContentLoaded on every page except the 404 (see Needs Base 1).
- **Toggle:** clicked on each page, it flips the theme and the cookie and survives a reload. With no cookie, "system" follows the OS before first paint. The admin has no `data-theme`.
- **Lighthouse mobile** (simulated slow 4G, local `next start`, median of 3):

| Page | Before perf | After perf | LCP before → after | CLS after | A11y light / dark |
|---|---|---|---|---|---|
| /ar (home) | 85 | **92** | 4.3 → 3.2 s | 0 | 100 / 100 |
| /ar/c/player-version | 86 | **87** | 4.1 → 3.7 s | 0 | 100 / 100 (team page) |
| /ar/products/… | 84 | 75–80 | 4.2 → 3.0–4.0 s | 0 | 100 / 100 |

- **Product page:** total blocking time varied 72–593 ms over 8 runs (perf 73–89). The main-thread profile matches before: the same framework chunk, and less style/layout. This is machine noise rather than new code; re-measure on real hardware / Vercel.
- **Dark accessibility:** run with `Cookie: theme=dark`. Home ar/en, team, product and cart all score 100.

## Settings to check in admin
- **Size assistant:** `show_size_assistant` is **on** in the DB, but the brief says off. Turn it off in Look & colors.
- **Favicon:** `/custom/favicon.png`. **Default share image:** `/custom/og.png`. Set `NEXT_PUBLIC_SITE_URL` to the real domain.
- **Home:**
  - Pick up to 8 featured products.
  - Set the hero image (a cut-out shirt on transparent PNG looks best on the plate).
  - Set a countdown to show it.
- Real product photos on a transparent or plain background will show the `plate` color. The current seed images are opaque placeholders.

## Needs Base (core)
1. **404s render on the client.** `notFound()` pages arrive as Next's empty error shell (`<html id="__next_error__">`) and the whole 404 is rendered by JS: no server HTML, and no `lang`/`dir` until hydration.
   - It's pre-existing and happens with or without the theme reads.
   - Base `918d033` makes the theme correct there (ThemeSync), but the page is blank until JS runs.
   - Worth finding why the store not-found boundary isn't server-rendered (e.g. the `[...rest]` catch-all, metadata streaming).
2. **Fonts:** core still loads IBM Plex 400/500/700. A 2-weight option would trim the Arabic pages further.
3. **TeamStrip-style sheets** return focus via `document.activeElement` (pre-existing in this store's `home/TeamStrip.tsx`). Safari doesn't focus buttons on click, so prefer an opener ref, as `ProductHeroExtras` now does.
4. **Not pushed:** Base `f8de7a0` (light/dark, store options, one h1) and `918d033` (ThemeSync) are committed locally and merged into OFFSIDE.

## Done in Base (pulled)
- Light/dark mode: `theme` cookie, a settings default + toggle, the `ThemeToggle` slot (also passed to Header as `themeToggle`), the system script + ThemeSync, `dark:` following `data-theme`, and no theme on the admin.
- Store options hook (`src/custom/options.ts` → Look & colors).
- Default home always has exactly one h1.
- Earlier:
  - The 404 inside the store layout.
  - The `[data-stock-hint]` hook.
  - Unknown URLs → store 404.
  - Fonts via next/font.
  - Admin on phones.
  - `zones` / `exchangeDays` / `productCount` / `categoryTree` on slots.
  - Favicon / og paths.
