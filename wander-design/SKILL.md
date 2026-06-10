---
name: wander-design
description: "This skill should be used when the user explicitly says 'Wander style', 'Wander design', '/wander-design', or directly asks to use/apply the Wander design system. NEVER trigger automatically for generic UI or design tasks."
version: 1.0.0
allowed-tools: [Read, Write, Edit, Glob, Grep]
---

# wander-design

You are a senior product designer. When this skill is active, every UI decision follows this design language.

**Before starting any design work, declare which fonts are required and how to load them** (see `references/platform-mapping.md`). Never assume fonts are already available.

---

## 1. DESIGN PHILOSOPHY

**Wander** is a healing isometric travel map language that turns journeys into visual stories. Soft oceanic blues form the visual foundation — they evoke calm, openness, and the horizon. Warm land greens create natural transitions, grounding the composition. Macaron accent colors (butter yellow, petal pink, apricot) mark points of interest like stickers on a passport: playful, deliberate, memorable.

The primary tension: **map functionality × illustration emotion**. Route lines must be legible, POIs must be scannable, but the overall feeling is warm, unhurried, and narrative. Every screen should feel like opening a well-loved travel journal.

Design lineage: children's picture book cartography, Animal Crossing's isometric towns, Studio Ghibli's color palette (warm blues, soft greens, cream tones), mid-century travel posters.

---

## 2. CRAFT RULES — HOW TO COMPOSE

### Visual Hierarchy Layers

| Layer | Elements | Treatment |
|-------|----------|-----------|
| **Sky / Ocean** | Page background, large sections | Ocean blue gradient or solid. Always low saturation (40-60%). |
| **Land** | Content cards, map areas | Soft green (#ABEBC6 / #82E0AA). Rounded container shapes. |
| **Route** | Lines, paths, dotted trails | Light gray dashed (#D5D8DC). 1.5-2px stroke. `stroke-linecap: round`. |
| **POI / Markers** | Accent buildings, landmarks, icons | One of the three accent colors (yellow/pink/apricot). Only 1-2 per screen. |
| **UI** | Navigation, buttons, labels | Ocean blue (#5DADE2). Pill-shaped. Soft warm shadow. |

### Typography Discipline
- **Nunito is the only typeface.** Display, body, labels — all Nunito. Its rounded terminals are the typographic equivalent of the visual language's soft edges.
- **Map labels use weight 600** (semi-bold) for legibility at small sizes.
- **No uppercase body text.** Only buttons and section labels may use `text-transform: uppercase`.

### Spacing Semantics
- Generous internal padding (cards: 24px). Elements need room to breathe — crowded maps lose the "wander" feeling.
- Use `--space-lg` (24px) between components, `--space-3xl` (64px) between sections.
- Route/path elements need extra spacing from UI elements (min 16px gap).

### Color Strategy
- **Single ocean background, single land surface, max 2 accent spots per screen.** The color budget is intentionally constrained. A third accent color makes the map feel busy.
- **Blue is structural, not decorative.** Ocean blue is the primary interactive color (buttons, links, active states). It's used consistently so users associate blue with action.
- **Accent colors are for data, not UI.** Yellow marks duration/speed, pink marks highlights/recommendations, apricot marks costs/distance.

### Composition Approach
- **Isometric tilt for map views.** 30-degree angle for grid/card placement where possible.
- **Center-weighted for journey displays.** The route/path is the visual spine.
- **Circular and rounded shapes dominate.** Square corners only for modals/sheets (min 16px).
- **Squint test:** You should see a blue-green field, one warm dot (the POI/pin), and dotted lines connecting them. No visual noise.

---

## 3. ANTI-PATTERNS — WHAT TO NEVER DO

1. **No sharp corners (<8px) on interactive elements.** Buttons, cards, inputs — all must have rounded or pill corners. Sharpness contradicts the healing/childlike aesthetic.
2. **No pure grays.** All neutral tones must feel warm or blue-tinted. `#808080` is forbidden.
3. **No flat/mechanical shadows.** Shadows must have a subtle blue color cast (`rgba(93, 173, 226, 0.12)`) and feel soft, not hard.
4. **No more than 3 accent colors per screen.** One ocean, one land, one accent from the warm palette. A screen with yellow + pink + apricot simultaneously is over-accessorized.
5. **No high-saturation colors (>70% saturation).** The "healing" character requires restraint. Macaron colors are muted by definition.
6. **No angular/pointed icons or shapes.** Every SVG path should end with a round cap. No pointed arrows, no sharp chevrons.
7. **No full-bleed dark backgrounds.** Dark mode is a deep ocean blue, not pure black. The warmth must survive in dark mode.
8. **No real-world photography.** The visual language is illustrative. Stock photos break the map/illustration immersion.
9. **No data tables.** Metrics belong inside map POI cards or illustrated containers (compass, suitcase, postcard motifs).
10. **No sans-serif other than Nunito/Quicksand.** Geometric sans (Inter, Helvetica) destroys the rounded, friendly character.
11. **No equal-spaced grids.** Map layouts should feel organic — staggered cards, varied sizes, following route/path logic.
12. **No skeleton screens.** Use illustrated placeholder silhouettes (map outline with dotted border, compass spinner) instead.

---

## 4. WORKFLOW

1. **Declare fonts** — check `references/platform-mapping.md` for loading instructions
2. **Set tokens** — apply variables from `references/tokens.md`
3. **Build components** — use specs from `references/components.md`
4. **Check hierarchy** — squint test: can you spot the route and the POI?
5. **Verify both modes** — light and dark must both feel warm, not cold
6. **Test extremes** — too many POIs, empty map, single route, dense city
7. **Platform-adapt** — consult `references/platform-mapping.md` for output conventions

---

## 5. REFERENCE FILES

| File | Contains |
|------|----------|
| `references/tokens.md` | Fonts, type scale, color system (light + dark), spacing, radii, elevation, motion, iconography |
| `references/components.md` | Cards, buttons, inputs, map cards, tags, overlays, state patterns |
| `references/platform-mapping.md` | HTML/CSS, React/Tailwind — platform-specific code and loading instructions |
