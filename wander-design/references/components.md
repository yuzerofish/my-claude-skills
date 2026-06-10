# Wander — Components

## Design Language Summary

- **Soft, rounded, pill-friendly** — minimum 4px radius, buttons are pills
- **Blue-green-warm accent triad** — ocean structural, land grounding, warm for POIs
- **Illustrative and playful** — components feel like map elements, not UI chrome
- **No sharp edges** — visual language is healing and childlike

---

## Components

### Button (Primary)

| Property | Value |
|----------|-------|
| Background | `--ocean-deep` (#5499C7) |
| Color | #FFFFFF |
| Padding | 12px 28px |
| Radius | `--radius-pill` (999px) |
| Font | 15px / 700 / Nunito |
| Border | None |
| Shadow | Level 1 |
| Hover | Background → #2980B9, shadow → Level 2 |

```css
.btn-primary {
  background: var(--ocean-deep);
  color: #fff;
  padding: 12px 28px;
  border-radius: var(--radius-pill);
  font-family: 'Nunito', sans-serif;
  font-size: 15px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  box-shadow: var(--shadow-1);
  transition: all var(--motion-normal) cubic-bezier(0.34, 1.56, 0.64, 1);
}
.btn-primary:hover {
  background: #3498DB;
  box-shadow: var(--shadow-2);
}
```

### Button (Secondary)

| Property | Value |
|----------|-------|
| Background | `--surface1` (#FFFFFF) |
| Color | `--ocean-deep` (#5499C7) |
| Padding | 12px 28px |
| Radius | `--radius-pill` (999px) |
| Border | 2px solid `--ocean` (#7FB3D8) |
| Hover | Border → `--ocean-deep`, bg → `--accent-subtle` |

### Button (Ghost)

| Property | Value |
|----------|-------|
| Background | Transparent |
| Color | `--ocean-deep` |
| Padding | 8px 16px |
| Radius | `--radius-pill` |
| Hover | Background → `--accent-subtle` |

---

### Card (Default)

| Property | Value |
|----------|-------|
| Background | `--surface1` |
| Radius | `--radius-container` (16px) |
| Padding | 24px |
| Border | None |
| Elevation | Level 1 |
| Hover | Level 2, slight translateY(-2px) |

```css
.card {
  background: var(--surface1);
  border-radius: var(--radius-container);
  padding: 24px;
  box-shadow: var(--shadow-1);
  transition: all var(--motion-normal) cubic-bezier(0.34, 1.56, 0.64, 1);
}
.card:hover {
  box-shadow: var(--shadow-2);
  transform: translateY(-2px);
}
```

---

### Map Card

| Property | Value |
|----------|-------|
| Background | `--surface1` |
| Radius | `--radius-container` (16px) |
| Padding | 0 (overflow: hidden) |
| Border | None |
| Elevation | Level 1 |

Special card for containing isometric/low-poly map illustrations. Children fill the card with no padding.

---

### Input

| Property | Value |
|----------|-------|
| Background | `--surface1` (#FFFFFF) |
| Color | `--text1` |
| Radius | `--radius-pill` (999px) |
| Padding | 12px 20px |
| Border | 2px solid `--border` |
| Font | 15px / 400 / Nunito |
| Placeholder | `--text4` |
| Focus | Border → `--ocean` |

```css
.input {
  background: var(--surface1);
  color: var(--text1);
  border-radius: var(--radius-pill);
  padding: 12px 20px;
  border: 2px solid var(--border);
  font-family: 'Nunito', sans-serif;
  font-size: 15px;
  font-weight: 400;
  outline: none;
  transition: border-color var(--motion-fast) ease-out;
}
.input:focus {
  border-color: var(--ocean);
}
```

---

### Tag / Badge

| Variant | Background | Color | Use |
|---------|-----------|-------|-----|
| Default | `--accent-subtle` (#EBF5FB) | `--ocean-deep` (#5DADE2) | General labels |
| Land | `--land 50` (#EAFAF1) | `--land 500` (#45B069) | Nature/trails |
| Warm | `--apricot 50` (#FEF5E7) | `#7E5109` | Food/dining POIs |

```css
.tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 14px;
  border-radius: var(--radius-pill);
  font-family: 'Nunito', sans-serif;
  font-size: 12px;
  font-weight: 600;
}
```

---

### Navigation Link

| Property | Value |
|----------|-------|
| Color | `--text2` |
| Font | 14px / 600 / Nunito |
| Padding | 8px 16px |
| Radius | `--radius-pill` (999px) |
| Active | Background → `--accent-subtle`, color → `--ocean-deep` |
| Hover | Color → `--ocean-deep` |

---

### Divider

| Property | Value |
|----------|-------|
| Style | Dashed |
| Color | `--route` (#C5CDD4) |
| Size | 1.5px |

Dashed dividers evoke the route/path theme. Solid dividers are not used.

---

### Overlay (Modal)

| Property | Value |
|----------|-------|
| Background | `--surface1` (#FFFFFF) |
| Radius | `--radius-container` (16px) |
| Scrim | `rgba(26, 36, 51, 0.4)` |
| Padding | 32px |
| Max-width | 520px |

---

## State Patterns

### Empty State
- Illustrated placeholder (map silhouette with dashed border, compass icon)
- Centered body text: "No journeys yet"
- Primary button "Start Exploring"

### Loading State
- Compass spinner: rotating compass icon in `--ocean-deep`
- No skeleton screens — use illustrated placeholders

### Error State
- `--error` accent
- Friendly message (e.g. "Lost our way!") in `--text2`
- Ghost/outline retry button

### Disabled State
- Opacity: 0.4
- No hover/spring effects
