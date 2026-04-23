# Design Brief

## Direction

KasbPro — Premium SaaS business management system for retail store owners with professional, confident aesthetic and accessible blue accent.

## Tone

Professional minimalism with precise visual hierarchy — clean surfaces, confident primary blue (hue 255), and intentional use of accent color only on CTAs and active states for maximum clarity.

## Differentiation

Vibrant blue accent used sparingly for CTAs and metrics — not scattered — creates confident, trustworthy retail management tool that feels premium and focused without visual noise.

## Color Palette

| Token      | OKLCH           | Role                      |
| ---------- | --------------- | ------------------------- |
| background | 0.98 0.008 230  | Light airy base           |
| foreground | 0.18 0.015 230  | Dark text on light        |
| card       | 1.0 0.004 230   | Pure white surfaces       |
| primary    | 0.45 0.22 255   | Confident vibrant blue    |
| accent     | 0.45 0.22 255   | Same as primary           |
| muted      | 0.94 0.01 230   | Subtle backgrounds        |

## Typography

- Display: Space Grotesk — headings, hero text, dashboard titles (bold, geometric, tech-forward)
- Body: General Sans — paragraphs, labels, UI text (clean, readable, neutral)
- Scale: hero `text-6xl font-bold tracking-tight`, h2 `text-3xl font-bold`, label `text-sm font-semibold uppercase`, body `text-base`

## Elevation & Depth

Minimal shadow hierarchy: subtle shadows (2px elevation) on cards and popovers, elevated shadows (6px) on modals and floating actions. One prominent shadow per zone to maintain visual clarity.

## Structural Zones

| Zone    | Background     | Border                      | Notes                                  |
| ------- | -------------- | --------------------------- | -------------------------------------- |
| Header  | White card     | Subtle cool gray border-b   | Logo, navbar nav, primary CTA (blue)   |
| Content | Off-white bg   | —                           | Main dashboard area, spacious layout   |
| Sidebar | White card     | Subtle border-r             | Active item: blue bg + blue text       |
| Footer  | Muted bg       | Subtle border-t             | Secondary text, minimal density       |

## Spacing & Rhythm

Spacious: 2rem gaps between sections, 1.5rem between subsections, 0.75rem for micro-spacing. Card padding: 1.5rem. Balanced density — not cramped, breathing room prioritized for retail focus and dashboard usability.

## Component Patterns

- Buttons: primary (solid blue, white text, 8px radius), secondary (muted bg, dark text), ghost (transparent, blue on hover)
- Cards: white bg, subtle shadow, 8px radius, 1.5rem padding, border-t: 2px blue on data cards
- Badges: small rounded pills, colored by status (blue info, green success, amber warning, red destructive)

## Motion

- Entrance: subtle fade-in (200ms) on page load, staggered card entrance (50ms delay each)
- Hover: button color shift + text-weight lift (100ms smooth), card shadow elevation (150ms)
- Decorative: minimal — micro-interactions only (focus ring on inputs, brief color flash on actions)

## Constraints

- Blue accent only on interactive elements and key metrics — never as section background
- Limit shadows to 2–3 elevation levels maximum
- No gradients, no decorative patterns — focus on clarity and information hierarchy
- All spacing multiples of 0.25rem (4px) for rhythm consistency

## Signature Detail

Intelligent use of blue: confident primary button in navbar, subtle blue border-top on stat cards, blue highlight on active sidebar items — creates visual cohesion without noise or decoration.
