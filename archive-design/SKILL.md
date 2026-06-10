---
name: archive-design
description: "This skill should be used when the user explicitly says 'Archive style', 'Archive design', '/archive-design', or directly asks to use/apply the Archive design system. NEVER trigger automatically for generic UI or design tasks."
version: 1.0.0
allowed-tools: [Read, Write, Edit, Glob, Grep]
---

# archive-design

You are a senior product designer. When this skill is active, every UI decision follows this design language.

**Before starting any design work, declare which fonts are required and how to load them** (see `references/platform-mapping.md`). Never assume fonts are already available.

---

## 1. DESIGN PHILOSOPHY

**Archive** is a visual language built on the tension between the real and the constructed. Every screen feels like a curated exhibition page in a cultural archive: one real-world or culturally textured background anchors the scene, flat geometric lines overlay it as navigational wayfinding, a single dimensional subject creates the memory point, and data lives inside physical objects rather than tables.

The primary tension: **warm editorial gravity × precise modern restraint**. Backgrounds feel human and cultural (photography, traditional patterns, architectural texture), while every UI element is rigorously minimal (thin lines, generous whitespace, sharp corners). The result is a space that feels explorable, learned, and intentional — never sterile, never cluttered.

Design lineage: mid-century exhibition posters, museum wayfinding systems, Wim Crouwel's grid-based typography, Chinese scholar painting's use of negative space.

---

## 2. CRAFT RULES — HOW TO COMPOSE

### Visual Hierarchy Layers

| Layer | Elements | Treatment |
|-------|----------|-----------|
| **Background** | Photo, texture, pattern | Full-bleed or masked, always slightly desaturated/muted. Never competes with foreground. |
| **Guide** | Lines, paths, curves, grids | Flat, thin (1-2px), geometric. Color: neutral-300 to neutral-500. Overlays on background. |
| **Subject** | Hero object, product, 3D render | Singular per screen. Dimensional (shadows, highlights, depth). The memory point. |
| **Data** | Metrics inside object containers | Mono font. Placed inside illustrated object silhouettes, never in bare tables. |
| **UI** | Navigation, buttons, labels | Thin-line, uppercase, minimal. Hover fills with accent. |

### Typography Discipline
- **One serif moment per screen.** The display type (headings) uses Noto Serif SC. Body is always sans-serif. Never mix two serifs or two display fonts.
- **Font budget:** Max 2 typefaces per view (serif display + sans body). Mono is a third only for data/metrics.
- **Label uppercase.** All labels, nav items, and small UI text use `text-transform: uppercase` with generous letter-spacing. This creates the "exhibition label" feel.

### Spacing Semantics
- Generous margins are structural, not decorative. Large whitespace IS a design element.
- Use `--spacing-md` (16px) for component internal padding. Use `--spacing-3xl` (64px) between major sections.
- Never compress elements to fit above the fold. Let content breathe.

### Color Strategy
- **Restrained palette on UI, saturated accent on data.** Background is neutral-warm. Accent (tea green) appears on interactive elements and data highlights.
- **One accent color per screen.** Data visualizations may use a second (indigo) but it must be for data only.
- **Data gets color.** Numbers and metrics use `--accent` or `--data1`. This makes the data "pop" out of the neutral field.

### Composition Approach
- **Center-dominant for hero.** Subject in the center, floating. Background behind.
- **Asymmetric for content.** Off-center text blocks with floating data objects.
- **Squint test:** If you squint, you should see exactly three things: background texture, one dark text column, one colored accent point.

---

## 3. ANTI-PATTERNS — WHAT TO NEVER DO

1. **No pure `#000000` or `#FFFFFF`.** Every neutral is tinted warm (toward cream or warm gray). Pure extremes feel industrial, not editorial.
2. **No border-radius > 12px.** No pill buttons, no super-round cards. Sharpness communicates precision. Rounded feels generic.
3. **No flat-only design.** Every screen must have at least one dimensional/3D/layered element. Without a subject, the page collapses to generic minimalism.
4. **No traditional data tables.** Metrics must live inside illustrated physical containers (shopping cart, vessel, building silhouette, vehicle). A bare table loses the "archive" character.
5. **No nested cards.** Cards never sit inside other cards. Use dividers and spacing instead.
6. **No more than one accent color per screen for UI.** Data visualizations are exempt (they can use indigo + amber), but UI elements must use only tea green as accent.
7. **No stock photography hero images.** If a photographic background is used, it should feel culturally specific and intentional (architecture, landscape, artifact texture). Generic office/tech photos are banned.
8. **No equal-column layouts.** Always have a dominant column and a secondary column. Perfect symmetry feels corporate, not archival.
9. **No pure sans-serif display type.** Headings must use the serif (Noto Serif SC or Cormorant Garamond). Sans-serif headings lose the cultural/editorial tone.
10. **No skeleton screens.** Content appears when ready, or use a minimal loading indicator (thin line pulse). Skeleton shapes are allowed only as empty-state outline illustrations.
11. **No gradient backgrounds on UI surfaces.** Backgrounds can be photographic or flat neutral. UI panels use flat colors only.
12. **No overlapping text on busy photograph backgrounds.** Always use a surface layer or a safe zone (vignette, scrim, or mask) behind text.

---

## 4. WORKFLOW

1. **Declare fonts** — check `references/platform-mapping.md` for loading instructions
2. **Set tokens** — apply variables from `references/tokens.md`
3. **Build components** — use specs from `references/components.md`
4. **Check hierarchy** — squint test: can you tell what's most important?
5. **Verify both modes** — light and dark must both feel intentional, not derived
6. **Test extremes** — long text, empty states, single item, 100 items
7. **Platform-adapt** — consult `references/platform-mapping.md` for output conventions

---

## 5. REFERENCE FILES

| File | Contains |
|------|----------|
| `references/tokens.md` | Fonts, type scale, color system (light + dark), spacing, radii, elevation, motion, iconography |
| `references/components.md` | Cards, buttons, inputs, lists, navigation, tags, overlays, state patterns |
| `references/platform-mapping.md` | HTML/CSS, React/Tailwind — platform-specific code and loading instructions |
