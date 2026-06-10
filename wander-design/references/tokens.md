# Wander — Tokens

## 0. PRIMITIVES

### Color Ramps

**Neutral** (warm-tinted)

| Step | Hex | Use |
|------|-----|-----|
| 50 | `#FDFDFD` | Pure light |
| 100 | `#F8F9FA` | Light background |
| 200 | `#F0F2F4` | Light surfaces |
| 300 | `#E0E4E8` | Borders (light) |
| 400 | `#BDC3C7` | Route lines |
| 500 | `#AABBC8` | Muted text |
| 600 | `#8A9BAA` | Secondary text |
| 700 | `#6C7A89` | Strong text (dark) |
| 800 | `#4A5566` | Dark surfaces |
| 850 | `#3A4554` | Dark surface 2 |
| 900 | `#2C3E50` | Primary text |
| 950 | `#1A2433` | Dark background |

**Ocean**

| Step | Hex |
|------|-----|
| 50 | `#EBF5FB` |
| 100 | `#D4E6F1` |
| 200 | `#A9CCE3` |
| 300 | `#7FB3D8` — primary ocean |
| 400 | `#5499C7` — interactive accent |
| 500 | `#2980B9` |
| 600 | `#2471A3` |
| 700 | `#1F618D` |
| 800 | `#1A5276` |
| 900 | `#154360` |
| 950 | `#0E2B3E` |

**Land**

| Step | Hex |
|------|-----|
| 50 | `#E8F8F0` |
| 100 | `#D1F2E0` |
| 200 | `#A3E4C1` — primary land |
| 300 | `#76D7A1` — deep land |
| 400 | `#58D68D` |
| 500 | `#2ECC71` |
| 600 | `#27AE60` |
| 700 | `#1E8449` |
| 800 | `#145A32` |
| 900 | `#0D3B20` |

**Warm Accents**

| Role | 50 | 200/300 | 900 |
|------|-----|---------|-----|
| Yellow | `#FEF9E7` | `#F9E79F` | `#7D6608` |
| Pink | `#FDEDEC` | `#EC7063` | `#7B241C` |
| Apricot | `#FEF5E7` | `#F5A623` | `#7E5109` |

### Spacing Primitives

`0, 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`

### Radii Primitives

`0, 4, 8, 12, 16, 20, 24, 999`

---

## 1. TYPOGRAPHY

### Font Stack

| Role | Font | Weight | Use |
|------|------|--------|-----|
| **Display** | `"Nunito"` | 800 | Hero titles, journey names |
| **Body / UI** | `"Nunito"` | 400 | Body text, descriptions |
| **Map Label** | `"Nunito"` | 600 | Map POI names, route labels |

**Font rationale:** Nunito's rounded terminals, open counters, and balanced proportions perfectly match Wander's healing, childlike character. Its superfamily covers all roles (display → body → map label) with consistent DNA. Quicksand is listed as a fallback only — Nunito is the intended typeface.

### Type Scale

| Token | Size | Line Height | Letter Spacing | Weight | Use |
|-------|------|-------------|----------------|--------|-----|
| `--display` | clamp(32px, 4.5vw, 56px) | 1.15 | -0.01em | 800 | Hero titles, journey names |
| `--h1` | clamp(24px, 3vw, 38px) | 1.25 | 0 | 700 | Section headings |
| `--h2` | clamp(20px, 2.5vw, 28px) | 1.3 | 0 | 600 | Subsection titles |
| `--h3` | 17px | 1.4 | 0 | 600 | Card titles, POI names |
| `--body` | 15px | 1.6 | 0 | 400 | Body text, descriptions |
| `--body-sm` | 13px | 1.5 | 0 | 400 | Secondary text |
| `--caption` | 11px | 1.4 | 0.02em | 500 | Timestamps, footnotes |
| `--label` | 12px | 1.3 | 0.03em | 700 | Button text, badges (uppercase) |
| `--map-label` | 14px | 1.2 | 0 | 600 | Map location names, markers |

### Typographic Rules

- **Nunito everywhere.** No font mixing. Wander is a single-typeface system.
- **Map labels weight 600** — slightly bolder than body for legibility over map backgrounds.
- **Line length:** 60-75 characters for body text. Map labels should be short (1-3 words).

---

## 2. COLOR SYSTEM (Semantic Tokens)

### Light Mode

| Token | Hex | Role |
|-------|-----|------|
| `--background` | `#F8F9FA` | Page/canvas background |
| `--surface1` | `#FFFFFF` | Card, elevated surface |
| `--surface2` | `#F0F2F4` | Secondary surface |
| `--surface3` | `#E0E4E8` | Tertiary surface |
| `--border` | `#E0E4E8` | Subtle borders |
| `--border-visible` | `#AABBC8` | Intentional borders |
| `--text1` | `#2C3E50` | Primary text |
| `--text2` | `#6C7A89` | Secondary text |
| `--text3` | `#8A9BAA` | Tertiary text |
| `--text4` | `#AABBC8` | Disabled text |
| `--ocean` | `#7FB3D8` | Ocean/water areas |
| `--ocean-deep` | `#5499C7` | Interactive accent |
| `--land` | `#A3E4C1` | Land/vegetation |
| `--land-deep` | `#76D7A1` | Deep land |
| `--accent-1` | `#F9E79F` | Yellow — speed/rating |
| `--accent-2` | `#EC7063` | Pink — highlight/recommend |
| `--accent-3` | `#F5A623` | Apricot — cost/distance |
| `--route` | `#BDC3C7` | Path/route dashed lines |
| `--accent` | `#5499C7` | Primary interactive color |
| `--accent-subtle` | `#EBF5FB` | Tinted background |
| `--success` | `#45B069` | Success states |
| `--warning` | `#F4D03F` | Warning states |
| `--error` | `#E74C3C` | Error states |

### Dark Mode

| Token | Hex | Role |
|-------|-----|------|
| `--background` | `#1A2433` | Page background |
| `--surface1` | `#2C3E50` | Card, elevated surface |
| `--surface2` | `#3A4554` | Secondary surface |
| `--surface3` | `#4A5566` | Tertiary surface |
| `--border` | `#4A5566` | Subtle borders |
| `--border-visible` | `#8A9BAA` | Intentional borders |
| `--text1` | `#F8F9FA` | Primary text |
| `--text2` | `#AABBC8` | Secondary text |
| `--text3` | `#8A9BAA` | Tertiary text |
| `--text4` | `#6C7A89` | Disabled text |
| `--ocean` | `#5499C7` | Ocean/water areas |
| `--ocean-deep` | `#2980B9` | Interactive accent |
| `--land` | `#76D7A1` | Land/vegetation |
| `--land-deep` | `#2ECC71` | Deep land |
| `--accent-1` | `#F9E79F` | Yellow accents |
| `--accent-2` | `#EC7063` | Pink accents |
| `--accent-3` | `#F5A623` | Apricot accents |
| `--route` | `#8A9BAA` | Path dashed lines |
| `--accent` | `#7FB3D8` | Primary interactive |
| `--accent-subtle` | `#2C3E50` | Tinted background |
| `--success` | `#45B069` | Success |
| `--warning` | `#F4D03F` | Warning |
| `--error` | `#E74C3C` | Error |

---

## 3. SPACING

| Token | Value | Use |
|-------|-------|-----|
| `--space-2xs` | 2px | Micro gap |
| `--space-xs` | 4px | Tight inner |
| `--space-sm` | 8px | Element gap |
| `--space-md` | 16px | Component inner |
| `--space-lg` | 24px | Card padding |
| `--space-xl` | 32px | Section inner |
| `--space-2xl` | 48px | Between groups |
| `--space-3xl` | 64px | Major sections |
| `--space-4xl` | 80px | Page breaks |
| `--space-5xl` | 96px | Hero spacing |

---

## 4. RADII

| Token | Value | Use |
|-------|-------|-----|
| `--radius-element` | 4px | Small controls |
| `--radius-control` | 8px | Buttons, inputs |
| `--radius-component` | 12px | Cards, panels |
| `--radius-container` | 16px | Modals, sheets |
| `--radius-pill` | 999px | Tags, pills |

**Corner philosophy:** Soft to round. Everything has noticeable rounding. Pill shapes for interactive elements (buttons, tags). Minimum 4px for the tiniest elements.

---

## 5. ELEVATION

| Level | Value | Use |
|-------|-------|-----|
| 0 | `none` | Flat surfaces |
| 1 | `0 2px 8px rgba(93,173,226,0.12), 0 1px 2px rgba(0,0,0,0.04)` | Cards, buttons |
| 2 | `0 4px 16px rgba(93,173,226,0.15), 0 2px 4px rgba(0,0,0,0.06)` | Modals, elevated |

**Elevation strategy: Subtle with blue cast.** Shadows are soft and slightly blue-tinted to match the ocean theme. Hard/dark shadows look mechanical. Always use the blue-tinted shadow formula.

---

## 6. MOTION

| Property | Value |
|----------|-------|
| Personality | Playful |
| Easing | `cubic-bezier(0.34, 1.56, 0.64, 1)` — spring overshoot |
| Fast | 200ms |
| Normal | 300ms |
| Slow | 500ms |

### Motion Rules
- **Spring overshoot for interactive elements.** Buttons, cards, toggles — the slight bounce feels alive and playful.
- **Drift for map backgrounds.** Ocean/land areas can have a very slow drift (60s+ cycle) for ambient life.
- **Route animation.** Path lines should animate in (`stroke-dashoffset` animation) when entering viewport.
- **No mechanical/fast transitions.** Everything gets at least 200ms. Instant feels wrong.

---

## 7. ICONOGRAPHY

| Property | Value |
|----------|-------|
| Kit | Phosphor (regular weight) |
| CDN | `https://unpkg.com/@phosphor-icons/web@2/src/regular/style.css` |
| Class prefix | `ph ph-` |
| Style | Rounded terminals, outline+fill mix |
| Match | Medium — replace with custom hand-drawn set for production |
