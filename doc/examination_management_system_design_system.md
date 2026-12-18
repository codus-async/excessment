---
name: "Examination Management System"
description: "High-trust academic governance design system built on the DeepSeek reference tokens."
---

## Overview
DeepSeek's site reads like the lobby of a research lab rather than a sales floor. The home page is one viewport: a pale blue sky of blurred cloud shapes over a faint square grid, a single release note, the headline "Into the Unknown" in thin Montserrat, and a frosted prompt box that looks like the chat product itself. Three outlined glass pills ("Chat with DeepSeek", "API Platform", "Harness Desktop") sit beneath it, and the page then drops straight into a quiet four-column footer on warm off-white.
Density is low everywhere. Research & News is an editorial index: one image card, a hairline-separated list, then a full-width "Research Index". Download centres two product blocks with near-black buttons and QR cards. Cobalt `{colors.primary}` appears only in the logo, the send button and the active "Search" chip.
The Harness product page flips the polarity: `{colors.harness-canvas}` with a navy glow, white Montserrat headlines, a desktop-app window mockup, four bordered feature cards and two code panels. Pills, DM Sans and Montserrat carry over, so both halves read as one system. Page rhythm across the site: sky hero, off-white footer; white editorial index; white download blocks; near-black product page.
**Key Characteristics:**
- One glass prompt card is the hero, not an illustration or product shot.
- Montserrat at weight 400 for display, DM Sans 400/500 for everything else.
- `{colors.primary}` is used as a fill only on the circular send button.
- Pills at `{rounded.pill}` for every button on the marketing pages; 12px rounding only on the Download page.
- Translucent fills over the sky: glass card, glass pills, locale toggle.
- The Harness page is a full dark inversion with white primary pills.
## Colors
### Brand & Accent
- **Cobalt** (`{colors.primary}` — #4176e6): logo, send button, active "Search" chip.
- **On Primary** (`{colors.on-primary}` — #ffffff): send arrow, dark-button labels, Harness headlines.
- **Cobalt Tint** (`{colors.primary-tint}` — #c0d0ee): the active "Search" chip fill (12% cobalt over glass).
- **Headline Navy** (`{colors.headline-navy}` — #152443): the hero headline.
- **Harness Glow** (`{colors.harness-glow}` — #254163): navy light behind the Harness hero.
### Surface
- **Canvas** (`{colors.canvas}` — #f9f8f8): page body and the home footer band.
- **Surface** (`{colors.surface}` — #ffffff): News and Download pages, QR cards, Harness light buttons.
- **Sky Haze** (`{colors.sky-haze}` — #becfea): the deepest blue of the home hero cloud field.
- **Glass** (`{colors.glass}` — #ebf2f9): the frosted prompt card.
- **Pill Fill** (`{colors.pill-fill}` — #e9eef7): the three glass pills under the prompt.
- **Button Dark** (`{colors.button-dark}` — #17181c): the Download page buttons.
- **Harness Canvas** (`{colors.harness-canvas}` — #0a0a0a): Harness background, light-button labels.
- **Harness Card** (`{colors.harness-card}` — #0f0f0f): Harness feature cards and mockup.
- **Code Surface** (`{colors.code-surface}` — #1d1d1d): command panels, Harness footer rule.
- **Harness Pill** (`{colors.harness-pill}` — #1e293a): dark Harness pills.
### Text
- **Ink** (`{colors.ink}` — #1e232c): body text, pill labels, news titles.
- **Ink Strong** (`{colors.ink-strong}` — #121c31): the "Get App" and "View All" ghost labels.
- **Ink Muted** (`{colors.ink-muted}` — #575757): footer links, dates, inactive locale.
- **Ink Soft** (`{colors.ink-soft}` — #81858c): hero release note, Download copy.
- **On Dark Muted** (`{colors.on-dark-muted}` — #858585): Harness paragraphs and copyright.
### Semantic
- **Hairline** (`{colors.hairline}` — #eae9e9): footer rule and list dividers.
- **Pill Border** (`{colors.pill-border}` — #c3ccd9): 1px outline of the glass pills.
- **Chip Border** (`{colors.chip-border}` — #bac5d6): 1px outline of the inactive "DeepThink" chip.
### Brand Gradient
The home hero is a cloud field of `{colors.sky-haze}` fading to near-white and into `{colors.canvas}` at the fold, over a faint grid. Harness reverses it: `{colors.harness-glow}` rising from `{colors.harness-canvas}`.

```yaml
colors:
  primary: "#4176e6"
  on-primary: "#0F0F0F"
  primary-tint: "#c0d0ee"
  headline-navy: "#152443"
  harness-glow: "#254163"
  canvas: "#f9f8f8"
  surface: "#ffffff"
  on-surface: "#1e232c"
  sky-haze: "#becfea"
  glass: "#ebf2f9"
  pill-fill: "#e9eef7"
  button-dark: "#17181c"
  on-button-dark: "#ffffff"
  harness-canvas: "#0a0a0a"
  harness-card: "#0f0f0f"
  code-surface: "#1d1d1d"
  harness-pill: "#1e293a"
  ink: "#1e232c"
  ink-strong: "#121c31"
  ink-muted: "#575757"
  ink-soft: "#81858c"
  on-dark-muted: "#858585"
  hairline: "#eae9e9"
  pill-border: "#c3ccd9"
  chip-border: "#bac5d6"
  academic-navy: "#1E3A8A"
  on-academic-navy: "#FFFFFF"
  slate-canvas: "#F8FAFC"
  slate-border: "#E2E8F0"
  slate-900: "#0F172A"
  on-slate-900: "#FFFFFF"
  slate-600: "#475569"
  slate-500: "#64748B"
  status-success: "#15803D"
  status-success-bg: "#F0FDF4"
  status-success-border: "#BBF7D0"
  status-error: "#B91C1C"
  status-error-bg: "#FEF2F2"
  status-error-border: "#FECACA"
  status-warning: "#B45309"
  status-warning-bg: "#FFFBEB"
  status-warning-border: "#FDE68A"
  status-warning-dot: "#D97706"
  navy-tint: "#EFF6FF"
  slate-soft: "#F1F5F9"
  slate-border-strong: "#CBD5E1"
  focus-ring: "#1E3A8A"
```
## Typography
### Font Family
Montserrat (400) sets every display line: "Into the Unknown", the Harness headlines and the Download product titles. DM Sans (400/500) carries navigation, buttons, body, lists and the footer. The Download page switches to the Apple system face (SF Pro Text) for body and buttons, and code panels use SF Mono.
### Hierarchy
| Token | Size | Weight | Line height | Letter spacing | Use |
|---|---|---|---|---|---|
| display | 50px | 400 | 77.5px | 0 | "Into the Unknown" |
| display-harness | 40px | 400 | 60px | -0.8px | "DeepSeek Harness / Ready to use. Right now." |
| heading-harness | 36px | 400 | 54px | -0.72px | Harness section heads |
| heading-research | 40px | 500 | 60px | -0.8px | "Research & News" |
| heading-news | 30px | 500 | 45px | -0.6px | featured news title |
| download-title | 22px | 400 | 32px | 0 | "DeepSeek app" |
| subtitle | 20px | 500 | 30px | -0.2px | "Research Index" |
| card-title | 20px | 400 | 30px | -0.2px | Harness card titles |
| title | 18px | 500 | 27px | -0.18px | news list titles |
| body | 16px | 400 | 25.6px | 0 | paragraphs |
| body-strong | 16px | 500 | 24px | 0 | research row titles |
| prompt | 16px | 400 | 22.4px | 0 | prompt textarea |
| announcement | 15px | 400 | 24px | 0 | hero release note |
| button | 15px | 500 | 18px | 0 | pill labels |
| nav-link | 15px | 400 | 18px | 0 | "Get App" |
| caption | 14px | 400 | 21px | 0 | footer links, dates |
| caption-strong | 14px | 500 | 21px | 0 | footer heads, "News" tag |
| small | 13px | 400 | 19.5px | 0 | research dates |
| chip | 13px | 500 | 19.5px | 0 | "DeepThink", "Search" |
| micro | 12px | 500 | 18px | 0 | locale toggle |
| code | 14px | 400 | 21px | 0 | command panels |
| download-body | 14px | 400 | 24px | 0 | Download descriptions |
| download-button | 14px | 500 | 21px | 0 | Download buttons |
### Principles
Display type is light: Montserrat stays at 400 even at 50px, giving the geometric headline its calm. Below that, hierarchy comes from DM Sans size and a 400/500 weight step, never bold. Large headings tighten by about -0.02em; text under 18px keeps normal tracking. Secondary text drops to grey rather than shrinking, and the Download page alone swaps to the Apple system face.
### Note on Font Substitutes
Montserrat and DM Sans are on Google Fonts. SF Pro Text and SF Mono are Apple system faces; Inter and JetBrains Mono are close substitutes elsewhere.

```yaml
typography:
  display:
    fontFamily: "Montserrat"
    fontSize: 50px
    fontWeight: 400
    lineHeight: 77.5px
    letterSpacing: 0px
  display-mobile:
    fontFamily: "Montserrat"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: 0px
  display-harness:
    fontFamily: "Montserrat"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 60px
    letterSpacing: -0.8px
  display-harness-mobile:
    fontFamily: "Montserrat"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.4px
  heading-harness:
    fontFamily: "Montserrat"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 54px
    letterSpacing: -0.72px
  heading-harness-mobile:
    fontFamily: "Montserrat"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.3px
  heading-research:
    fontFamily: "DM Sans"
    fontSize: 40px
    fontWeight: 500
    lineHeight: 60px
    letterSpacing: -0.8px
  heading-research-mobile:
    fontFamily: "DM Sans"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.4px
  heading-news:
    fontFamily: "DM Sans"
    fontSize: 30px
    fontWeight: 500
    lineHeight: 45px
    letterSpacing: -0.6px
  download-title:
    fontFamily: "Montserrat"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0px
  subtitle:
    fontFamily: "DM Sans"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.2px
  portal-title:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  card-title:
    fontFamily: "DM Sans"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: -0.2px
  title:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 27px
    letterSpacing: -0.18px
  question-stem:
    fontFamily: "Inter"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 27.2px
    letterSpacing: 0px
  body:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 25.6px
    letterSpacing: 0px
  body-strong:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  prompt:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 22.4px
    letterSpacing: 0px
  announcement:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  button:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  nav-link:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  caption:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  caption-strong:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 21px
    letterSpacing: 0px
  small:
    fontFamily: "DM Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19.5px
    letterSpacing: 0px
  chip:
    fontFamily: "DM Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 19.5px
    letterSpacing: 0px
  micro:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  code:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  download-body:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  download-button:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 21px
    letterSpacing: 0px
```
## Layout
### Spacing System
An 8px base with 4px and 12px steps: `{spacing.xxs}` 4px, `{spacing.xs}` 8px, `{spacing.sm}` 12px, `{spacing.md}` 16px, `{spacing.lg}` 24px, `{spacing.xl}` 32px, `{spacing.xxl}` 48px. The home footer opens with `{spacing.section}` 80px; Harness sections use `{spacing.section-lg}` 160px.
### Grid & Container
Content sits in a 1136px container with 72px side margins at 1280px. The prompt card is 880px wide and centred. The footer splits into a brand column plus four link columns. News uses a two-thirds / one-third split; Harness cards sit two per row with a 32px gap.
### Whitespace Philosophy
The home page gives the prompt a full viewport of sky. Lists breathe with 24–32px row padding instead of boxes; Harness sections are separated by 160px of dark space.
### Responsive Strategy
#### Breakpoints
| Name | Width | Behaviour |
|---|---|---|
| xl | 1536px | wide container cap |
| lg | 1280px | desktop layout |
| md | 1024px | footer columns compress |
| sm | 768px | header collapses to a menu button |
| xs | 640px | single column |
| xxs | 448px | narrow phone |
#### Touch Targets
Pills are 42–44px tall; the send button is 36px; the locale toggle items are 24px inside a 32px track.
#### Collapsing Strategy
Below 768px "Get App" moves behind a 40px menu button opening a full-width list ("DeepSeek Web", "API Platform", "Downloads", "Join Us") in 18px rows with hairlines. Footer and news columns stack.
#### Image Behavior
News covers fill their card at 16:9 with `{rounded.md}` corners; Download product screens keep their aspect ratio.

```yaml
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  form-gap: 20px
  lg: 24px
  xl: 32px
  card-pad: 36px
  xxl: 48px
  section: 80px
  section-lg: 160px
```
## Elevation & Depth
| Level | Treatment | Use |
|---|---|---|
| 0 | flat | footer, lists, news cards |
| 1 | 0 1px 3px rgba(0,0,0,0.08) | active locale item |
| 2 | translucent fill + 12px backdrop blur | prompt card, glass pills |
| 3 | 0 4px 12px rgba(0,0,0,0.08) | QR cards |
| 4 | 1px white ring at 12% + 0 24px 72px rgba(0,0,0,0.2) | Harness window mockup |
### Decorative Depth
Depth comes from blur and light, not shadow: frosted glass over the sky, and a navy glow behind the Harness hero.
## Shapes
### Border Radius Scale
| Token | Value | Use |
|---|---|---|
| none | 0px | textarea, list rows |
| sm | 10px | code panels |
| md | 12px | Download buttons, QR cards, news cover |
| lg | 16px | Harness cards, window mockup |
| chip | 18px | composer chips |
| xl | 24px | prompt card |
| pill | 100px | every marketing button, locale toggle |
| full | 9999px | send button |
### Photography Geometry
News covers are 16:9 at 12px corners. App icons on Download are rounded squares with a soft shadow.

```yaml
rounded:
  none: 0px
  DEFAULT: 8px
  sm: 10px
  md: 12px
  lg: 16px
  chip: 18px
  xl: 24px
  pill: 100px
  full: 9999px
```
## Components
### Buttons
**`button-send`** — the round arrow at the bottom-right of the hero prompt card, the only cobalt fill on the site.
- `{colors.primary}` fill, `{colors.on-primary}` up-arrow, `{rounded.full}`, 36px square, no border or shadow, 12px in from the card's right and bottom edges.
**`button-toggle-active`** — the "Search" chip in the prompt card, switched on.
- `{colors.primary-tint}` fill, 1px 30% cobalt outline, `{colors.primary}` label in `{typography.chip}`, `{rounded.chip}`, padding 0px 12px, 34px tall, globe icon first, 8px right of "DeepThink".
**`button-toggle`** — the "DeepThink" chip, the inactive state of the same control.
- `{colors.glass}` shows through, 1px `{colors.chip-border}` outline, `{colors.ink}` label in `{typography.chip}`, `{rounded.chip}`, padding 0px 12px, 34px tall, small atom icon first.
**`button-glass-pill`** — "Chat with DeepSeek", "API Platform", "Harness Desktop", 16px apart under the prompt card.
- `{colors.pill-fill}` with 12px backdrop blur, 1px `{colors.pill-border}` outline, `{colors.ink}` label in `{typography.button}`, `{rounded.pill}`, padding 12px 20px, 44px tall, 16px line icon first.
**`button-ghost`** — "Get App" in the header and "View All" under the news lists.
- No fill over `{colors.canvas}`, transparent 1px border, `{colors.ink-strong}` label in `{typography.nav-link}`, `{rounded.pill}`, padding 8px 12px, 36px tall. "View All" is the same at 14px.
**`button-download-dark`** — "Download for macOS", "Download for iOS", "Download for Android".
- `{colors.button-dark}` fill, `{colors.on-primary}` label in `{typography.download-button}`, `{rounded.md}`, padding 9px 22px, 44px tall. A small note "Apple silicon, macOS 13 or later" sits under macOS.
**`button-light-split`** — "Download for macOS" in the Harness hero.
- `{colors.surface}` fill, `{colors.harness-canvas}` label in `{typography.button}`, `{rounded.pill}`, padding 11px 12px 11px 18px, 42px tall, download icon first; a divider sets off a 44px chevron segment.
**`button-light`** — "View on GitHub" in the closing Harness band.
- `{colors.surface}` fill, `{colors.harness-canvas}` label in `{typography.button}`, `{rounded.pill}`, padding 11px 18px, 42px tall, GitHub mark first. It leads a two-by-two grid of 198px pills.
**`button-dark-pill`** — "Developer docs", "Community plugins", "Cordis paper" in that grid.
- `{colors.harness-pill}` fill (6% white over the glow), 1px 15% white outline, `{colors.on-primary}` label in `{typography.button}`, `{rounded.pill}`, padding 11px 18px, 42px tall, line icon first.
**`locale-toggle`** — the "中文 / EN" switch at the right of every header.
- `{colors.glass}` track, 1px 10% black outline, `{colors.ink-muted}` inactive label in `{typography.micro}`, `{rounded.pill}`, padding 3px, 32px tall, 96px wide, two items.
**`locale-toggle-active`** — the selected "EN" item.
- `{colors.surface}` at 45% opacity, `{colors.ink}` label in `{typography.micro}`, `{rounded.pill}`, padding 0px 12px, 24px tall, level 1 shadow. On Harness the item is 25% white.
### Cards & Containers
**`prompt-card`** — the frosted composer under "Into the Unknown", the centre of the home page.
- `{colors.glass}` with 12px backdrop blur and a 2px 6% black outline, `{rounded.xl}`, padding 4px 10px 10px, 880px wide; `prompt-textarea` above a row of chips and `button-send`.
**`news-feature-card`** — the large V4.1 story on Research & News.
- On `{colors.surface}`, 767px wide: a 16:9 cover at `{rounded.md}`, a "News" tag and grey date, the title in `{typography.heading-news}` `{colors.ink}`, then a two-line grey summary.
**`news-list-item`** — the four stories beside the feature card.
- On `{colors.surface}`, no box: tag and date, title in `{typography.title}` `{colors.ink}`, a three-line `{colors.ink-muted}` summary, padding 32px 0px, 1px `{colors.hairline}` top rule.
**`research-row`** — each paper in "Research Index".
- On `{colors.surface}`, 1136px wide, padding 24px 0px, 1px `{colors.hairline}` top rule; a 160px date column in `{typography.small}` grey, then the title in `{typography.body-strong}` `{colors.ink}`.
**`qr-card`** — the scan codes above "Download for iOS" and "Download for Android".
- `{colors.surface}` fill, `{rounded.md}`, padding 12px, 140px square, level 3 shadow, whale mark in the code's centre; the dark button sits 8px below.
**`download-product-block`** — "DeepSeek Harness for desktop" and "DeepSeek app".
- On `{colors.surface}` with a faint grid, centred: 88px app icon, `{typography.download-title}` heading, `{colors.ink-soft}` copy in `{typography.download-body}`, buttons; a product screen opposite.
**`harness-feature-card`** — "Everything is a plugin", "Complete a range of tasks" and two more.
- `{colors.harness-card}` fill, 1px 6% white outline, `{colors.on-primary}` title in `{typography.card-title}`, `{rounded.lg}`, padding 40px 40px 0px, 552px wide, grey paragraph, demo pinned to the bottom.
**`code-block`** — the "$ npx @deepseek-ai/dsh web" and "git clone" panels.
- `{colors.code-surface}` fill, 1px 6% white outline, `{colors.on-primary}` command in `{typography.code}`, `{rounded.sm}`, padding 14px 16px; a cobalt "$" prompt and a grey "Copy" link at the right.
### Inputs & Forms
**`prompt-textarea`** — "Ask anything, explore together", the text field inside `prompt-card`.
- `{colors.glass}` shows through, no own border, `{colors.ink}` text in `{typography.prompt}`, square corners `{rounded.none}`, padding 12px, 80px tall, full card width, grey placeholder.
### Navigation
**`top-bar-light`** — the header on Home, News and Download.
- Transparent over `{colors.sky-haze}`: cobalt wordmark in `{colors.primary}` at the left, "Get App" in `{typography.nav-link}` and `locale-toggle` at the right in a 36px row, no rule beneath.
**`top-bar-harness`** — the Harness header.
- `{colors.harness-canvas}` behind a white wordmark with a boxed "HARNESS" badge; only the dark `locale-toggle` at the right, `{colors.on-primary}` labels in `{typography.micro}`, inactive at 50%.
**`footer-light`** — the Home and News footer.
- `{colors.canvas}` band, padding 80px 0px 48px: wordmark, licence numbers and six social icons; "Products", "Research", "Legal & Security", "Join Us" columns with `{typography.caption}` `{colors.ink-muted}` links; hairline; copyright.
**`footer-harness`** — the one-line Harness footer.
- `{colors.harness-canvas}` under a `{colors.code-surface}` rule, padding 0px 0px 32px: social links left, `{colors.on-dark-muted}` licence line in `{typography.caption}` centre, white legal links right.
### Signature Components
**`hero-sky`** — the home hero band with release note, headline and prompt card.
- A cloud field of `{colors.sky-haze}` over a faint square grid; "Into the Unknown" in `{typography.display}` `{colors.headline-navy}`, centred between the note above and the prompt card below.
**`announcement-link`** — the release note "DeepSeek V4.1 Flash has been updated…" above the headline.
- `{colors.ink-soft}` text in `{typography.announcement}`, three centred lines about 620px wide, a small cobalt sparkle before it and an arrow after it.
**`harness-hero`** — the dark hero of the Harness page.
- `{colors.harness-glow}` light rising from black, a spaced mono "PREVIEW" eyebrow, two lines in `{typography.display-harness}` `{colors.on-primary}`, grey intro, `button-light-split`, then the window mockup.
**`app-window-mockup`** — the 1021px desktop-app frame under the Harness hero.
- `{colors.harness-card}` body, `{colors.on-primary}` text, `{rounded.lg}`, level 4 shadow; traffic-light dots, a grey sidebar ("New Session", "Plugins"), a chat thread and a bottom composer.

### Component Kit files

Styled HTML sticker sheets in `components/`, with `<!-- COMPONENT: name -->`
comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Motion & Micro-interaction
Motion is crisp and understated. Interactive state changes resolve within 120ms so form controls and buttons feel immediate, while status banners enter smoothly without distracting layout shifts.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Do's and Don'ts
### Do
- Keep `{colors.primary}` for `button-send` and the active `button-toggle-active`; everything else stays neutral.
- Set display lines in Montserrat at weight 400, as in `{typography.display}`; let size, not weight, carry them.
- Put translucent `button-glass-pill` buttons on the sky, so the blur shows through.
- Separate `news-list-item` and `research-row` entries with a single `{colors.hairline}` rule.
- On dark pages pair `button-light` with `button-dark-pill`, never with a cobalt fill.
- Give `harness-feature-card` a 1px faint white outline instead of a shadow.
- Keep `footer-light` on `{colors.canvas}` with grey `{colors.ink-muted}` links.
### Don't
- Don't paint the glass pills or the header CTA in `{colors.primary}`; the brand blue is rare by design.
- Don't use bold weights above 500 in DM Sans; the system has no 700.
- Don't box research rows into cards or add shadows to the news list.
- Don't use the 12px `{rounded.md}` corners of `button-download-dark` on home or Harness buttons.
- Don't place `{colors.headline-navy}` text on the dark `harness-hero`; there headlines are white.
- Don't give `prompt-textarea` its own border; the `prompt-card` outline frames it.