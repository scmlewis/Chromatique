# Design System: Chromatique — Tactile Color Studio

## 1. Visual Theme & Atmosphere

A warm-dark, high-craft color studio inspired by analog studio hardware and modern precision design tools. The interface feels calm, tactile, and deliberate—receding into rich espresso neutrals so the user's active color palette takes center stage.

- **Mood:** Warm architectural studio—confident, quiet, and instrument-grade rather than flashy or neon.
- **Density (5/10 — Balanced Studio):** Generous breathing room around controls, paired with crisp, edge-to-edge color canvases where swatches own the viewport.
- **Variance (6/10 — Asymmetric Utility):** Left-aligned studio headers, split-pane analytical workspaces, and a floating control dock rather than repetitive centered card rows.
- **Motion (6/10 — Fluid Tactile):** Weighted spring transitions, smooth swatch reordering, and subtle ambient color washes—never frantic or distracting.
- **Surface Texture:** A fixed, ultra-subtle SVG film-grain overlay (2–3% opacity) and a 4–6% ambient radial wash echoing the active palette's dominant hue behind the workspace.

---

## 2. Color Palette & Roles

Chromatique uses a strict **warm-dark espresso** neutral scale with **one singular accent** (Burnt Sienna). All grays are warm-tinted; cool blues, slates, indigos, and purples are strictly forbidden in the app chrome.

### Neutrals & Surfaces
- **Espresso Base** (`#1A1110`) — Primary application canvas and viewport background (never pure `#000000`).
- **Roasted Umber** (`#211A18`) — Raised sidebar, studio topbar, and primary panel surfaces.
- **Cocoa Container** (`#2A211F`) — Interactive containers, floating studio dock, and secondary panels.
- **Warm Slate-Brown** (`#352C2A`) — Elevated popovers, hover states, and active surface lifts.
- **Muted Clay** (`#443836`) — Pressed/active controls, scrollbar thumbs, and range tracks.

### Typography Colors
- **Warm Alabaster** (`#F0EBE9`) — Primary headings, HEX readouts, and high-emphasis labels.
- **Dusty Taupe** (`#A09493`) — Secondary descriptions, metadata, and inactive navigation items.
- **Smoked Stone** (`#6E6261`) — Tertiary captions, keyboard shortcut hints, and section eyebrows.
- **Espresso Ink** (`#1A1110`) — High-contrast text on Burnt Sienna primary buttons.

### Singular Accent
- **Burnt Sienna Peach** (`#FFB4A4`) — Primary accent for active navigation indicators, focus rings, active sliders, and primary CTAs.
- **Terracotta Deep** (`#A24936`) — Subtle gradient anchor for brand mark and primary CTA depth (`linear-gradient(135deg, #FFB4A4 0%, #A24936 100%)`).
- **Sienna Mist** (`rgba(255, 180, 164, 0.12)`) — Tinted active backgrounds, selection highlights, and subtle badge fills.

### Borders & Semantic States
- **Hairline Whisper** (`rgba(255, 255, 255, 0.06)`) — Structural 1px borders and dividers.
- **Hairline Lift** (`rgba(255, 255, 255, 0.12)`) — Hover borders and top-edge inner-light highlights.
- **Warm Amber Pass** (`#E8A849`) — WCAG pass badges, saved confirmations, and positive states.
- **Terracotta Error** (`#F87171`) — Invalid HEX feedback, contrast fail badges, and destructive hover states.
- **Ochre Warning** (`#FBBF24`) — AA-only or partial-compliance warnings.

---

## 3. Typography Rules

- **Display & UI Sans:** `Geist` (variable weight 400–700) — Tight tracking (`-0.025em`) on headings, controlled scale (`clamp(1.25rem, 2vw, 1.75rem)` for view titles), hierarchy driven by weight (`500` Medium, `600` SemiBold) and color contrast rather than oversized banners.
- **Monospace Data:** `Geist Mono` — Mandatory for all HEX codes, RGB/HSL/OKLCH values, contrast ratios (`7.42:1`), angle degrees, and keyboard shortcut badges (`Space`, `⌘K`). Always apply `font-variant-numeric: tabular-nums` so live slider updates never shift layout width.
- **Body & Microcopy:** `Geist` Regular (`14px`–`15px`), relaxed leading (`1.6`), max `65ch` line width, sentence case for headers.
- **Eyebrow Labels:** `11px`, Medium/SemiBold (`500`–`600`), subtle positive tracking (`0.08em`), Smoked Stone (`#6E6261`)—used sparingly for sidebar groups and control labels.
- **Banned Fonts:** `Inter`, `Roboto`, default system Arial, and all serif fonts (software/studio UI uses Sans + Mono exclusively).

---

## 4. Component Stylings

- **Studio Shell (Sidebar + Compact Topbar):**
  - Collapsible left rail (`240px` expanded, `64px` collapsed) in Roasted Umber (`#211A18`) with a `1px` Hairline Whisper right border. Active item uses Sienna Mist (`rgba(255, 180, 164, 0.12)`) fill and a `3px` Burnt Sienna left indicator pill.
  - Compact `56px` sticky topbar replacing bulky title banners: displays current tool name, inline **Undo / Redo** icon buttons, a **Persistent Mini Palette Strip** (when on secondary tools so users can inspect/pick from their working palette anywhere), and a `⌘K` Command Palette trigger pill.
- **Full-Bleed Swatch Columns (Palette Studio):**
  - Viewport-filling vertical color columns (`min-height` fills remaining `100dvh`) separated by razor-thin `2px` gaps or clean rounded (`16px`) outer framing.
  - Each column shows adaptive high-contrast ink (`#1A1110` on light swatches, `#F0EBE9` on dark swatches) calculated from luminance.
  - Hovering reveals a clean vertical control stack: **Drag Handle**, **Lock/Unlock**, **Inline Shades Drawer** (splits column into 9 clickable tonal steps), **Edit Popover**, and **Remove (`×`)**.
  - Hovering the seam between two columns reveals a circular `+` button that inserts an OKLCH midpoint color.
  - Bottom swatch readout displays large bold `Geist Mono` HEX (click to copy), secondary format readout (click to cycle `RGB` / `HSL` / `OKLCH`), and human-readable color name.
- **Floating Studio Dock:**
  - Anchored pill-like control bar (`border-radius: 16px`, Cocoa Container `#2A211F` with `backdrop-filter: blur(16px)`, `1px` Hairline Lift border, warm tinted shadow `0 16px 40px rgba(10, 5, 4, 0.5)`).
  - Houses: Segmented Harmony Mode selector, Swatch Count stepper (`− 5 +`), primary **Generate (`Space`)** button, **Visualize UI** toggle, **Save**, and **Export**.
- **Buttons:**
  - *Primary:* Burnt Sienna gradient fill (`#FFB4A4` → `#A24936`), Espresso Ink (`#1A1110`) SemiBold text, `8px` radius, zero outer neon glow, tactile `scale(0.98)` on active press.
  - *Secondary / Outline:* Transparent fill, `1px` Hairline Whisper border, shifts to Warm Slate-Brown (`#352C2A`) on hover.
  - *Ghost / Icon:* `36px × 36px` (`44px` on touch devices), subtle background reveal on hover, crisp `2px` Burnt Sienna focus ring on keyboard focus.
- **Cards & Analytical Panels:**
  - Used only when elevation separates distinct functional zones (e.g., Harmony Wheel stage vs. Swatch results).
  - Roasted Umber (`#211A18`) fill, `16px` radius, `1px` Hairline Whisper border, subtle top inner highlight (`inset 0 1px 0 rgba(255, 255, 255, 0.04)`), warm-tinted elevation shadow (`0 8px 24px rgba(12, 6, 5, 0.35)`).
- **Inputs, Sliders & Popovers:**
  - Label above input, `8px` radius, Espresso Base (`#1A1110`) well with `1px` Hairline Whisper border, Burnt Sienna border on focus.
  - Custom `4px` range tracks in Muted Clay (`#443836`) with `14px` Burnt Sienna circular thumbs that scale to `1.15` on hover.
  - Inline anchored popovers instead of heavy full-screen modals for color picking and quick actions.
- **Loading, Empty & Error States:**
  - *Loaders:* Warm-tinted skeletal shimmer blocks matching exact card/swatch geometry (no circular spinners).
  - *Empty States:* Composed warm studio empty state with a subtle monochrome geometric mark, concise guidance, and one primary action button (e.g., "Save your first palette").
  - *Errors:* Direct inline text in Terracotta Error (`#F87171`) below the input—never `window.alert()` or "Oops!" copy.

---

## 5. Layout Principles

- **Viewport Safety:** Always use `min-h-[100dvh]` / `h-[100dvh]` (never `100vh`) to prevent mobile browser chrome jumps.
- **Grid-First Structure:** Use CSS Grid for multi-column analytical workspaces (e.g., `grid-template-columns: minmax(320px, 420px) 1fr` for Harmony Wheel, Gradient Maker, and Contrast Checker). Never use complex flexbox percentage math.
- **Asymmetric Workspace Hierarchy:** Let the live visual output (swatch stage, SVG color wheel, live UI mockup preview, gradient canvas) occupy 60–70% of the viewport, with precision controls docked cleanly in a secondary 30–40% rail.
- **Spatial Separation:** Zero overlapping text or colliding badges. Every interactive zone has clear padding (`16px`–`24px`) and visual hierarchy.
- **Responsive Collapse (`< 768px`):**
  - Sidebar becomes a slide-over drawer with warm dark scrim.
  - Vertical swatch columns convert into full-width horizontal color bands (`height: 96px`–`120px`) with left-aligned HEX and right-aligned lock/copy controls.
  - All multi-column tool layouts collapse cleanly to a single column with zero horizontal overflow and minimum `44px` tap targets.

---

## 6. Motion & Interaction

- **Physics & Curves:** Weighted spring feel (`cubic-bezier(0.16, 1, 0.3, 1)` for entrances/popovers, `200ms` normal, `120ms` micro-feedback; spring equivalent `stiffness: 100, damping: 20`). Never use linear easing for UI motion.
- **Staggered Swatch Reveals:** When generating a new palette, unlocked swatches cascade in with a `35ms` stagger (`transform` + `opacity` only), while locked swatches stay rock-solid with a subtle confirmation pulse.
- **Direct Manipulation:**
  - Draggable swatch columns with smooth slot reordering.
  - Interactive SVG Harmony Wheel with live draggable hue nodes and connecting geometry lines.
  - Interactive Gradient Stop Bar where clicking adds stops and dragging repositions them in real time.
  - Draggable eyedropper pins directly over uploaded images with live pixel sampling.
- **Performance & Accessibility:** Animate exclusively `transform` and `opacity`. Honor `prefers-reduced-motion: reduce` and the app's in-app Reduced Motion toggle.

---

## 7. Anti-Patterns (Banned)

NEVER include any of the following in generated screens or components:
- **No cool-tone UI chrome** — No indigo, blue, purple, violet, or cool slate grays (`#6366f1`, `#0f172a`, Tailwind `slate-*`/`indigo-*`).
- **No pure black (`#000000`)** — Always use Espresso Base (`#1A1110`).
- **No neon glows or purple/blue AI gradients** — Keep elevation grounded with warm-tinted shadows and hairline borders.
- **No `Inter` or generic serif fonts** — Strictly `Geist` + `Geist Mono`.
- **No emojis anywhere in the UI** — Use clean, consistent `1.5px`-stroke geometric SVG icons.
- **No repetitive 3-column equal feature cards** or oversized `rounded-3xl` page title banners wasting vertical space.
- **No generic placeholder copy or AI clichés** — Never use "Elevate", "Seamless", "Unleash", "Next-Gen", "Oops!", or "John Doe".
- **No silent copy actions** — Every copy action must show crisp inline confirmation (`Copied`) or a subtle bottom toast.
- **No `100vh` locks** — Always use `100dvh`.

---

## 8. Ready-to-Paste Google Stitch Screen Prompts

Paste `DESIGN.md` into Google Stitch, then use any of these prompts to generate matching screens for Chromatique:

### Prompt 1 — Full-Bleed Palette Studio (Home)
> Design the main **Palette Studio** screen for **Chromatique**, a warm-dark color palette web app following `DESIGN.md`.
> Include: (1) a collapsible `240px` left sidebar in `#211A18` with grouped monochrome SVG nav items (Create, Analyze, Saved) and Burnt Sienna (`#FFB4A4`) active highlight; (2) a slim `56px` top bar with the tool title, Undo/Redo buttons, Share, Import, Settings, and a `⌘K` search pill; (3) a full-height 5-column interactive color swatch stage occupying the main canvas, where each column shows a hover drag handle, lock icon, shades icon, remove icon, a `+` insert button on the divider between columns, and a bottom readout in `Geist Mono` with HEX, OKLCH value, and color name; (4) a sleek floating studio dock at the bottom with Harmony Mode selector, color count stepper (`- 5 +`), primary Burnt Sienna **Generate (Space)** button, **Visualize UI**, **Save**, and **Export**.

### Prompt 2 — Live UI Visualizer
> Design the **Live UI Visualizer** screen for **Chromatique** following `DESIGN.md`.
> Keep the same collapsible warm-dark sidebar and slim topbar with a compact 5-swatch active palette strip. Main area is a split layout: on the left (`320px`), a role-mapping control panel assigning the 5 active palette colors to Background, Surface, Primary Accent, Secondary, and Text, with a **Shuffle Roles** button and preset switcher (SaaS Dashboard, Editorial Hero, Mobile Card); on the right, a framed live interactive preview of a sleek SaaS analytics dashboard styled dynamically with those 5 colors, showing KPI metrics in `Geist Mono`, a bar chart, navigation, and CTA buttons.

### Prompt 3 — Interactive Harmony Wheel
> Design the **Harmony Finder** screen for **Chromatique** following `DESIGN.md`.
> Keep the warm-dark sidebar and slim topbar with the active palette strip. Main area uses a 2-column asymmetric grid: left column (`420px`) features a large interactive SVG Color Wheel with draggable hue handles connected by a geometric triadic triangle, segmented harmony rule tabs (Complementary, Analogous, Triadic, Split-Comp, Tetradic, Mono), and a base HEX + OKLCH readout; right column displays the 5 generated harmony swatches as tall tactile cards with copyable `Geist Mono` values, contrast badges, and **Apply to Studio** / **Save Palette** actions.

### Prompt 4 — Contrast Matrix & Auto-Fix
> Design the **Contrast Checker** screen for **Chromatique** following `DESIGN.md`.
> Keep the warm-dark sidebar and slim topbar. Top section shows a side-by-side Foreground vs. Background inspector with a large tabular-nums contrast ratio readout (`8.42:1`), four WCAG status pills (AA Normal, AA Large, AAA Normal, AAA Large), a live typography readability preview card, and a Burnt Sienna **Auto-Fix Contrast** button. Bottom section shows a clean **Full Palette Contrast Matrix** grid testing every color in the active 5-color palette against every other color with compact pass/fail ratio badges.
