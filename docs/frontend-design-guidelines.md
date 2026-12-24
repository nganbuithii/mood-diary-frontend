# Mood Diary: Design Guidelines

## 1. Direction

**The diary that writes back.** You write a page, seal it with wax, and one day it finds you again. The interface is made of three objects only: paper, envelope, wax seal.

- One task per screen. Today moves through mail, read, write, done.
- The diary is paper, letters are envelopes. A diary page is never shown inside an envelope, so nobody wonders who it is being sent to.
- Saving a page never requires choosing when it returns.
- The writer's words are the largest thing on the page. The interface stays quiet around them.
- Nothing is scored. No streaks, mood averages, countdown pressure or guilt. An empty day is just a day.
- The hard-day page is offered, never forced: "You left something for a day like this."

Avoid polaroids, washi tape, stickers, handwriting fonts outside letters, emoji, gradients, blurred glows, tilted cards and dashboard-style stat grids.

## 2. Color

Every color is a token in `src/app/globals.css`, with values for light, dark, mono and mono dark. Never hardcode a color in a component.

| Token | Use for |
|---|---|
| `background` | The rose desk everything lies on |
| `surface`, `card` | Paper |
| `foreground`, `muted-foreground` | Ink, quieter ink |
| `primary`, `primary-hover` | The one main action on a screen, links, focus |
| `envelope`, `envelope-shade`, `envelope-deep` | The faces of an envelope |
| `edge` | The flat bottom edge under paper and envelopes |
| `deep`, `on-deep` | Dark band: landing section, hard-day offer |
| `chart-mood-*` | Mood marks in charts only |

Mood is never shown by color alone. Each wax seal has its own motif, and a label is next to it or in its accessible name.

| Mood | Label | Wax | Motif |
|---|---|---|---|
| `VERY_SAD` | Terrible | Slate | Rain |
| `SAD` | Blue | Blue | Moon |
| `NEUTRAL` | Okay | Ochre | Waves |
| `HAPPY` | Happy | Red | Sun |
| `VERY_HAPPY` | Loved | Violet | Heart |

## 3. Type

Literata and Manrope load through `next/font/google` with the `vietnamese` subset, because people write in Vietnamese.

| Token | Font | Use for |
|---|---|---|
| `font-heading` | Literata | Titles |
| `font-serif` | Literata | Anything a person wrote in the diary: pages, replies |
| `font-hand` | Dancing Script | Words on letter paper and on an envelope only, like a letter written by hand. Covers Vietnamese. It runs small, so set it about a quarter larger than other text |
| `font-signature` | Herr Von Muellerhoff | The logo only, including the one on an envelope, signed like the end of a letter |
| `font-sans` (default) | Manrope | Buttons, labels, navigation, dates, captions |

Text a person wrote is at least `text-lg` where it is read or written in full.

## 4. Objects

- `Paper` (`components/notebook/paper.tsx`): a flat sheet with a solid bottom edge. No blur shadow.
- Letters are the one place that looks real: paper grain (`letter-paper`, `paper-grain`), soft shadows (`SheetShadow`), wax with relief (`hasRelief`). A letter shows creases only while it unfolds; the sheet people read is flat. `letter-paper` is aged cream with blue ink in every theme (gray in Mono) and remaps the color tokens for anything placed on it.
- `Envelope` (`components/letters/envelope.tsx`): a kraft airmail envelope. The front has the address, a stamp in the mood of the letter and a postmark with the province the writer chose (or "Mood Diary"). Provinces drawn in `province-stamps.tsx` also get their own stamp, one ink on cream, no more detail than reads at 40px wide; the back has the flap and wax seal. Opening turns it over first. When it opens, leave room above for the flap.
- `WaxSeal` (`components/mood-diary/wax-seal.tsx`): intact, pressing or broken.
- `MonthSeals` (`components/mood-diary/month-seals.tsx`): a month as seals. Empty days show only their number.

Corners are small (`--radius` is 0.375rem). Only chips, avatars and count badges are round.

## 5. Buttons and forms

- One primary button per step. The way out is a quiet text link beside it ("Not today", "Back to the page").
- Button text says what happens: "Save today's page", "Read it".
- Destructive actions use `destructive`, never a decorative style.
- Choices use native radios. Every field has a visible label.

## 6. Voice

English, warm and plain. Short sentences that speak to "you". ♡ may appear in toasts and letter sign-offs, not in titles, buttons or labels.

## 7. Motion

Choreographed motion is kept for three moments: an envelope opening, the seal being pressed, a page rising into view. Everything else stays still. Always respect `prefers-reduced-motion`.

## 8. Accessibility and layout

- Text contrast is at least 4.5:1 in every theme. Focus is always visible.
- When a step changes, focus moves to its heading (`data-step-focus`).
- Touch targets are at least 44px for main actions.
- Design at 390px first, then let desktop breathe. Nothing scrolls sideways except chip and badge rows.
- Dashed borders only mean "empty" or "add something here".

## 9. Building

- Reuse the objects above and the primitives in `components/ui/` before writing new ones.
- No new UI library. Extract a component only when a pattern is really reused.
- New chart colors must be checked for contrast and color blindness in light and dark.
