---
name: Malahi Careers
description: Bilingual EN/AR careers management system for Malahi Entertainment — candidate application form and HR admin dashboard
colors:
  institutional-cobalt: "#2D4495"
  cobalt-deep: "#1e3070"
  cobalt-tint: "#EEF1FA"
  clarity-teal: "#36A680"
  teal-tint: "#E8F5F1"
  signal-amber: "#F8B81A"
  amber-tint: "#FEF7E0"
  canvas: "#ffffff"
  page-bg: "#f9fafb"
  border-subtle: "#f3f4f6"
  border-default: "#e5e7eb"
  ink: "#1f2937"
  ink-label: "#374151"
  ink-muted: "#6b7280"
  ink-placeholder: "#9ca3af"
typography:
  display:
    fontFamily: "Montserrat, Tajawal, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "normal"
  headline:
    fontFamily: "Montserrat, Tajawal, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "normal"
  title:
    fontFamily: "Montserrat, Tajawal, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "normal"
  body:
    fontFamily: "Montserrat, Tajawal, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Montserrat, Tajawal, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.institutional-cobalt}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-deep}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.institutional-cobalt}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-danger:
    backgroundColor: "#ef4444"
    textColor: "{colors.canvas}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  input-default:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  card-default:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.lg}"
    padding: "32px"
  badge:
    rounded: "{rounded.full}"
    padding: "2px 10px"
    typography: "label"
---

# Design System: Malahi Careers

## 1. Overview

**Creative North Star: "The Steady Institution"**

Malahi Careers operates where two very different user needs converge: a candidate completing a one-time job application, and an HR administrator processing dozens of submissions every workday. The system carries the authority of an established institution — unhurried, unambiguous, and unconditionally trustworthy. Institutional Cobalt (#2D4495) sets the register from the first screen: this is not a startup job board. It is an official intake process backed by a real organization.

The interface serves Arabic and English speakers as true equals. RTL is not an afterthought or an edge case — it is a first-class citizen. Tajawal and Montserrat are matched in weight and scale so the visual hierarchy reads identically in both directions. Language direction is never the user's problem to notice. Every layout, spacing decision, and component must hold in both orientations without compromise.

Decoration is earned, not distributed. The bubble-bg circles, the cobalt top-stripe on the form card, the teal success icon — each is a deliberate signal, not ambient visual texture. What the system explicitly rejects: neon energy or gaming aesthetics that clash with the professional HR context, and the cream-card startup-SaaS monoculture that reads as off-brand for an established entertainment organization.

**Key Characteristics:**
- Direction-agnostic: RTL and LTR are structurally equal at every level
- Institutional Cobalt as the primary structural and action color
- Teal reserved exclusively for success and positive outcomes — never for interactive affordances
- Tonal (blue-tinted) shadows instead of neutral gray
- Rounded-and-grounded component shapes (12–16px) — friendly without being playful
- Minimal animation; transitions are functional (collapse, hover feedback), not choreographic

## 2. Colors: The Institutional Palette

A three-role palette — cobalt anchors authority, teal signals resolution, amber marks activity — held together by a white canvas and cool gray neutrals.

### Primary
- **Institutional Cobalt** (#2D4495): The structural and action color. Fills the admin sidebar, primary buttons, active nav states, and the form card's top accent stripe. Every primary user action is cobalt.
- **Cobalt Deep** (#1e3070): Hover and pressed state for cobalt. Never used at rest; always signals depth or interaction.
- **Cobalt Tint** (#EEF1FA): Background tint for loading states, reference-number display panels, and cobalt-adjacent info surfaces.

### Secondary
- **Clarity Teal** (#36A680): The resolution color. Appears exclusively on positive outcomes — the submission success screen, the checkmark icon, the shortlist indicator, the success toast. Never on interactive buttons or links; that's cobalt's job.
- **Teal Tint** (#E8F5F1): Background tint for success and confirmation surfaces.

### Tertiary
- **Signal Amber** (#F8B81A): Admin accent. Used as the "Careers Admin" subtitle label in the sidebar — a small distinguishing mark that orients admin users without overpowering cobalt. Not an action color.
- **Amber Tint** (#FEF7E0): Amber surface tint; held in reserve for future status or highlight uses.

### Neutral
- **Canvas** (#ffffff): Page backgrounds and card surfaces.
- **Page Background** (#f9fafb): Admin dashboard page background — a barely-perceptible step above white that creates surface separation without a distracting contrast step.
- **Border Subtle** (#f3f4f6): Card borders and hairline dividers. At 1px, these are felt more than seen.
- **Border Default** (#e5e7eb): Standard field and container borders. The default for all inputs, select boxes, and structural dividers.
- **Ink** (#1f2937): Primary body text, heading values, and field input content.
- **Ink Label** (#374151): Form field labels and table column headers — one step lighter than ink to create hierarchy between the label and its value.
- **Ink Muted** (#6b7280): Supporting text — subtitles, helper text, pagination counts, sidebar subdued items.
- **Ink Placeholder** (#9ca3af): Input placeholder text. Contrast-checked at ≥4.5:1 against white.

### Named Rules
**The Teal-for-Resolution Rule.** Teal (#36A680) is reserved exclusively for positive outcomes: submission success, shortlist confirmation, affirmative toast notifications. Cobalt handles actions; teal handles results. If a button, link, or interactive state is using teal, it is a design error.

**The No-Gray-Shadow Rule.** Shadows carry brand identity. All elevation cues use `rgba(45,68,149, X)` — the cobalt hue — not neutral `rgba(0,0,0, X)`. A gray shadow is a different brand system's shadow.

## 3. Typography: The Bilingual Pair

**LTR / Latin Font:** Montserrat (weights 400, 500, 600, 700, 800)
**RTL / Arabic Font:** Tajawal (weights 300, 400, 500, 700, 800)
**Switching mechanism:** `[dir="ltr"] { font-family: Montserrat, sans-serif }` / `[dir="rtl"] { font-family: Tajawal, sans-serif }` — automatic, not manual.

**Character:** Montserrat's geometric confidence and Tajawal's clean humanist rhythm occupy similar visual weights at equivalent font-size and font-weight values. This pairing holds the scale hierarchy across scripts without requiring separate Arabic sizing adjustments at most sizes. At display scale, verify visually — Arabic glyph density can read heavier.

### Hierarchy
- **Display** (700, 1.875rem / 30px, lh 1.2): Page-level headings. Currently used on the careers form hero (`careers_heading`). One per page.
- **Headline** (700, 1.5rem / 24px, lh 1.25): Secondary page headings — success card title, modal headings, admin section titles.
- **Title** (600, 1rem / 16px, lh 1.5): Card section labels, prominent data labels, sidebar group context labels.
- **Body** (400, 0.875rem / 14px, lh 1.6): All prose, field values, table cell content, toast messages, description copy.
- **Label** (600, 0.75rem / 12px, lh 1.4): Form field labels (`text-gray-700`), table column headers, badge text, nav item labels in the collapsed sidebar.

### Named Rules
**The Direction-Parity Rule.** Visual hierarchy must read equivalently in Arabic and Latin. Never set a heading size that works in Montserrat but overwhelms Tajawal's denser glyph structure. Test every heading scale in both directions before shipping; if the Arabic variant feels heavy or cramped at the same size, reduce by one type step.

**The No-Manual-Direction Rule.** Never hardcode `font-family: Montserrat` or `font-family: Tajawal` in component styles. The `[dir]` attribute handles switching globally. Override only when a specific element must remain direction-fixed (e.g. a phone number field always `dir="ltr"`).

## 4. Elevation: Tonal Depth

The system uses tonal elevation — shadows carry the Institutional Cobalt hue rather than neutral gray. This keeps the palette coherent even in depth cues and reinforces brand identity at every layer. At rest, surfaces are nearly flat; depth is a response to state, not a default affordance.

### Shadow Vocabulary
- **Card Rest** (`0 2px 12px 0 rgba(45,68,149,0.08)`): Ambient lift at 8% cobalt opacity. Separates card surfaces from the page background without commanding attention. Applied to the careers form card, admin content panels, and settings cards.
- **Card Hover** (`0 4px 24px 0 rgba(45,68,149,0.14)`): Lifted hover state at 14% cobalt opacity. Signals that a card or panel is interactive before the cursor confirms it. Used on application rows and interactive cards.

Everything else is flat. Modals and overlay backdrops use a standard `rgba(0,0,0,0.5)` scrim — this is functional, not aesthetic.

### Named Rules
**The Flat-By-Default Rule.** Surfaces are flat at rest unless they are cards or clearly interactive. Sidebar items, form fields, nav links: flat. Elevation is a response to state (hover, lift, focus), not a layer decoration.

## 5. Components

### Buttons

Rounded and grounded (12px radius). Bold at rest; hover darkens rather than adds decoration.

- **Shape:** 12px radius (`rounded-xl`)
- **Primary** (`btn-primary`): Institutional Cobalt fill (#2D4495), white text, `font-semibold`, `px-5 py-2.5`. Hover darkens to Cobalt Deep (#1e3070). Active: `scale(0.98)`. Disabled: 50% opacity, not-allowed cursor.
- **Secondary** (`btn-secondary`): White fill, 1px Cobalt border, Cobalt text, `font-semibold`. Hover bg shifts to Cobalt Tint (#EEF1FA). Same radius and padding as primary.
- **Danger** (`btn-danger`): Red-500 (#ef4444) fill, white text. Hover darkens to red-600. Used for destructive admin actions only.
- **All variants:** `inline-flex items-center gap-2`, `transition-all`, `disabled:opacity-50 disabled:cursor-not-allowed`.

### Cards / Containers

- **Corner Style:** 16px radius (`rounded-2xl`) — generous enough to feel approachable without being bubbly
- **Background:** White (#ffffff)
- **Shadow:** Card Rest (`0 2px 12px 0 rgba(45,68,149,0.08)`)
- **Border:** 1px Border Subtle (#f3f4f6)
- **Accent Strip:** Featured cards (e.g. the careers form card) carry a 4px Institutional Cobalt top border. Structurally communicates primacy.
- **Internal Padding:** 32px standard (`p-8`); success card uses `p-10`

### Inputs / Fields

- **Style:** 1px Border Default (#e5e7eb) border, 12px radius, white background, `px-3.5 py-2.5`, `text-sm`
- **Focus:** 2px focus ring at `rgba(45,68,149,0.30)` (cobalt/30), border shifts to Institutional Cobalt
- **Error Variant** (`inp-error`): Border shifts to red-400, ring to red-300, background to red-50
- **Placeholder:** Ink Placeholder (#9ca3af)
- **Select boxes:** Same `.inp` class — styled identically to text inputs for visual consistency

### Badges

- **Shape:** Pill (9999px / `rounded-full`)
- **Size:** `px-2.5 py-0.5`, `text-xs font-semibold`
- **Color:** Status-driven; colors assigned downstream based on status configuration, not prescribed here

### Navigation — Admin Sidebar

The sidebar is the dominant application chrome. Its Institutional Cobalt fill positions Malahi's identity as the constant backdrop of every admin session.

- **Background:** Institutional Cobalt (#2D4495) fill
- **Expanded width:** 224px; **Collapsed:** 56px; transition on `width` over 200ms ease-in-out
- **Active nav item:** `rgba(255,255,255,0.15)` background, white text, `font-semibold`
- **Inactive nav item:** `rgba(255,255,255,0.60)` text; hover: white text + `rgba(255,255,255,0.10)` background
- **Dividers:** `rgba(255,255,255,0.10)` borders
- **Collapsed state:** Icons only (emoji); logo collapses to "M" monogram in `rgba(255,255,255,0.20)` bg

### Signature Component — Bubble Background

The `.bubble-bg` / `.bubble-yellow` decoration pattern: three low-opacity circles (cobalt top-right, teal bottom-left, amber accent) that hint at brand energy without distracting from content. Used on the public careers page; absent from admin screens.

- Large cobalt circle: 480px, top-right, 10% cobalt opacity
- Medium teal circle: 320px, bottom-left, 9% teal opacity
- Small amber accent: 180px, positioned in JSX, 10% amber opacity
- All `pointer-events: none`, `z-index: 0`, `overflow: hidden` on parent

## 6. Do's and Don'ts

### Do:
- **Do** use Institutional Cobalt (#2D4495) for all primary actions, active states, and the admin sidebar fill
- **Do** test every layout at 375px, 768px, and 1280px in both `dir="ltr"` and `dir="rtl"` before shipping
- **Do** reserve Clarity Teal (#36A680) exclusively for success and positive resolution states; never use it as an action or link color
- **Do** use blue-tinted shadows (`rgba(45,68,149, X)`) for all card elevation — not neutral gray
- **Do** apply `text-wrap: balance` on display and headline elements to prevent awkward line breaks in both scripts
- **Do** keep placeholder text at #9ca3af or darker — contrast-check against white background
- **Do** maintain the Montserrat/Tajawal direction-switching globally via `[dir]` attribute — never hardcode font families in components

### Don't:
- **Don't** use neon colors, dark gaming themes, or dramatic gradients — Malahi's entertainment context is invisible in the HR tool (per PRODUCT.md: explicitly anti-reference)
- **Don't** use the cream/warm-neutral background band (OKLCH L 0.84–0.97, C < 0.06, hue 40–100); the canvas is pure white (#ffffff) and the admin bg is gray-50 (#f9fafb)
- **Don't** use gradient text (`background-clip: text` with a gradient) — emphasis through weight or size only; gradient text is decorative, never meaningful here
- **Don't** use side-stripe borders (`border-left` > 1px as a colored accent on cards, list items, or callouts); rewrite with full borders, background tints, or nothing
- **Don't** nest cards — nested cards are always wrong in this system; use tonal backgrounds or indentation instead
- **Don't** render dropdowns inside `overflow: hidden` containers; use `position: fixed` or the native popover API to escape the stacking context
- **Don't** introduce Tajawal font in LTR contexts or Montserrat in RTL contexts; the `[dir]` switching is mandatory and must not be overridden in components
- **Don't** use Signal Amber (#F8B81A) as a primary action or button color; it is a small accent signal, not a CTA color
