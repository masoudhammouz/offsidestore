# OFFSIDE JERSEYS — store notes (`src/custom/`)

**Status: stable v1.0** (2026-11-30, git tag `v1.0-stable`). Stable mode rules: top of `CLAUDE.md`.

**Pending (owner):**
- Real product photos (the seed images are placeholders; transparent or plain backgrounds show the `plate` color).
- Measured fan-chart numbers: chart B (fan-version + economy) uses estimates. Edit in admin → category → "Size chart & size assistant".
- WhatsApp number in admin → Settings. Until it is set, the size assistant's "ask us on WhatsApp" button stays hidden.

Football shirts, Palestine. Traffic: mobile, from Instagram ads.
Concept **"Matchday, calm"** (2026-11-29, round 2): the original Matchday concept (stadium on match day: pitch lines, logo ring, match clock, dressing room, line-up on the pitch, LED board, players' tunnel) brought back from git history, but calmer and easier on the eyes. Light **and** dark mode, with light as finished as dark.
Round 1 had removed too much; round 2 restored the motifs from `dd4940b` and toned them down.

## Calm rules (apply everywhere)
- At most **one** moving or decorative element per screen section. Nothing loops except the logo ring (90 s turn) and the LED marquee.
  - The hero pitch lines draw **once** (~1.5 s).
  - The match clock and progress line only follow the scroll.
- **Accents:** yellow/orange only for prices, the primary button, active states and one highlight per section.
  - Everything else is neutral, including "View all" links (`text-fg`, underlined).
  - The yellow→orange gradient is only on primary buttons.
  - Text on yellow or orange is always navy.
- **Spacing:** sections are 64 px apart on phones and 96 px on desktop (`SECTION` in `home/ui.tsx`: `py-8 lg:py-12`). One card radius (`rounded-card`) and the theme surfaces everywhere.
- **Eyebrows** (MATCHDAY, DRESSING ROOM, TEAM SHEET, LINE-UP · 4-3-3, NEW SIGNINGS, PLAYER vs FAN): English mode only, as small muted text. Never above an Arabic title.
- **Still removed:** grain, stripes behind product images, gradient card borders, 3D tilt/shine.
- **Colors:** every component uses the theme tokens below. The only exceptions are brand constants: the ring, the flag, the version badge fills, the navy toast button, and the white rim on pitch shirts.
- **Motion:** hovers and fades are ≤ 250 ms. Toast 300 ms, ball 720 ms, line draw ~1.5 s once.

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

## Header & announcement bar
- **LED board:** a slow marquee, half the old speed (~10 s per message, min 36 s per loop). It's thin (28 px), with muted text on `surface` and a faint dot matrix.
  - Two copies loop seamlessly, reversed in RTL, and hover/focus pauses it.
  - Reduced motion: no marquee; one message at a time, fading every 4 s (`Rotator`).
  - Screen readers get the messages once (`sr-only` list).
- **Header:**
  - Sticky with a solid `page` background, 56 px tall. Nothing in it moves except the clock text.
  - Contents: menu, logo, desktop version links, then the **match clock** (home only), the **theme toggle**, search, account (sm+) and cart.
- **Match clock** (home only): a small muted pill. Scroll maps to 0'→90', with HT at 45' and FT at the end. Passive listener + rAF, writing to the DOM directly.
- **Progress line** (home only): 2 px yellow→orange at 55% opacity under the header, filling from the inline-start side.
- **Menu** (side sheet at every width): versions, all products, sale, teams (quiet chips), account, track and the language switch.

## Home page (fixed order)
| Section | Admin switch | Notes |
|---|---|---|
| Hero | hero | Chalk pitch lines draw once (~1.5 s, 7% opacity, theme text color) · the logo ring turns slowly (90 s) around the hero image, or around the logo's own ball (`logo-ball-480/640.webp`, the emblem without its ring) · MATCHDAY eyebrow (en) · title · one subtitle line · one primary button + one text link. ~57svh at 360×800 |
| Countdown | countdown | Only when set and in the future |
| Versions | categories | Dressing-room boards: colored top rail + two pegs, the big faint shirt number at **6%** (drawn by CSS `::after` from `data-num`, so it isn't text for contrast checks or screen readers), badge, name, price, product count. More padding |
| Pick your team | categories | Strip of 56 px circles; the version sheet for teams in several versions |
| **Today's line-up** | featured | **The main featured section: the 4-3-3 pitch, ON by default** (store option "pitch-layout"; off = grid). Muted grass (dark green `#12301F` / soft green `#DDE8D9`), thin chalk lines at 22%. Bigger shirts (68 px / 96 px desktop), price only; the name shows on hover / keyboard focus and is the link's accessible name. Featured, else best sellers |
| Latest drops | new | Product grid + "View all" |
| Player or fan? | — | The drag slider (restored), near the end; when both versions exist. The yellow handle is the section's one highlight. Product pages keep the "What's the difference?" sheet |
| Trust strip | trust-bar | 3 icons + text in one row |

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
- **Footer:** the players' tunnel, subtle: a faint navy tint fading into the page (`.ofs-tunnel`), then a quiet whistle line «صافرة النهاية» / FULL TIME in muted text and a thank-you line. Below that: logo, tagline, policies, versions, info pages, contact and social.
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
| `economy` | ECO PLAYER («نسخة لاعب اقتصادية» / Economy player version: player design, cut closer to fan) | navy·chalk by theme | 80₪ |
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

## Verification
**Round 2 (2026-11-29):**
- `typecheck`, `lint` and `build` are clean.
- Sweep of 48 loads: 6 pages × 360/1440 × ar/en × light/dark, the home page included.
  - No overflow, one h1, no console errors, toggle present.
  - The theme is set at first paint (except the 404, see Needs Base 1). The toggle works on every page.
- **Lighthouse mobile, home, 3 runs each:**
  - /ar: perf 84/88/90 (**median 88**), a11y 100, LCP 3.1 s, CLS 0.
  - /en: perf 88/93/89 (**median 89**), a11y 100, LCP 3.1 s, CLS 0.
  - Blocking time varies 56–388 ms run to run; the long task is React hydration (the framework chunk).
- **Fixes found while measuring:**
  - The faint board numbers failed axe contrast even though `aria-hidden`, so they're now CSS content.
  - The hero emblem got a 480 px copy (it was the LCP).
  - Pitch shirts use a width `srcset` (they loaded 320 px images for 68 px circles).
  - `brand-assets.mjs` now masks before resizing (sharp resizes first otherwise).

**Round 1 (calm v1), for reference:** home 85 → 92, category 86 → 87, product 84 → 75–80 (noisy). Accessibility 100 in light and dark.

## Settings to check in admin
- **Size assistant:** `show_size_assistant` is **on** (owner's decision, 2026-11-30, with the size charts applied). Switch: Look & colors.
- **Favicon:** `/custom/favicon.png`. **Default share image:** `/custom/og.png`. Set `NEXT_PUBLIC_SITE_URL` to the real domain.
- **Home:**
  - Pick up to 11 featured products (the 4-3-3 pitch shows 11).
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
4. **Live site showed no theme toggle (fixed in Base `a3f4551`, needs a push):**
   - Vercel's data cache outlives deployments, and `getSettings()` used the fixed key `["settings"]`.
   - So the live site kept a Settings object cached **before** the new columns: `themeDefault`/`themeToggle` were missing, which falls back to light with no toggle. The DB itself is right (system + toggle on).
   - Now every `unstable_cache` key includes `CACHE_VERSION` (`m<migration count>`), so each schema change starts fresh caches.
   - Until that's deployed, pressing **Save** in admin → Settings on the live site clears the cache at once.
   - Lesson: change settings through the admin, not SQL. SQL skips `invalidate("settings")`.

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

## Seasons (collections, 2026-11-30)
- Base collections, used as seasons: `season-26-27`, `season-25-26`, `season-24-25`, `world-cup-2026`, then `retro` («كلاسيك» / Retro, the Ronaldinho shirt). Filter label «الموسم» / Season (admin → Collections).
- Assigned by `scripts/custom/assign-seasons.ts` (`--dry-run` / `--apply`, re-runnable): season in the name → that season; `-wc` → World Cup 2026; else the source sheet; owner decisions in `OWNER` (tracksuits and the Real Madrid black kids shirt: no season). New products: pick the season on the product form.
- Economy = «نسخة لاعب اقتصادية» / Economy player version (badge ECO PLAYER): player-version design, cut closer to the fan version. Names end with that label; `scripts/custom/fix-economy.ts` (already applied) holds the wording. The «نسخة مصر» rows are `morocco-home-wc-economy` / `egypt-home-wc-economy` (old slugs are gone, no redirect).

## Size assistant «شو مقاسي؟» (2026-11-30)
- `SizeAssistant.tsx` (slot): bottom sheet on phones, popover beside the product info on desktop. Height / weight steppers (weight hidden on height-only kids charts), fit as 3 chips (signal yellow when on), the answer as a big navy size badge + alternative, then the chart (collapsible; opens expanded from «الجدول»).
- `VariantPicker.tsx`: «شو مقاسي؟» pill + «الجدول» link next to the sizes; under the sizes «مقاسك حسب قياساتك: L · غيّر» once a profile is saved.
- Charts: `scripts/custom/size-charts.ts` (A player-version, B fan-version + economy, C/D per kids product by its sizes; tracksuits none) — applied 2026-11-30; re-applying needs `--apply --force` and overwrites admin edits. Edit in admin: category → "Size chart & size assistant", or product → "Product size chart (optional)".

## Sleeve «الكم» (نص كم / كم طويل, 2026-11-30)
- Base feature (`src/lib/sleeve.ts`): attribute code `sleeve`, first value «نص كم» = default. Every existing product is short sleeve with no tags; nothing changes until the owner adds long sleeves.
- Admin → product → «أضف نسخة كم طويل»: tags the variants «نص كم» and creates the same players × sizes in «كم طويل» with stock 0 (then add stock in inventory). Undo («تراجع: شيل الكم الطويل») only while the long ones have no stock, orders or purchases.
- `VariantPicker.tsx`: «الكم» sits between the player and the size, two buttons with a short / long sleeve shirt icon; short is preselected. Only on products that have long sleeves.
- `ProductHeroExtras.tsx`: the back-print shirt switches to long sleeves (`SHIRT_LONG`) when «كم طويل» is selected.
- `ProductCard.tsx`: «كم طويل متوفر» under the players when a long-sleeve variant is in stock.
- Listings: Base's «الكم» chip row (`?sleeve=short|long`) uses the same classes as the season row, so it matches without extra CSS. It only shows when a listed product has long sleeves.
- The size assistant uses the same chart for both sleeves.
