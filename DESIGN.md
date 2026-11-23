---
name: Paciga
description: "Near-black monochrome web for a Slovak funeral and stonemasonry family business. Graphite canvas, warm off-white as the only voice, wide-set Archivo, real photography under dark scrims."
colors:
  canvas: "#0c0d0f"
  canvas-alt: "#0f1013"
  surface: "#16181c"
  surface-raised: "#191b1e"
  hairline: "rgba(245,245,245,0.08)"
  ink: "#f5f5f5"
  ink-strong: "#ffffff"
  ink-muted: "rgba(245,245,245,0.68)"
  ink-dim: "rgba(245,245,245,0.50)"
  accent: "#f5f5f5"
  accent-soft: "rgba(245,245,245,0.55)"
  accent-ghost: "rgba(245,245,245,0.18)"
  on-accent: "#0c0d0f"
  light-canvas: "#f9f9f9"
  light-parchment: "#f1f0ee"
typography:
  display:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(36.8px, 5.89vw, 81px)"
    fontWeight: 660
    lineHeight: 1.08
    letterSpacing: "0.018em"
    fontVariation: "'wdth' 110"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(30px, 4.4vw, 54px)"
    fontWeight: 640
    lineHeight: 1.08
    letterSpacing: "0.018em"
    fontVariation: "'wdth' 110"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 640
    lineHeight: 1.08
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 110"
  quote:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(30px, 3.9vw, 52px)"
    fontWeight: 500
    lineHeight: 1.28
    letterSpacing: "0.002em"
  stat:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(28px, 3.2vw, 42px)"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tnum"
    fontVariation: "'wdth' 110"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "19.8px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.22em"
  micro:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    letterSpacing: "0.2em"
rounded:
  field: "6px"
  card: "18px"
  card-lg: "20px"
  media: "22px"
  pill: "999px"
  circle: "50%"
spacing:
  gutter: "24px"
  grid-gap: "22px"
  card-padding: "26px"
  section-head: "60px"
  section-y: "clamp(100px, 14vh, 170px)"
  container: "1240px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "16px 30px"
  button-primary-hover:
    backgroundColor: "{colors.ink-strong}"
    textColor: "{colors.on-accent}"
  button-primary-lg:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "20px 38px"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "14px 26px"
  nav-cta:
    backgroundColor: "transparent"
    textColor: "{colors.accent}"
    rounded: "{rounded.pill}"
    padding: "9px 16px"
  situ-chip:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "15px 26px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-padding}"
  card-hover:
    backgroundColor: "{colors.surface-raised}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "14px 16px"
  memoriam-portrait:
    textColor: "{colors.accent-soft}"
    rounded: "{rounded.circle}"
    size: "84px"
  callpill:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "13px 20px"
---

# Design System: Paciga

## Overview

**Creative North Star: "Tichá sieň" (The Quiet Hall)**

The site is a dark, still room with one soft light in it. Order is shown, never announced. A visitor in grief should feel that someone competent has already tidied the space before they arrived. Nothing moves for its own sake, nothing is colored for emphasis, and every surface is a slightly different shade of the same graphite.

The canvas is graphite (#0c0d0f), never black. Warm off-white (#f5f5f5) is the only voice: text, accent, buttons and rules all use it at different strengths. Depth comes from one fixed field of soft light behind all sections (`.pagelight`), from hairline borders, and from real photography sunk under dark scrims. Type is Archivo set wide (width axis 110) at large sizes, with Playfair Display reserved for pull quotes only.

Density is low on public pages. Sections breathe with 100 to 170 px of vertical padding. The phone number is treated as primary UI, never as footer text. The historical accent was gold; it was deliberately replaced by white, and the CSS variables keep the `--gold` naming as legacy.

**Key Characteristics:**
- Monochrome graphite and off-white, no hue anywhere.
- One continuous light field instead of per-section backgrounds.
- Wide-set Archivo headings, pills for every action.
- Real photos under dark gradients, desaturated at rest.
- Slow, restrained motion; one pulsing dot marks NON STOP.

## Colors

A single-voice monochrome: one graphite family for surfaces and one off-white channel (`--fg-rgb: 245 245 245`) from which every text tint and hairline is derived.

### Primary
- **Candle White** (#f5f5f5): the accent. Primary buttons, eyebrows, the 72 px header rule, focus borders, situation chips, the call pill. Also the main text color. Pure white (#ffffff) appears only as the hover state of this color.

### Neutral
- **Hall Graphite** (#0c0d0f): page canvas, scrims over photos, text on white buttons.
- **Hall Graphite Alt** (#0f1013): legacy alternate tone; alternating sections now use a 1.3 % white wash (`rgb(245 245 245 / 0.013)`) over the light field instead of an opaque fill.
- **Stone Panel** (#16181c): cards, inputs, popovers.
- **Stone Panel Raised** (#191b1e): card hover.
- **Hairline** (8 % white): every border and divider.
- **Muted Ink** (68 % white): leads and paragraphs.
- **Dim Ink** (50 % white): dates, addresses, hours, micro-labels.
- **Ghost** (18 % white): ghosted quote marks and decorative marks.

### Named Rules
**The Contrast Floor Rule.** Muted and dim ink stay at 0.68 and 0.50. They were raised from 0.55 and 0.35 on 22. 8. 2026 because dim text measured 3.0:1 against panels; 0.50 gives 4.6:1 on the lightest panel. Never lower them.

**The Re-declare Rule.** Sections on photography (`.subhero`, `.album-band`, `.fleetband`) re-declare every derived token locally. Any new derived token added to `:root` must be added there too.

**The No Hue Rule.** If something needs emphasis, use white, size or space. Never a color. Pure #000000 never appears.

## Typography

**Display Font:** Archivo variable (with system-ui, -apple-system, Segoe UI), self-hosted, Central European subset, width axis 62.5 to 125.
**Quote Font:** Playfair Display (with Georgia), self-hosted, weights 400 to 500, pull quotes only.

**Character:** Archivo set wide reads calm and architectural, like lettering cut in stone. Playfair appears only where a human voice is quoted, as the one editorial contrast.

### Hierarchy
- **Display** (660, clamp(36.8px, 5.89vw, 81px), 1.08, max 13ch): homepage hero headline, revealed line by line through masks. Sub-page heroes use 680 at clamp(35px, 5.15vw, 69.9px), line height 1.05.
- **Headline** (640, clamp(30px, 4.4vw, 54px), 1.08): section headings.
- **Title** (640, 20 to 24px): card and step headings.
- **Quote** (Playfair 500, clamp(30px, 3.9vw, 52px), 1.28): quote sections; words reveal one by one on scroll.
- **Stat** (600, clamp(28px, 3.2vw, 42px), tabular numerals): counters on About and homepage.
- **Body** (400, 19.8px, 1.6): base text size for an older audience. Leads run 46 to 54ch in muted ink.
- **Label** (600, 12px, 0.22em, uppercase): eyebrows above headings, in accent.
- **Micro** (600, 11px, 0.2em, uppercase): dim captions, month headers, callbar label.

### Named Rules
**The Wide Heading Rule.** Every h1, h2 and h3 carries width 110. Width 125 is for oversized single numbers only.

**The One Serif Rule.** Playfair Display is for quotes. Never headings, never UI.

## Layout

A centered container of min(1240px, 100% − 48px). Grids use a 22 px gap; cards pad 26 px. Section headers (eyebrow, headline, rule) sit 60 px above content. Vertical section padding is clamp(100px, 14vh, 170px); hero, quote and CTA bands go up to 190 to 200 px.

Main breakpoints are 900 px (navigation and grid collapse) and 560 px (single column, tighter type). Touch targets are at least 44 px; mobile text never drops below 14 px.

Where a photo band meets the next section, the band fades to full scrim and the next section carries `data-seam`, a gradient the height of its top padding, so no hard edge appears.

## Elevation & Depth

Flat by default, lit from behind. Depth comes from tonal steps of graphite, hairline borders and one fixed light field (two large, soft radial gradients at 3 to 6 % white) that shows through transparent sections. Shadows appear only as response: a white glow under a hovered primary button, a dark drop under floating elements.

### Shadow Vocabulary
- **Accent glow** (`0 14px 40px rgb(245 245 245 / 0.25)`): primary button hover.
- **Float** (`0 8px 28px rgba(0,0,0,0.45)`): the floating call pill.
- **Focus ring** (`0 0 0 3px rgb(245 245 245 / 0.22)`): text fields on focus, with an accent border.
- **Nav edge** (`0 1px 0 var(--line)`): the bottom edge of the solid navigation.

### Named Rules
**The One Light Rule.** There is one fixed light field for the whole page. Sections never paint their own glow or texture; film grain was removed for degrading everything beneath it.

## Shapes

Soft, generous corners on containers and full pills on every action. Cards are 18 px (20 px on larger panels), media frames 22 px, text fields 6 px. Buttons, chips, badges and the call pill are always 999 px pills. Memoriam portraits and status dots are circles. All borders are 1 px hairlines from the white-alpha family.

## Components

### Buttons
- **Shape:** full pill (999px).
- **Primary:** off-white fill, graphite text, weight 650, 15 px, padding 16px 30px; large variant 17 px, 20px 38px.
- **Hover:** lifts 2 px, fill turns pure white, accent glow appears. Transform eases on cubic-bezier(0.2, 0.7, 0.2, 1) over 0.35 s.
- **Line (secondary):** transparent with a 28 % white border, off-white text, weight 600, padding 14px 26px.
- **Text link:** muted text whose 1 px underline grows left to right on hover over 0.4 s.

### Chips
- **Situation chips** (help-center pattern on Information for the bereaved): off-white pills, 15.5 px weight 650, under a micro-label question; each jumps to its step (steps keep 90 px scroll margin).
- **News tags:** small uppercase tracked pills categorizing articles (Rada, Novinka, Spolupráca).

### Cards / Containers
- **Corner Style:** 18 px.
- **Background:** Stone Panel; Stone Panel Raised on hover.
- **Shadow Strategy:** none at rest (see Elevation).
- **Border:** hairline; brightens to 35 to 45 % white on hover while the card lifts 5 to 6 px.
- **Photo variant:** cover photo at 0.32 to 0.35 opacity under a dark top-to-bottom gradient; on hover the photo rises to 0.55 and scales 1.05.
- **Internal Padding:** 26 px.

### Inputs / Fields
- **Style:** Stone Panel fill, hairline border, 6 px radius, 16 px text, padding 14px 16px.
- **Focus:** border turns accent with a 3 px soft white ring.

### Navigation
- **Style:** fixed, solid graphite bar with a hairline bottom edge on every page. Pohrebné služby opens a mega menu of all 15 services. The phone sits as an outlined pill (nav CTA, 13 px weight 650).
- **Mobile:** a full-viewport drawer. Never put backdrop-filter, transform or filter on the nav; it turns the bar into the drawer's containing block and clips the menu.

### Call bar and call pill (signature)
The phone follows the visitor. On long help pages a fixed bottom bar slides in after about 500 px of scroll: dark glass (90 % graphite, 12 px blur), micro-label on the left, large wide-set number on the right. Elsewhere a floating off-white pill with a pulsing dot sits bottom right, hidden from tab order until shown.

### Memoriam card (signature)
Centered card with an 84 px circular portrait ringed by a hairline, or initials on a dark radial gradient when no photo exists. Name in title size, dates tracked in dim ink, funeral line at 12.5 px. Cards group under tracked month headers.

### NON STOP dot (signature)
An 8 px white dot with a pulsing ring (2.2 s loop). It is the only looping ornament and marks round-the-clock availability.

### Light pages (Šperky)
The jewelry page runs light: canvas #f9f9f9, equal to the studio photo background so product shots blend in; alternate tiles in parchment #f1f0ee; story and CTA tiles in Stone Panel. Tiles run edge to edge with zero gap, so the surface change is the divider. Navigation and footer stay dark. Actions remain monochrome pills in graphite.

### Admin
The admin (/admin) shares these tokens through Tailwind theme aliases and shadcn components scoped to `[data-ui21]`. It is denser and functional: same graphite surfaces, hairlines and off-white primary, without hero type, light field or scroll motion.

## Do's and Don'ts

### Do:
- **Do** keep emphasis in white, size and space; graphite #0c0d0f is the darkest value.
- **Do** keep body text at 19.8 px and muted/dim ink at 0.68/0.50 for contrast.
- **Do** make phone numbers large (22 to 42 px, wide weight) and always clickable.
- **Do** put text on photos only over the dark scrim gradient; desaturate branch photos at rest (saturate 0.5, brightness 0.72).
- **Do** use cubic-bezier(0.2, 0.7, 0.2, 1) for transforms, 0.3 to 0.45 s for micro states, 0.5 to 0.6 s for media.
- **Do** drop backdrop-filter and heavy effects under reduced motion and on mobile.
- **Do** use the real logo file, never a drawn or described one.

### Don't:
- **Don't** introduce any hue, including gold, in accents, states or highlighted words.
- **Don't** use pure #000000, or pure #ffffff at rest.
- **Don't** use more than one marquee per page (the partner strip).
- **Don't** add looping video or decorative animation; movement comes from code over real photos.
- **Don't** use stock photos, icon illustrations or staged ceremony scenes.
- **Don't** use emoji; only a functional 📍 before an address.
- **Don't** put prices in a hero or use aggressive, sales-styled calls to action.
