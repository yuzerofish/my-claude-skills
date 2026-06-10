# Archive — Components

## Design Language Summary

- **Sharp corners, thin borders, generous whitespace**
- **One 3D/illustrated subject per screen** creates the memory point
- **UI is flat and minimal** — the dimensional subject is the only depth layer
- **Data lives inside object containers** — physical metaphors for metrics

---

## Components

### Button (Primary)

| Property | Value |
|----------|-------|
| Background | `--accent` (#4A7C59) |
| Color | #FFFFFF |
| Padding | 10px 24px |
| Radius | `--radius-control` (4px) |
| Font | Label specifications (12px/500/0.05em uppercase) |
| Border | None |
| Hover | Background darkens (--accent-hover) + subtle shadow |

```css
.btn-primary {
  background: var(--accent);
  color: #fff;
  padding: 10px 24px;
  border-radius: var(--radius-control);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border: none;
  cursor: pointer;
  transition: background var(--motion-fast) ease-out;
}
.btn-primary:hover {
  background: #3A6346;
  box-shadow: 0 1px 2px rgba(0,0,0,0.04);
}
```

### Button (Secondary)

| Property | Value |
|----------|-------|
| Background | Transparent |
| Color | `--text1` |
| Padding | 10px 24px |
| Radius | `--radius-control` (4px) |
| Font | Label specifications |
| Border | 1px solid `--border-visible` |
| Hover | Border/color → `--accent` |

### Button (Ghost)

| Property | Value |
|----------|-------|
| Background | Transparent |
| Color | `--text2` |
| Padding | 6px 12px |
| Radius | `--radius-control` (4px) |
| Hover | Background → `--surface2` |

---

### Card (Default)

| Property | Value |
|----------|-------|
| Background | `--surface1` |
| Radius | `--radius-component` (6px) |
| Padding | 24px |
| Border | 1px solid `--border` |
| Elevation | None (flat) |
| Hover | `box-shadow: 0 1px 2px rgba(0,0,0,0.04)` |

```css
.card {
  background: var(--surface1);
  border-radius: var(--radius-component);
  padding: 24px;
  border: 1px solid var(--border);
  transition: box-shadow var(--motion-fast) ease-out;
}
.card:hover {
  box-shadow: 0 1px 2px rgba(0,0,0,0.04);
}
```

### Card (Highlight)

| Property | Value |
|----------|-------|
| Background | `--surface1` |
| Radius | `--radius-component` (6px) |
| Padding | 32px |
| Border | None; 3px left border in `--accent` |
| Elevation | Level 1 shadow |

Use for featured items, important metrics, call-to-action sections.

---

### Input

| Property | Value |
|----------|-------|
| Background | `--surface1` |
| Color | `--text1` |
| Radius | `--radius-control` (4px) |
| Padding | 10px 14px |
| Border | 1px solid `--border` |
| Font | Body (15px/350) |
| Placeholder | `--text4` |
| Focus | Border → `--accent`, ring: `0 0 0 2px var(--accent-subtle)` |

```css
.input {
  background: var(--surface1);
  color: var(--text1);
  border-radius: var(--radius-control);
  padding: 10px 14px;
  border: 1px solid var(--border);
  font-size: 15px;
  font-weight: 350;
  font-family: 'Inter', sans-serif;
  outline: none;
  transition: border-color var(--motion-fast) ease-out;
}
.input::placeholder {
  color: var(--text4);
}
.input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-subtle);
}
```

---

### Navigation Link

| Property | Value |
|----------|-------|
| Color | `--text2` |
| Font | Label (12px/500/0.05em uppercase) |
| Padding | 8px 0 |
| Border-bottom | 1px solid transparent |
| Hover | Color → `--accent`, border → `--accent` |
| Active | Color → `--text1`, border → `--text1` |

Archive navigation is vertical and border-driven — the active item has a full-width underline.

```css
.nav-link {
  color: var(--text2);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 8px 0;
  border-bottom: 1px solid transparent;
  transition: color var(--motion-fast) ease-out, border-color var(--motion-fast) ease-out;
}
.nav-link:hover {
  color: var(--accent);
  border-color: var(--accent);
}
.nav-link.active {
  color: var(--text1);
  border-color: var(--text1);
}
```

---

### List Item

| Property | Value |
|----------|-------|
| Padding | 12px 16px |
| Radius | `--radius-element` (2px) |
| Border | None |
| Hover | Background → `--surface2` |

---

### Tag

| Property | Value |
|----------|-------|
| Background | `--surface2` |
| Color | `--text2` |
| Radius | `--radius-element` (2px) |
| Padding | 2px 8px |
| Font | Caption (11px/400) |

### Tag (Accent)

| Property | Value |
|----------|-------|
| Background | `--accent-subtle` |
| Color | `--accent` |
| Radius | `--radius-element` (2px) |
| Padding | 2px 8px |
| Font | Caption (11px/500) |

---

### Data Container

**The signature Archive component.** A physical-object silhouette (shopping cart, vessel, building, vehicle) that acts as a visual container for metrics. This replaces traditional data cards and tables.

```html
<div class="data-container">
  <!-- Object illustration (SVG silhouette) -->
  <svg class="data-container__illustration" viewBox="0 0 240 160">
    <!-- Object shape — e.g. shopping cart outline -->
    <path d="..." fill="none" stroke="var(--border)" stroke-width="1.5"/>
  </svg>
  <!-- Data overlaid inside -->
  <div class="data-container__metrics">
    <span class="data-container__value">128</span>
    <span class="data-container__label">Countries</span>
  </div>
</div>
```

```css
.data-container {
  position: relative;
  background: var(--surface1);
  border-radius: var(--radius-component);
  padding: 24px;
  border: 1px solid var(--border);
  text-align: center;
}
.data-container__illustration {
  width: 100%;
  max-width: 240px;
  margin: 0 auto;
  opacity: 0.6;
}
.data-container__metrics {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}
.data-container__value {
  display: block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 2rem;
  font-weight: 400;
  color: var(--accent);
  line-height: 1;
}
.data-container__label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text2);
  margin-top: 4px;
}
```

---

### Divider

| Property | Value |
|----------|-------|
| Style | Solid |
| Color | `--border` |
| Size | 1px |

---

### Overlay (Modal)

| Property | Value |
|----------|-------|
| Background | `--background` (elevated surface) |
| Radius | `--radius-overlay` (12px) |
| Scrim | `rgba(20, 18, 16, 0.6)` |
| Padding | 32px |
| Max-width | 480px (narrow), 640px (wide) |

---

## State Patterns

### Empty State
- Large outline illustration of the relevant object silhouette
- Centered body text in `--text2`
- Optional ghost button for primary action
- "Nothing here yet" in label style

### Loading State
- Minimal: thin-line pulse animation at the top of the content area
- No skeleton screens. Use thin inline spinner (`<div class="spinner">`) in `--accent`
- For data containers: show the object silhouette in `--border` with pulse

### Error State
- `--error` accent on the problematic element
- Description text in `--text2` with error detail
- Retry button (secondary style)

### Disabled State
- Opacity: 0.4
- Cursor: not-allowed
- No hover effects
