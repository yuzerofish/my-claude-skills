# Wander — Platform Mapping

---

## HTML / CSS

### Font Loading

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<!-- Icon kit (Phosphor) -->
<link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2/src/regular/style.css">
```

### CSS Custom Properties

```css
:root {
  /* Colors - Light */
  --background: #F8F9FA;
  --bg: #F8F9FA;
  --surface1: #FFFFFF;
  --surface2: #F0F2F4;
  --surface3: #E0E4E8;
  --border: #E0E4E8;
  --border-visible: #AABBC8;
  --text1: #2C3E50;
  --text2: #6C7A89;
  --text3: #8A9BAA;
  --text4: #AABBC8;
  --ocean: #7FB3D8;
  --ocean-deep: #5499C7;
  --land: #A3E4C1;
  --land-deep: #76D7A1;
  --accent-1: #F9E79F;
  --accent-2: #EC7063;
  --accent-3: #F5A623;
  --route: #BDC3C7;
  --accent: #5499C7;
  --accent-subtle: #EBF5FB;
  --success: #45B069;
  --warning: #F4D03F;
  --error: #E74C3C;

  /* Typography */
  --font-primary: 'Nunito', 'Quicksand', sans-serif;
  --display: clamp(32px, 4.5vw, 56px);
  --h1: clamp(24px, 3vw, 38px);
  --h2: clamp(20px, 2.5vw, 28px);
  --h3: 17px;
  --body: 15px;
  --body-sm: 13px;
  --caption: 11px;
  --label: 12px;
  --map-label: 14px;

  /* Spacing */
  --space-2xs: 2px;
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;
  --space-3xl: 64px;
  --space-4xl: 80px;
  --space-5xl: 96px;

  /* Radii */
  --radius-element: 4px;
  --radius-control: 8px;
  --radius-component: 12px;
  --radius-container: 16px;
  --radius-pill: 999px;

  /* Elevation */
  --shadow-1: 0 2px 8px rgba(93,173,226,0.12), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-2: 0 4px 16px rgba(93,173,226,0.15), 0 2px 4px rgba(0,0,0,0.06);

  /* Motion */
  --motion-fast: 200ms;
  --motion-normal: 300ms;
  --motion-slow: 500ms;
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Dark Mode */
[data-theme="dark"] {
  --background: #1A2433;
  --bg: #1A2433;
  --surface1: #2C3E50;
  --surface2: #3A4554;
  --surface3: #4A5566;
  --border: #4A5566;
  --border-visible: #8A9BAA;
  --text1: #F8F9FA;
  --text2: #AABBC8;
  --text3: #8A9BAA;
  --text4: #6C7A89;
  --ocean: #5499C7;
  --ocean-deep: #2980B9;
  --land: #76D7A1;
  --land-deep: #2ECC71;
  --accent-1: #F9E79F;
  --accent-2: #EC7063;
  --accent-3: #F5A623;
  --route: #8A9BAA;
  --accent: #7FB3D8;
  --accent-subtle: #2C3E50;
}
```

### Base Styles

```css
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-font-smoothing: antialiased; }

body {
  margin: 0;
  padding: 0;
  background: var(--background);
  color: var(--text1);
  font-family: var(--font-primary);
  font-size: var(--body);
  font-weight: 400;
  line-height: 1.6;
}

h1, h2, h3 {
  font-family: var(--font-primary);
  font-weight: 700;
  margin: 0;
}

a {
  color: var(--accent);
  text-decoration: none;
}
```

---

## React / Tailwind CSS

### Tailwind Config

```js
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#F8F9FA',
        surface: { 1: '#FFFFFF', 2: '#F0F2F4', 3: '#E0E4E8' },
        border: { DEFAULT: '#E0E4E8', visible: '#AABBC8' },
        text: { 1: '#2C3E50', 2: '#6C7A89', 3: '#8A9BAA', 4: '#AABBC8' },
        ocean: { DEFAULT: '#7FB3D8', deep: '#5499C7' },
        land: { DEFAULT: '#A3E4C1', deep: '#76D7A1' },
        accent: { 1: '#F9E79F', 2: '#EC7063', 3: '#F5A623' },
        route: '#BDC3C7',
        success: '#45B069',
        warning: '#F4D03F',
        error: '#E74C3C',
      },
      fontFamily: {
        primary: ['Nunito', 'Quicksand', 'sans-serif'],
      },
      fontSize: {
        display: ['clamp(32px, 4.5vw, 56px)', { lineHeight: '1.15', fontWeight: '800' }],
        h1: ['clamp(24px, 3vw, 38px)', { lineHeight: '1.25', fontWeight: '700' }],
        h2: ['clamp(20px, 2.5vw, 28px)', { lineHeight: '1.3', fontWeight: '600' }],
        h3: ['17px', { lineHeight: '1.4', fontWeight: '600' }],
        body: ['15px', { lineHeight: '1.6', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '1.5', fontWeight: '400' }],
        caption: ['11px', { lineHeight: '1.4', fontWeight: '500' }],
        label: ['12px', { lineHeight: '1.3', fontWeight: '700' }],
        'map-label': ['14px', { lineHeight: '1.2', fontWeight: '600' }],
      },
      borderRadius: {
        element: '4px',
        control: '8px',
        component: '12px',
        container: '16px',
        pill: '999px',
      },
      boxShadow: {
        soft: '0 2px 8px rgba(93,173,226,0.12), 0 1px 2px rgba(0,0,0,0.04)',
        lifted: '0 4px 16px rgba(93,173,226,0.15), 0 2px 4px rgba(0,0,0,0.06)',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
};
```

### Tailwind Examples

```html
<!-- Primary Button -->
<button class="bg-ocean-deep text-white px-7 py-3 rounded-pill font-primary font-bold text-body shadow-soft hover:shadow-lifted transition-all duration-300 ease-spring">
  Explore
</button>

<!-- Card -->
<div class="bg-surface1 rounded-container p-lg shadow-soft hover:shadow-lifted hover:-translate-y-0.5 transition-all duration-300 ease-spring">
  <h3 class="font-primary font-semibold text-h3 text-text1">Tokyo Journey</h3>
  <p class="text-body text-text2 mt-sm">12 destinations visited</p>
</div>

<!-- Tag -->
<span class="bg-ocean-50 text-ocean-deep font-primary font-semibold text-caption px-3.5 py-1 rounded-pill">
  Coastal Route
</span>

<!-- Input -->
<input class="bg-surface1 text-text1 rounded-pill px-5 py-3 border-2 border-border font-primary text-body focus:border-ocean outline-none transition-colors" placeholder="Search destinations" />

<!-- Dashed Route -->
<div class="border-t-2 border-dashed border-route my-lg"></div>

<!-- Map Card -->
<div class="bg-surface1 rounded-container overflow-hidden shadow-soft">
  <img src="map-illustration.svg" alt="Map" class="w-full" />
</div>
```

### MapCard React Component

```tsx
export function MapCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-surface1 rounded-container overflow-hidden shadow-soft ${className}`}>
      {children}
    </div>
  );
}

export function Tag({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'land' | 'warm' }) {
  const styles = {
    default: 'bg-ocean-50 text-ocean-deep',
    land: 'bg-green-50 text-green-600',
    warm: 'bg-amber-50 text-amber-800',
  };

  return (
    <span className={`inline-flex items-center px-3.5 py-1 rounded-pill font-primary font-semibold text-caption ${styles[variant]}`}>
      {children}
    </span>
  );
}
```

---

## SwiftUI (macOS / iOS)

```swift
import SwiftUI

extension Color {
    static let wanderBackground = Color(hex: "#F8F9FA")
    static let wanderOcean = Color(hex: "#85C1E9")
    static let wanderOceanDeep = Color(hex: "#5DADE2")
    static let wanderLand = Color(hex: "#ABEBC6")
    static let wanderAccent1 = Color(hex: "#F9E79F")
    static let wanderAccent2 = Color(hex: "#F1948A")
    static let wanderAccent3 = Color(hex: "#F8C471")
    static let wanderText1 = Color(hex: "#2C3E50")
    static let wanderText2 = Color(hex: "#6C7A89")
}

struct WanderCard: ViewModifier {
    func body(content: Content) -> some View {
        content
            .background(Color.white)
            .cornerRadius(16)
            .shadow(color: Color(hex: "#5DADE2").opacity(0.12), radius: 8, x: 0, y: 2)
    }
}

struct WanderPrimaryButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.custom("Nunito", size: 15).weight(.bold))
            .foregroundColor(.white)
            .padding(.horizontal, 28)
            .padding(.vertical, 12)
            .background(Color(hex: "#5DADE2"))
            .cornerRadius(999)
            .shadow(color: Color(hex: "#5DADE2").opacity(configuration.isPressed ? 0.15 : 0.12),
                    radius: configuration.isPressed ? 16 : 8,
                    x: 0, y: 2)
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.spring(response: 0.3, dampingFraction: 0.6), value: configuration.isPressed)
    }
}
```
