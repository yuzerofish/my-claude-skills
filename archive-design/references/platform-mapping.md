# Archive — Platform Mapping

---

## HTML / CSS

### Font Loading

```html
<!-- From Google Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;14..32,350;14..32,400;14..32,500;14..32,600;14..32,700&family=JetBrains+Mono:wght@400;500&family=Noto+Serif+SC:wght@500;600;700&display=swap" rel="stylesheet">

<!-- Icon kit (Lucide) -->
<link rel="stylesheet" href="https://unpkg.com/lucide-static@latest/font/lucide.css">
```

### CSS Custom Properties

```css
:root {
  /* Colors - Light */
  --background: #FBF8F5;
  --bg: #FBF8F5;
  --surface1: #F5F0EB;
  --surface2: #EDE8E2;
  --surface3: #E4DED6;
  --border: #E4DED6;
  --border-visible: #B8ADA0;
  --text1: #2C2825;
  --text2: #7A6D5E;
  --text3: #9A8D7E;
  --text4: #B8ADA0;
  --accent: #4A7C59;
  --accent-subtle: #EDF5EF;
  --data1: #2B5797;
  --data2: #6BA07E;
  --data3: #D4942B;
  --success: #4AB66A;
  --warning: #D4942B;
  --error: #DC2626;

  /* Typography */
  --font-display: 'Noto Serif SC', 'Cormorant Garamond', serif;
  --font-body: 'Inter', 'Noto Sans SC', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  --display: clamp(36px, 5vw, 64px);
  --h1: clamp(28px, 3.5vw, 42px);
  --h2: clamp(22px, 2.5vw, 30px);
  --h3: 18px;
  --body: 15px;
  --body-sm: 13px;
  --caption: 11px;
  --label: 12px;
  --mono-size: 13px;

  /* Spacing */
  --space-2xs: 2px;
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;
  --space-3xl: 64px;
  --space-4xl: 96px;
  --space-5xl: 128px;

  /* Radii */
  --radius-element: 2px;
  --radius-control: 4px;
  --radius-component: 6px;
  --radius-container: 8px;
  --radius-overlay: 12px;

  /* Elevation */
  --shadow-1: 0 1px 2px rgba(0,0,0,0.04);
  --shadow-2: 0 2px 8px rgba(0,0,0,0.06);

  /* Motion */
  --motion-fast: 150ms;
  --motion-normal: 250ms;
  --motion-slow: 400ms;
}

/* Dark Mode */
[data-theme="dark"] {
  --background: #141210;
  --bg: #141210;
  --surface1: #1E1B18;
  --surface2: #2C2825;
  --surface3: #3D342B;
  --border: #3D342B;
  --border-visible: #7A6D5E;
  --text1: #FBF8F5;
  --text2: #B8ADA0;
  --text3: #9A8D7E;
  --text4: #7A6D5E;
  --accent: #6BA07E;
  --accent-subtle: #060D08;
  --data1: #5E7FC4;
  --data2: #6BA07E;
  --data3: #D4942B;
}
```

### Base Styles

```css
*, *::before, *::after {
  box-sizing: border-box;
}

html {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  margin: 0;
  padding: 0;
  background: var(--background);
  color: var(--text1);
  font-family: var(--font-body);
  font-size: var(--body);
  font-weight: 350;
  line-height: 1.6;
  letter-spacing: 0.01em;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-display);
  font-weight: 600;
  margin: 0;
}

a {
  color: var(--accent);
  text-decoration: none;
  transition: opacity var(--motion-fast) ease-out;
}

a:hover {
  opacity: 0.8;
}
```

---

## React / Tailwind CSS

### Tailwind Config (extend)

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        background: '#FBF8F5',
        surface: {
          1: '#F5F0EB',
          2: '#EDE8E2',
          3: '#E4DED6',
        },
        border: {
          DEFAULT: '#E4DED6',
          visible: '#B8ADA0',
        },
        text: {
          1: '#2C2825',
          2: '#7A6D5E',
          3: '#9A8D7E',
          4: '#B8ADA0',
        },
        accent: {
          DEFAULT: '#4A7C59',
          subtle: '#EDF5EF',
        },
        data: {
          1: '#2B5797',
          2: '#6BA07E',
          3: '#D4942B',
        },
        success: '#4AB66A',
        warning: '#D4942B',
        error: '#DC2626',
      },
      fontFamily: {
        display: ['Noto Serif SC', 'Cormorant Garamond', 'serif'],
        body: ['Inter', 'Noto Sans SC', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        display: ['clamp(36px, 5vw, 64px)', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '700' }],
        h1: ['clamp(28px, 3.5vw, 42px)', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '600' }],
        h2: ['clamp(22px, 2.5vw, 30px)', { lineHeight: '1.3', fontWeight: '500' }],
        h3: ['18px', { lineHeight: '1.4', fontWeight: '500' }],
        body: ['15px', { lineHeight: '1.6', fontWeight: '350' }],
        'body-sm': ['13px', { lineHeight: '1.5', fontWeight: '350' }],
        caption: ['11px', { lineHeight: '1.4', fontWeight: '400' }],
        label: ['12px', { lineHeight: '1.3', letterSpacing: '0.05em', fontWeight: '500' }],
      },
      spacing: {
        '2xs': '2px',
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        '2xl': '48px',
        '3xl': '64px',
        '4xl': '96px',
        '5xl': '128px',
      },
      borderRadius: {
        element: '2px',
        control: '4px',
        component: '6px',
        container: '8px',
        overlay: '12px',
      },
      boxShadow: {
        '1': '0 1px 2px rgba(0,0,0,0.04)',
        '2': '0 2px 8px rgba(0,0,0,0.06)',
      },
    },
  },
  darkMode: 'class', // or 'media'
};
```

### Tailwind Usage Examples

```html
<!-- Card -->
<div class="bg-surface-1 rounded-component p-lg border border-border">
  <h2 class="font-display text-h2 text-text1">Section Title</h2>
</div>

<!-- Primary Button -->
<button class="bg-accent text-white px-lg py-sm rounded-control text-label uppercase tracking-wider hover:bg-accent-600 transition-all">
  Explore
</button>

<!-- Data Value (Mono) -->
<span class="font-mono text-accent text-h3">128</span>

<!-- Navigation -->
<nav class="space-y-sm">
  <a href="#" class="block text-label text-text2 uppercase tracking-wider border-b border-transparent hover:text-accent hover:border-accent transition-colors">Collection</a>
  <a href="#" class="block text-label text-text1 uppercase tracking-wider border-b border-text1 transition-colors active">Exhibitions</a>
</nav>
```

### Data Container (React Component Example)

```tsx
interface DataContainerProps {
  value: string | number;
  label: string;
  accent?: 'cinnabar' | 'indigo' | 'amber';
  children?: React.ReactNode;
}

export function DataContainer({ value, label, accent = 'cinnabar', children }: DataContainerProps) {
  const accentMap = {
    cinnabar: 'var(--accent)',
    indigo: 'var(--data1)',
    amber: 'var(--data3)',
  };

  return (
    <div className="relative bg-surface-1 rounded-component p-lg border border-border text-center">
      <div className="w-full max-w-[240px] mx-auto opacity-60">
        {children}
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
        <span
          className="block font-mono text-[2rem] leading-none"
          style={{ color: accentMap[accent] }}
        >
          {value}
        </span>
        <span className="block text-label text-text2 uppercase tracking-wider mt-xs">
          {label}
        </span>
      </div>
    </div>
  );
}
```

---

## SwiftUI (macOS / iOS)

```swift
import SwiftUI

// MARK: - Color Tokens
extension Color {
    // Light mode
    static let archiveBackground = Color(hex: "#FBF8F5")
    static let archiveSurface1 = Color(hex: "#F5F0EB")
    static let archiveText1 = Color(hex: "#2C2825")
    static let archiveAccent = Color(hex: "#4A7C59")

    // Data
    static let archiveData1 = Color(hex: "#2B5797")
    static let archiveData2 = Color(hex: "#6BA07E")
    static let archiveData3 = Color(hex: "#D4942B")
}

// MARK: - Font Tokens
extension Font {
    static let archiveDisplay = Font.custom("NotoSerifSC-Bold", size: 42)
    static let archiveBody = Font.custom("Inter-Light", size: 15)
    static let archiveLabel = Font.custom("Inter-Medium", size: 12)
    static let archiveMono = Font.custom("JetBrainsMono-Regular", size: 13)
}

// MARK: - Component Styles
struct ArchiveCard: ViewModifier {
    func body(content: Content) -> some View {
        content
            .background(Color.archiveSurface1)
            .cornerRadius(6)
            .overlay(
                RoundedRectangle(cornerRadius: 6)
                    .stroke(Color(hex: "#E4DED6"), lineWidth: 1)
            )
    }
}

struct ArchivePrimaryButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.archiveLabel)
            .textCase(.uppercase)
            .foregroundColor(.white)
            .padding(.horizontal, 24)
            .padding(.vertical, 10)
            .background(Color.archiveAccent)
            .cornerRadius(4)
            .opacity(configuration.isPressed ? 0.9 : 1)
    }
}
```
