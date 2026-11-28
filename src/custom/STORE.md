# OFFSIDE JERSEYS — store notes (`src/custom/`)

Football shirts, Palestine. Traffic: mobile, from Instagram ads.
Concept **"Matchday"**: the site feels like walking into a stadium on match day. Dark, sporty and alive, but fast and simple to buy from.

## Identity

| Token | Hex | Use |
|---|---|---|
| `--pitch-black` | `#07080B` | page background (site is dark) |
| `--surface` / `--surface-2` | `#11141A` / `#181C24` | raised panels, inputs |
| `--navy` | `#0F2346` | logo navy: surfaces/cards only, never small text on black |
| `--signal-yellow` | `#FEE300` | primary, focus ring, LED text |
| `--kick-orange` | `#EF6B20` | accent, sale, stock hints |
| `--chalk` | `#F4F1EA` | text, pitch lines |
| `--grey-1/2/3` | `#C9C3B8` `#A39D92` `#8C867C` | secondary text |

- Signature gradient: yellow → orange (`--ofs-gradient`, `.ofs-gradient-bg`, `.ofs-gradient-text`). Used for primary buttons, progress and highlights.
- Tailwind names: `bg-pitch`, `bg-surface`, `bg-navy`, `text-signal`, `text-kick`, `text-chalk`, `text-grey1..3`, `bg-grass`.
- **Contrast (WCAG):**
  - On pitch-black: chalk 17.8, yellow 15.5, orange 6.5, grey1 11.4, grey2 7.4, grey3 5.6.
  - On navy: grey3 is only 4.3, so **never use grey3 on navy**.
  - Black on yellow is 15.5; black on orange is 6.5. Buttons use black ink on the gradient.
- The colors were not re-sampled from the logo file (it wasn't in `public/custom/` yet). Re-check once it is.

**Fonts** (`fonts.ts`, next/font):
- Changa 700/800, arabic + latin → `--ofs-font-head`, class `.font-head`.
- Anton 400, latin, not preloaded → `--ofs-font-num`, class `.font-num`.
- Body: IBM Plex Sans Arabic (admin setting, unchanged).

**Motifs** (`brand.tsx`, `theme.css`):
- `<Ring>`: the two-piece yellow/orange ring, the centre circle.
- `<PitchLines draw>`: chalk markings drawn with stroke-dashoffset, ≤ 1.15 s.
- `.ofs-stripes` / `.ofs-divider`: diagonal kit stripes, mirrored in RTL.
- CSS film grain: inline SVG noise on `body::before`, opacity 0.07.

## How the dark theme works
- The dark palette applies only under `html:has([data-offside])`. The OFFSIDE header renders that marker, so the **admin panel stays light**.
- Core store pages (cart, checkout, product page…) use Tailwind neutrals. `theme.css` **inverts the neutral scale** (50 = darkest, 900 = chalk) and remaps the red/green/amber status tints. No core code changes are needed.
- `bg-white` maps to `--surface`, while `text-white` stays white (lightbox, WhatsApp button).
- Light fills with `text-white` (`bg-primary`, `bg-accent`, `bg-neutral-700..900`) get black ink.
- Primary (`--store-primary`) is forced to yellow and accent to orange on the storefront. The colors in admin → Look & colors don't affect this store's front.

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
  - The order is: the admin logo URL, then `LOGO_FILE` (`public/custom/…`), then the built-in ring + "OFFSIDE JERSEYS" wordmark.
  - `LOGO_FILE` is `null` until the file is added.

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
- Content: versions, info pages, contact and social links, the logo, COD, the exchange window (`settings.exchangeDays`, linking to the exchange page) and delivery (links to the delivery page).

## Settings to check in admin
- **Size assistant:** `show_size_assistant` is currently **on** in the DB, but the brief says off. Turn it off in Settings → Look & colors.
- **Favicon:**
  - Set the favicon URL to `https://<your-domain>/custom/favicon.svg`.
  - The settings field only accepts absolute URLs. See "Needs Base".

## Needs Base (core) — not done here
1. **Favicon / og:image from `public/custom/`:** let `faviconUrl` accept a site path (`/custom/favicon.svg`), and add a site-wide default og:image (setting or `public/custom/og.png`) in `[locale]/layout.tsx` metadata.
2. **Shipping zones in slot props:** the footer and the home trust strip need zone names and prices. Today only `minDeliveryFee` reaches HomePage, and nothing reaches the Footer.
3. **Product counts per category:** the version cards should show counts. `CategoryNode` and `HomeCategory` have none.
