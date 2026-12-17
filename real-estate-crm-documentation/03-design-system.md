# 03 — Design System

## 1. Design direction

**Design character:** premium, composed, architectural, modern and operational.

The product should combine the calm confidence of a financial application with the visual quality of a high-end property brand. Avoid the familiar “AI dashboard” aesthetic: excessive gradients, glowing cards, giant rounded panels, random decorative blobs, emoji icons and repetitive identical KPI tiles.

## 2. Color system

Use a restrained navy, warm ivory and muted teal foundation.

### Core tokens

| Token | Hex | Intended use |
|---|---|---|
| `brand-900` | `#172B3A` | Brand anchor, selected navigation |
| `brand-800` | `#263D4D` | Secondary dark surfaces |
| `accent-700` | `#397C78` | Primary action and selected highlights |
| `canvas` | `#F7F6F2` | Main application background |
| `surface` | `#FFFFFF` | Cards, menus and forms |
| `text-primary` | `#303A40` | Main text |
| `text-secondary` | `#7C878D` | Supporting text |
| `border` | `#E6E8E5` | Dividers and component borders |
| `surface-muted` | `#F0F1EE` | Quiet secondary areas |

### Semantic tokens

| Meaning | Hex |
|---|---|
| Success | `#26866A` |
| Warning | `#C38B39` |
| Danger | `#C65D5D` |
| Information | `#527FA5` |
| Neutral | `#818B91` |

### Color theory and application

- Navy communicates stability and authority; use it as the identity anchor, not as a background for every panel.
- Warm ivory reduces the sterile feel of a pure-grey admin template.
- Muted teal gives actions a recognizable accent without competing with property photography.
- Semantic colors communicate status only. Do not use them decoratively.
- Maintain readable contrast for text, icons and focus indicators.
- Do not use color as the only way to communicate status; pair it with text or an icon.

### Usage proportions

As a rough visual guide:
- 65–75% neutral canvas and surfaces.
- 15–25% typography and dark structural elements.
- 5–10% accent and semantic colors.

These are visual proportions, not strict pixel calculations.

## 3. Typography

Recommended typefaces:
- **Inter:** interface text, tables, forms, navigation and controls.
- **Manrope:** page headings and selected editorial property headings.

Use locally hosted font files where licensing and project setup permit. Otherwise use a reliable web font source with system fallbacks.

### Type scale

| Role | Size | Weight | Line height |
|---|---:|---:|---:|
| Page title | 28px | 650/700 | 1.2 |
| Section title | 20px | 600 | 1.3 |
| Card title | 15px | 600 | 1.35 |
| Body | 14px | 400 | 1.5 |
| Table | 13px | 400/500 | 1.4 |
| Supporting | 12px | 400 | 1.4 |
| Button | 13px | 600 | 1.2 |
| KPI value | 26–30px | 650/700 | 1.1 |

Avoid using too many font sizes or weights on one screen. Do not make every label bold.

## 4. Spacing and sizing

Use a 4px base scale:
- 4px: icon and label
- 8px: compact internal spacing
- 12px: field and control spacing
- 16px: standard component gap
- 20px: card padding
- 24px: section gap
- 32px: page section separation
- 40px: major layout separation

Standard control heights:
- Compact: 32px
- Default: 38–40px
- Large: 44px

## 5. Radius and borders

- Buttons and inputs: 7px.
- Cards: 10px.
- Dialogs and drawers: 12px.
- Image frames: 8–10px.
- Use 1px subtle borders for most surfaces.
- Avoid pill-shaped controls unless the control is genuinely a compact chip or avatar.

## 6. Elevation

Prefer surface contrast and borders over shadows. Use a restrained shadow only for floating menus, dialogs and elevated overlays. Avoid shadows on every card.

## 7. Iconography

Use one consistent outline icon family, preferably Lucide. Use icons to support recognition, not as decoration. Keep stroke weight and size consistent. Avoid emoji in navigation, tables and status indicators.

## 8. Component specifications

### Buttons
- Primary: muted teal fill, white text.
- Secondary: white or neutral surface with border.
- Tertiary: text action.
- Destructive: semantic danger styling.
- Include hover, focus, active, disabled and loading states.
- Use clear verbs: “Add property”, “Schedule visit”, “Create deal”.

### Inputs
- Label above the field.
- Hint text below only when useful.
- Error message directly below the field.
- Required state must be clear.
- Maintain consistent height, padding and border.
- Use appropriate input types and formatting for currency, phone and date.

### Status badges
- Compact, low-emphasis treatment.
- Use semantic colors consistently.
- Include readable status text.
- Do not use badges for ordinary metadata or every table cell.

### Cards
- Use cards to group related information, not as a universal wrapper.
- Vary layout according to content importance.
- Use consistent padding and alignment.
- Avoid decorative gradient headers.

### Tables
- Compact but readable rows.
- Clear header hierarchy.
- Right-align currency and numeric values.
- Keep row actions discoverable.
- Use restrained separators and a clear hover state.

### Charts
- Use a limited palette.
- Label axes and units.
- Include tooltips and legends only where useful.
- Avoid 3D charts and unnecessary animation.
- Every chart must answer a defined business question.

## 9. Layout rules

- Desktop content should use available width efficiently.
- Avoid excessively narrow tables and oversized empty margins.
- Use a consistent page title region.
- Keep primary actions in a predictable location.
- Detail pages should use a clear main/secondary column when the content supports it.
- Avoid putting every field into a separate card.

## 10. Motion

- Most transitions: 150–200ms.
- Use ease-out for opening and ease-in for closing.
- Animate only state changes that benefit from motion.
- Respect reduced-motion preferences.
- Avoid bouncing, pulsing, floating and parallax effects in routine CRM workflows.

## 11. Accessibility

- Meet WCAG AA contrast targets where practical.
- Provide visible keyboard focus.
- All controls must have accessible names.
- Forms must associate labels and errors with inputs.
- Dialogs must manage focus and support Escape where appropriate.
- Do not rely only on color to convey meaning.
- Tables should use semantic headers.
