# DESIGN.md: GOV.UK Design System Specification (v6.1.0)

## 1. Core Brand Colors (Tokens)
Use these variables for all styling. Do not use arbitrary hex codes.

| Token | Hex Value | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| **govuk-blue** | `#1d70b8` | `--govuk-blue` | Links, branding, primary buttons |
| **govuk-black** | `#0b0c0c` | `--govuk-black` | Main text, headings, input borders |
| **govuk-white** | `#ffffff` | `--govuk-white` | Backgrounds, button text |
| **govuk-grey-1** | `#b1b4b6` | `--govuk-grey-1` | Borders, secondary details |
| **govuk-grey-2** | `#f3f2f1` | `--govuk-grey-2` | Secondary buttons, light backgrounds |
| **govuk-yellow** | `#ffdd00` | `--govuk-yellow` | Focus states, highlights |
| **govuk-green** | `#00703c` | `--govuk-green` | Success, primary call-to-action |
| **govuk-red** | `#d4351c` | `--govuk-red` | Error messages, destructive actions |

## 2. Typography
**Primary Font:** GDS Transport, Arial, sans-serif.

| Level | Size (px) | Weight | Line Height | Margin Bottom |
| :--- | :--- | :--- | :--- | :--- |
| **Heading XL** | 48px | 700 (Bold) | 1.05 | 30px |
| **Heading L** | 36px | 700 (Bold) | 1.1 | 20px |
| **Heading M** | 24px | 700 (Bold) | 1.25 | 15px |
| **Heading S** | 19px | 700 (Bold) | 1.3 | 15px |
| **Body (Default)** | 19px | 400 (Reg) | 1.3 | 15px |
| **Body (Small)** | 16px | 400 (Reg) | 1.25 | 15px |

## 3. Spacing Scale (Static)
Use these values for padding, margin, and layout spacing.

- **5px** (Extra Small)
- **10px** (Small)
- **15px** (Medium)
- **20px** (Large)
- **30px** (Extra Large)
- **50px** (Double XL)

## 4. Components Logic

### Buttons
- **Primary:** Background: `#00703c`; Text: `#ffffff`; Border-bottom: 2px solid `#002d18`.
- **Secondary:** Background: `#f3f2f1`; Text: `#0b0c0c`; Border-bottom: 2px solid `#b1b4b6`.
- **Interaction:** Active state (click) should translate the button down by 2px (`transform: translateY(2px)`).

### Form Inputs
- **Border:** 2px solid `#0b0c0c`.
- **Focus:** 3px outline in `#ffdd00` with a 2px inner black border.
- **Error:** Border color becomes `#d4351c` (4px width).

### Layout
- **Container Max-Width:** 960px.
- **Page Gutter:** 30px (Desktop), 15px (Mobile).

## 5. Engineering Constraints
- **Accessibility:** Must pass WCAG 2.1 AA.
- **Naming:** Follow `govuk-` class naming convention.
- **Framework:** HTML/SCSS or React with Tailwind config matching the above hex values.