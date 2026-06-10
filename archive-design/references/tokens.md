# Archive — Tokens

## 0. PRIMITIVES

Raw scales derived from the brand. These are the building blocks — semantic tokens reference them.

### Color Ramps

**Neutral** (warm-tinted)

| Step | Hex | Use |
|------|-----|-----|
| 50 | `#FBF8F5` | Lightest background |
| 100 | `#F5F0EB` | Light surfaces |
| 150 | `#EDE8E2` | Secondary surfaces |
| 200 | `#E4DED6` | Borders, dividers (light) |
| 300 | `#D5CDC3` | Strong borders (light) |
| 400 | `#B8ADA0` | Placeholder text |
| 500 | `#9A8D7E` | Muted text |
| 600 | `#7A6D5E` | Secondary text |
| 700 | `#5C5043` | Strong borders (dark) |
| 800 | `#3D342B` | Dark surfaces |
| 850 | `#2C2825` | Primary text (light mode) |
| 900 | `#1E1B18` | Darkest surface |
| 950 | `#141210` | Near-black background |

**Brand (Tea Green)**

| Step | Hex |
|------|-----|
| 50 | `#EDF5EF` |
| 100 | `#DAEBDE` |
| 200 | `#B5D7BE` |
| 300 | `#90C39E` |
| 400 | `#6BA07E` |
| 500 | `#4A7C59` — primary accent |
| 600 | `#3A6346` |
| 700 | `#2A4A33` |
| 800 | `#1A3120` |
| 900 | `#0D1A12` |
| 950 | `#060D08` |

**Status Colors**

| Color | 50 (bg tint) | 500 (foreground) | 900 (dark tint) |
|-------|-------------|-----------------|-----------------|
| Red | `#FEF2F2` | `#DC2626` | `#7F1D1D` |
| Green | `#F0FDF4` | `#4AB66A` | `#14532D` |
| Amber | `#FFF9EB` | `#D4942B` | `#5C3A0A` |

**Data Colors**

| Role | Hex |
|------|-----|
| Data 1 (primary viz) | `#2B5797` (indigo) |
| Data 2 (secondary viz) | `#6BA07E` (tea green) |
| Data 3 (tertiary) | `#D4942B` (amber) |

### Spacing Primitives

`0, 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128`

### Radii Primitives

`0, 2, 4, 6, 8, 12, 16`

---

## 1. TYPOGRAPHY

### Font Stack

| Role | Font | Fallback | Weight | Use |
|------|------|----------|--------|-----|
| **Display** | `"Noto Serif SC"` | `"Cormorant Garamond", serif` | 700 | Screen titles, hero numbers |
| **Body / UI** | `"Inter"` | `"Noto Sans SC", sans-serif` | 350 | Body text, descriptions, UI labels |
| **Mono** | `"JetBrains Mono"` | `monospace` | 400 | Metrics, data values, technical identifiers |

### Mono Font Rules

**`mono_for_code`: false** · **`mono_for_metrics`: true**

Archive is a content-rich visual language, not a developer tool. Code snippets use the body font. However, all numeric/metric data values use JetBrains Mono — this creates visual distinction for data points in the "object containers" and reinforces the data-narrative character.

### Font Rationale

Noto Serif SC was chosen for display because its Song/Ming calligraphy structure provides the cultural/editorial weight that Archive requires — its horizontal strokes and balanced contrast evoke tradition without being decorative. Inter at weight 350 provides an unusually light body that creates the "thin-line" character without sacrificing readability. JetBrains Mono at 400 gives data a precise, instrumentation-like feel that differentiates it from editorial content.

### Type Scale

| Token | Size | Line Height | Letter Spacing | Weight | Use |
|-------|------|-------------|----------------|--------|-----|
| `--display` | clamp(36px, 5vw, 64px) | 1.15 | -0.02em | 700 | Hero numbers, screen titles |
| `--h1` | clamp(28px, 3.5vw, 42px) | 1.25 | -0.01em | 600 | Section headings |
| `--h2` | clamp(22px, 2.5vw, 30px) | 1.3 | 0 | 500 | Subsection titles, card titles |
| `--h3` | 18px | 1.4 | 0 | 500 | Minor headers, data labels |
| `--body` | 15px | 1.6 | 0.01em | 350 | Body text, descriptions |
| `--body-sm` | 13px | 1.5 | 0.01em | 350 | Secondary text, notes |
| `--caption` | 11px | 1.4 | 0.03em | 400 | Timestamps, footnotes |
| `--label` | 12px | 1.3 | 0.05em | 500 | Micro-labels, metadata (uppercase) |
| `--mono` | 13px | 1.5 | 0 | 400 | Metrics, data values |

### Typographic Rules

- **Display serif, body sans — never reverse.** Only the serif font is used for headings. Body is always sans-serif.
- **Labels are always uppercase** with generous letter-spacing (0.05em). This is the "museum label" convention.
- **Max 1 serif per screen.** A heading + subheading can both be serif, but body text is never serif.
- **Body weight 350 is intentional.** The lightness creates visual contrast against the heavier display type. Do not increase body weight.
- **Line length:** paragraphs should target 60-75 characters. Use max-width containers.

---

## 2. COLOR SYSTEM (Semantic Tokens)

### Light Mode

| Token | Hex | Role |
|-------|-----|------|
| `--background` | `#FBF8F5` | Page/canvas background |
| `--surface1` | `#F5F0EB` | Primary elevated surface (cards) |
| `--surface2` | `#EDE8E2` | Secondary surface (nested, grouped) |
| `--surface3` | `#E4DED6` | Tertiary surface (inputs, wells) |
| `--border` | `#E4DED6` | Subtle/decorative borders |
| `--border-visible` | `#B8ADA0` | Intentional borders |
| `--text1` | `#2C2825` | Primary text (headings, body) |
| `--text2` | `#7A6D5E` | Secondary text (descriptions, labels) |
| `--text3` | `#9A8D7E` | Tertiary text (placeholders, timestamps) |
| `--text4` | `#B8ADA0` | Disabled text |
| `--accent` | `#4A7C59` | Primary interactive color |
| `--accent-subtle` | `#EDF5EF` | Tinted backgrounds for accent |
| `--data1` | `#2B5797` | Data visualization primary |
| `--data2` | `#6BA07E` | Data visualization secondary |
| `--data3` | `#D4942B` | Data visualization tertiary |
| `--success` | `#4AB66A` | Positive states |
| `--warning` | `#D4942B` | Caution states |
| `--error` | `#DC2626` | Destructive/error states |

### Dark Mode

| Token | Hex | Role |
|-------|-----|------|
| `--background` | `#141210` | Page/canvas background |
| `--surface1` | `#1E1B18` | Primary elevated surface (cards) |
| `--surface2` | `#2C2825` | Secondary surface (nested, grouped) |
| `--surface3` | `#3D342B` | Tertiary surface (inputs, wells) |
| `--border` | `#3D342B` | Subtle/decorative borders |
| `--border-visible` | `#7A6D5E` | Intentional borders |
| `--text1` | `#FBF8F5` | Primary text |
| `--text2` | `#B8ADA0` | Secondary text |
| `--text3` | `#9A8D7E` | Tertiary text |
| `--text4` | `#7A6D5E` | Disabled text |
| `--accent` | `#6BA07E` | Primary interactive color |
| `--accent-subtle` | `#060D08` | Tinted backgrounds for accent |
| `--data1` | `#5E7FC4` | Data visualization primary |
| `--data2` | `#6BA07E` | Data visualization secondary |
| `--data3` | `#D4942B` | Data visualization tertiary |
| `--success` | `#4AB66A` | Positive states |
| `--warning` | `#D4942B` | Caution states |
| `--error` | `#DC2626` | Destructive/error states |

---

## 3. SPACING

| Token | Value | Use |
|-------|-------|-----|
| `--space-2xs` | 2px | Icon gap, micro adjustment |
| `--space-xs` | 4px | Tight inner padding |
| `--space-sm` | 8px | Element spacing, inline gaps |
| `--space-md` | 16px | Component inner padding |
| `--space-lg` | 24px | Card content padding |
| `--space-xl` | 32px | Section inner spacing |
| `--space-2xl` | 48px | Between component groups |
| `--space-3xl` | 64px | Between major sections |
| `--space-4xl` | 96px | Page section breaks |
| `--space-5xl` | 128px | Hero/landing spacing |

---

## 4. RADII

| Token | Value | Use |
|-------|-------|-----|
| `--radius-element` | 2px | Small controls, checkboxes |
| `--radius-control` | 4px | Buttons, input fields |
| `--radius-component` | 6px | Cards, panels |
| `--radius-container` | 8px | Modals, sheets |
| `--radius-overlay` | 12px | Large overlays |

**Corner philosophy:** Sharp to soft, never round. All radii are small (max 12px). No pill/999 values. Archive communicates precision through angularity. If in doubt, use the smaller radius.

---

## 5. ELEVATION

| Level | Value | Use |
|-------|-------|-----|
| 0 | `none` | Default cards, surfaces |
| 1 | `0 1px 2px rgba(0,0,0,0.04)` | Subtle lift (hover) |
| 2 | `0 2px 8px rgba(0,0,0,0.06)` | Modals, dropdowns |

**Elevation strategy: Flat.** Depth comes from border + background change, not shadows. The subject (3D element) provides the only real depth in the composition. UI surfaces stay flat.

---

## 6. MOTION

| Property | Value |
|----------|-------|
| Personality | Narrative |
| Easing | `ease-out` |
| Fast | 150ms |
| Normal | 250ms |
| Slow | 400ms |
| Scroll-triggered | Yes (scroll narrative) |

### Motion Rules

- **UI interactions** use fast ease-out (150ms). Buttons, hover states, transitions — quick and crisp.
- **Scroll reveals** use slow ease-out (400ms). Content should drift into view as the user scrolls, creating a "exploring the archive" feeling.
- **Hero elements** can use a slow pulse or drift animation (background texture floating).
- **Never bounce or spring.** Archive motion is deliberate, not playful.

---

## 7. ICONOGRAPHY

| Property | Value |
|----------|-------|
| Kit | [Lucide](https://lucide.dev) (thin weight) |
| CDN | `https://unpkg.com/lucide-static@latest/font/lucide.css` |
| Class prefix | `lucide lucide-` |
| Style | Outline-only, 1.5px stroke, sharp terminals, geometric |
| Match | High — Lucide's thin geometric form aligns with Archive's thin-line character |

**Icon rules:** Use outline only, never filled variants. Prefer the most minimal glyph. Icons should support content, not compete with it.
