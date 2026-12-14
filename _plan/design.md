# Design guide

Warm, rounded, colourful and calm. The app has its own name, logo, wording and layouts.

## Colours
Defined as Tailwind tokens in `src/index.css`. Use the token names, not hex values.

| Token | Hex | Use |
|---|---|---|
| `page` | `#F8F5F2` | Page background, panels |
| `white` | `#FFFFFF` | Cards, navigation |
| `ink` | `#130B0C` | Text, primary buttons, footer |
| `purple` | `#9886FE` | Active navigation, status Idea |
| `yellow` | `#FFD970` | Highlights, status Testing |
| `lime` | `#C9FF85` | Chart bars, status In use |
| `pink` | `#D987FF` | Status Rejected |
| `cyan` | `#7DE2FF` | Progress bars |

## Type
| Class | Font | Use |
|---|---|---|
| `font-heading` | Bricolage Grotesque | Headings (applied to h1–h3 automatically) |
| `font-sans` | Figtree | Body text |
| `font-accent` | Instrument Serif italic | One circled word in a big headline |
| `font-label` | DM Mono | Small uppercase labels |

## Shapes
- Cards and panels: `rounded-2xl` or larger. Beige panel (`bg-page`) with white inner cards.
- Buttons and tabs: pill shaped. Primary is `bg-ink text-white`, secondary is white with a hairline border.
- Page titles may carry a sticker label, kept level (not tilted).
- Icon tiles: solid colour, rounded square.
- Hairline borders instead of heavy shadows.

## Screens
| Screen | Treatment |
|---|---|
| Navigation | Floating white rounded bar, purple pill on the current page, dark log-out button |
| Login, sign-up | Big headline with a circled italic word beside a white form card. Demo manager login in a yellow box |
| My use cases | Greeting with date, "New use case" pill with a dark plus circle, cards with tool tag, hours, status pill and optional screenshot thumbnail |
| Create / edit form | White card inside a beige panel, rounded inputs, image picker with preview, dark submit button |
| Manager review | Dropdown filters for status and department and a deletion-requests checkbox, cards with the author name, status dropdown and comment box |
| Dashboard | Dark card with total hours in large lime figures, half-ring for status counts, rounded lime bars by department, tool ranking with cyan bars |
| Footer | Dark, GitHub link, large purple app name |

## Rules
- Works on phone and desktop.
- Dark text on every bright colour. Never white text on purple, yellow, lime, pink or cyan.
- Status is always written as text, never shown by colour alone.
- Numbers are printed next to every chart.
- Charts are plain CSS or SVG. No chart library.
- Icons come from `lucide-react`. No photos; people are shown as initials.
