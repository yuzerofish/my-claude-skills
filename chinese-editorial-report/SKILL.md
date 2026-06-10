---
name: chinese-editorial-report
description: "Chinese editorial report style — dark ink backgrounds, cinnabar red accents, gold highlights, Noto Serif SC + ZCOOL QingKe HuangYou typography for Chinese content. Use whenever the user asks to create a Chinese-language report, research paper, policy analysis, editorial layout, or long-form Chinese content page. Triggers on: Chinese research report, 调研报告, 政策分析, long-form Chinese editorial, Chinese magazine-style layout, Chinese publication design."
---

# Chinese Editorial Report Design System

Generate a complete HTML page with embedded CSS and JS for a Chinese-language editorial report / research paper landing page. The design evokes an authoritative, refined, magazine-like feel — think high-end Chinese policy journal meets digital publication.

## Design Philosophy

This is NOT a generic blog or article layout. It is an **editorial report** — authoritative, research-heavy, visually structured. The reader should feel they are reading a serious publication, not a personal blog. Every element should communicate: *this is well-researched, this matters, this is credible.*

The visual language draws from Chinese ink painting and seal engraving — dark, grounding tones; warm earthy paper; precise red accents like cinnabar seal stamps; restrained gold highlights for points of emphasis. The overall feel is **refined, weighty, and editorial**.

## Core Design Tokens

### Color Palette
```css
--cinnabar: #c03a2b;        /* PRIMARY ACCENT — use for numbers, emphasis, borders */
--cinnabar-light: #e85d4a;  /* HOVER STATE — for interactive element highlights */
--cinnabar-dark: #8a1e12;   /* DEEP ACCENT — sparingly */
--ink: #0d0a08;             /* DARKEST — hero backgrounds, dark sections, table headers */
--ink-80: #1a1512;          /* NEAR BLACK — secondary dark backgrounds */
--ink-60: #2a2420;          /* DARK BROWN — tertiary dark */
--gold: #d4a448;            /* SECONDARY ACCENT — badges, tags, secondary highlights */
--gold-light: #e8c56a;      /* GOLD HOVER */
--paper: #f5f0e8;           /* PAGE BG — warm off-white, not pure white */
--paper-dark: #e8e0d2;      /* CARD BORDER / DIVIDER */
--paper-darker: #d5ccbc;    /* SUBTLE BORDERS */
--text-primary: #1a1512;    /* MAIN TEXT — dark, high readability */
--text-secondary: #5a4e44;  /* BODY TEXT — muted brown-gray */
--text-muted: #8a7e74;      /* CAPTIONS / META */
--white: #fcfaf7;           /* CARD BACKGROUND — warm white */
```

### Typography
Use Google Fonts CDN. ALWAYS load these three:
```html
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700;900&family=Noto+Sans+SC:wght@300;400;500;700&family=ZCOOL+QingKe+HuangYou&display=swap" rel="stylesheet">
```

- **Display/Headers** (`font-family: 'Noto Serif SC', serif`): Use for all section titles, card titles, large numbers, hero heading. Weights: 700 (default heading), 900 (hero).
- **Body** (`font-family: 'Noto Sans SC', sans-serif`): Use for all body text, captions, sidebar, tables, navigation. Weights: 300-500.
- **Accent/Logo** (`font-family: 'ZCOOL QingKe HuangYou', sans-serif`): Use sparingly — sidebar logo, decorative label. Unique geometric display feel.

### Texture & Atmosphere
- ALWAYS add a **noise/grain texture overlay** to the body for a tactile, print-like feel:
```css
body::before {
  content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 9999; opacity: 0.03;
  background-image: url("data:image/svg+xml,...");
}
```
- ALWAYS add a **floating accent circle** (fixed position, bottom-right, radial gradient cinnabar → transparent, opacity ~0.04) as a subtle atmospheric element.
- Use **gradient backgrounds** on the hero section: `linear-gradient(135deg, var(--ink) 0%, var(--ink-80) 50%, var(--ink-60) 100%)`
- Hero should have a subtle **radial gradient glow** (`radial-gradient(circle, rgba(192,58,43,0.08) 0%, transparent 70%)`) in the upper-right as a diffused light source.

## Page Structure

### 1. Sidebar (Fixed Left)
- `position: fixed`, `width: 240px`, `height: 100vh`, background `var(--ink)`
- Contains: logo (ZCOOL font, cinnabar-light color), English subtitle (muted, uppercase, small), nav links, tagline at bottom
- Nav links: dark text on dark bg, left-border accent on hover (cinnabar-light), active state with border + indicator dot
- Responsive: on mobile (<768px) collapse the sidebar to a horizontal bar, hide nav links

### 2. Main Content Area
- `margin-left: 240px` to account for fixed sidebar
- Sections are `max-width: 1000px` with generous padding (`80px` on desktop, `40px` on tablet, `24px` on mobile)

### 3. Hero Section
- Full-width dark background (`var(--ink)` gradient), with:
  - **Badge** — gold border, uppercase, small text, indicating the type of document
  - **Title H1** — Noto Serif SC 900, massive (`clamp(36px, 5vw, 64px)`), white, with a cinnabar-red `<span>` for emphasis
  - **Subtitle** — muted white text, max-width ~560px
  - **Stats row** — 3-4 key data points, each with a large number and small uppercase label
- Bottom border glow: `linear-gradient(90deg, transparent, var(--cinnabar), var(--gold), transparent)`

### 4. Section Pattern
Each section follows this structure:
```html
<section class="section fade-in" id="section-id">
  <div class="section-header">
    <div class="section-number">01</div>
    <h2>Section Title</h2>
    <p>Section description / context.</p>
  </div>
  <!-- content -->
</section>
```
- **Section number**: Noto Serif SC, 14px, bold, cinnabar, letter-spacing 3px
- **H2**: 32px, Noto Serif SC 700, with a 40px red underline (`::after`)
- **Section divider**: `hr.section-divider` between sections — 1px line with gradient fade

### 5. Card Grids
Three standard grid configurations:
- `.cards-2` — two-column (pair of related topics)
- `.cards-3` — three-column (breaking a category into subtopics)
- `.cards-4` — four-column (dense data, rarely needed)

Card styling:
- Background: `var(--white)`, border-radius 12px, padding 28px, subtle shadow
- Card icon: 40px square with rounded corners, colored background (`.red`, `.gold`, `.ink`)
- Card title: Noto Serif SC, 17px, bold
- Card body text: 13.5px, `var(--text-secondary)`, 1.7 line-height
- Card list items: small dot bullets (use `::before` pseudo-element, 6px circle). Danger items get red dots, warn items get gold dots
- Optional hover lift: `translateY(-2px)` + deeper shadow

### 6. Table
- Wrapped in `.table-wrap` for horizontal scroll on mobile
- Table head: `var(--ink)` background, white text, uppercase, small
- Table body: alternating clean rows, subtle hover highlight (cinnabar-tinted)
- Use `.wrong` (cinnabar color) and `.right` (green `#2d7a4a`) classes for comparison tables

### 7. Info Box
- Background `var(--white)`, left border accent (3px, cinnabar or gold)
- Rounded right corners only (0 12px 12px 0)
- Use for: tips, warnings, callout notes
- `.info-box.gold` variant for secondary accent

### 8. Tabbed Content (Optional, for multi-platform/multi-category content)
- Tab bar: horizontal flex, white background tabs with border, active tab gets `var(--ink)` background
- Content panels: hidden by default, `.active` class toggles display
- Include a simple JS click-handler for tab switching

### 9. Timeline (Optional, for chronological data)
- Vertical left border line, each item has a red dot marker
- `.year` class in cinnabar Serif font, description below
- Last item has no bottom border

### 10. Word Cloud (Optional, for tags/keywords)
- Flex-wrap container of `.word-item` spans
- `.word-item.danger` gets cinnabar tint for high-risk items
- Subtle hover scale effect

### 11. Summary List (Optional, dark background variant)
- Background `var(--ink)` instead of white
- Items with large red numbers (`28px`, Noto Serif SC 900)
- White headings, muted descriptions

### 12. Footer
- Background `var(--ink-80)`, small muted text, centered on mobile

## Animations
- `.fade-in` class: opacity 0 → 1, translateY 20px → 0, 0.6s ease-out
- Stagger by `nth-child` for card grids (delay 0.1s, 0.2s, 0.3s, 0.4s)
- Smooth scroll for anchor links: `html { scroll-behavior: smooth; }`
- Card hover: subtle lift (`translateY(-2px)`)
- Sidebar nav: color + border transition on hover

## Responsive Breakpoints
- **1024px**: Shrink sidebar width to 200px, reduce padding, switch 3-4 column grids to 2
- **768px**: Collapse sidebar to horizontal bar, hide nav, content goes full-width, all grids → 1 column, reduce font sizes

## JavaScript
Include in-page JS for:
1. Tab switching (platform tabs component)
2. Scroll-based sidebar active section highlighting (IntersectionObserver or `getBoundingClientRect` approach)
3. No external dependencies — vanilla JS only

## Example Components Usage

When structuring content:
- **Hero + section-header + cards** = default content block
- **Section-header + table** = comparison / reference data
- **Section-header + tabs + platform cards** = multi-category deep-dive
- **Section-header + timeline** = chronology / history
- **Section-header + word cloud** = keyword/tag display
- **Dark section + summary list** = conclusions / key takeaways

## Content Structure Guidance

Chinese editorial reports work best when:
1. Content is broken into numbered sections (01, 02, 03...)
2. Each section opens with a framing paragraph (the "why this matters")
3. Data points are surfaced early — stats in hero, key numbers in cards
4. Comparisons are explicit (before/after, wrong/right, X vs Y)
5. Takeaways are consolidated in a final dark-background summary section

## Golden Rule
The style should feel **editorial and researched**, not like a blog or portfolio. Keep it serious, restrained, and weighty. Red (cinnabar) is the primary accent — use it deliberately, never gratuitously. Gold is for secondary emphasis. The paper background provides warmth. The ink dark sections provide gravity.
