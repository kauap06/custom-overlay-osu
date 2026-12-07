---
name: aether-minimal
description: Flat performance plate for osu! streams, served by tosu.
colors:
  surface: "#0c0c10"
  ink: "#f2f2f4"
  ink-2: "#c3c3cb"
  muted: "#b0b0bb"
  faint: "#96969f"
  violet: "#6f4ae0"
  violet-ink: "#f3eeff"
  rank-gold: "#eac15b"
  rank-silver: "#cfd5de"
  rank-green: "#6fd3a0"
  rank-blue: "#6fa8f5"
  rank-pink: "#ec86be"
  rank-red: "#ec7169"
  miss-ink: "#f0a099"
  mod-reduce: "#38b86b"
  mod-increase: "#e05252"
  mod-auto: "#35c5d5"
  mod-convert: "#6861cf"
  mod-neutral: "#7d7d88"
  white: "#ffffff"
  hairline: "rgba(255, 255, 255, 0.11)"
  track: "rgba(255, 255, 255, 0.07)"
  sheen: "rgba(255, 255, 255, 0.055)"
---

# Design System: aether-minimal

## Overview

**Creative North Star: "Scoreboard slip"**

A frosted plate the size of a stream ticket, with the eye going number first, colour second
and structure third. It is flat and unlit: one hairline border, one soft drop shadow,
no wallpaper, no iconography. The play itself is the wallpaper: the plate is smoked glass,
85% charcoal, so the map barely breathes through it. Colour only lives in the rank letter, the
violet ceiling pill, the mod discs and the 4px judgement dots.

**Key Characteristics:**
- 340 x 70, transparent outside a single rounded plate.
- The current pp is centred in the plate's left stage and is the largest thing in the card;
  outside a play the same stage holds the map's ceiling instead.
- Numbers dominate; labels are scarce and tiny.
- Colour appears only as rank, mod category or judgement dot.
- One silhouette and one protrusion: the shelf of pucks and the ceiling pill hang half over the
  plate's bottom edge, and nothing else leaves the card.

## Colors

A neutral charcoal plate with five rank hues, four mod-category hues and four judgement
hues, all muted enough to sit together.

### Primary
- **Violet** (#6f4ae0): the ceiling pill's fill, with #f3eeff on it. It is the only fixed hue,
  reserved for the maximum pp and nothing else.

### Secondary
- **Rank gold** (#eac15b) for SS and S; **silver** (#cfd5de) for an SS or S that carries HD or
  FL, the way the game's own grade art drops the gold; **green** (#6fd3a0) for A; **blue**
  (#6fa8f5) for B; **pink** (#ec86be) for C; **red** (#ec7169) for D. The active rank colour
  also fills the progress line.

### Tertiary
- **Judgement dots:** green 100, yellow 50, red miss, grey SB, 4px.
- **Mod categories**, osu!'s own four and nothing invented: **reduce** green (#38b86b) for EZ,
  NF, HT, DC; **increase** red (#e05252) for HR, DT, NC, HD, FL; **automation** cyan (#35c5d5)
  for AT, CN, RX, AP, SO; **conversion** indigo (#6861cf) for TP, DA, CL, RD, MR. A mod outside
  those four — key mods, fun mods — takes the neutral (#7d7d88).

### Neutral
- **Charcoal** (rgba(12,12,16,.85)): plate surface, translucent over the play; it stays dark
  enough over a near-white frame that every label keeps its contrast.
- **Ink** (#f2f2f4): current pp and judgement counts.
- **Ink 2** (#c3c3cb): the neutral puck the `+N` overflow falls back to.
- **Muted** (#b0b0bb): the SB count.
- **Faint** (#96969f): the empty rank dash.
- **Hairline** (rgba(255,255,255,.11)): border and divider; a 7% version is the progress
  track.
- **Sheen** (white at 5.5% fading to nothing): the glass highlight across the plate's top half.
- **Puck ink** (#ffffff): every mod acronym, on its category fill.

**The Rarity Rule.** Colour is data. A hue may appear only when it means a rank, a mod
category, the ceiling or a judgement; nothing is coloured for decoration.

## Typography

**Display / Body / Label Font:** IBM Plex Sans variable (fallback Segoe UI, sans-serif).

**Character:** technical without being cold; the wide, slightly squared letterforms hold up
at 16px in a moving stream and its tabular figures stop the pp from squirming.

### Hierarchy
- **Hero** (600, 36px, -0.035em): current pp, centred in the left stage.
- **Grade** (600, 36px, -0.03em): the rank letter, coloured; it shares the top step with the
  pp and closes the right side.
- **Counts** (600, 19px, -0.02em): 100 / 50 / miss / SB.
- **Mod puck** (700, 11px, -0.01em): the acronym inside its 22px disc; three letters drop to
  9px so they still fit.
- **Ceiling** (600, 34px, -0.03em): the max pp shown outside play; it reaches the cap height
  of the 36px pp so the column does not jump between states.
- **Ceiling pill** (700, 13px, -0.01em): the same number hung on the plate's edge during play.

All figures are tabular. No unit rides on the pp: the number stands alone.

## Layout

One 340 x 70 canvas holding a 332 x 52 plate at (4, 4). The left stage belongs to the pp: the
number is centred in the space between the plate's left edge and the judgement row. The
judgement row follows in four 32px columns. The grade closes the right side behind a hairline,
and the progress line rides the plate's top edge, inset 9px from either end.

Everything that belongs to a play but not to its score hangs on the shelf: a band 22px tall
at y 48..70, still cut in half by the plate's bottom border at y 56, and pushed down so it
clears the judgement dots. The ceiling rides in a cell as wide as the pp's stage, so its centre
lands on the pp's centre and the max reads as the second line of the pp column; the pucks follow
the cell. With no play running the stage holds the ceiling at 34px on the same vertical centre
and the shelf is gone.

## Elevation & Depth

Two depth cues on the plate, both soft: it floats on a wide black shadow and catches one inner
top highlight. The shelf items carry one small shadow each, which is what makes them read as
clipped onto the card instead of printed inside it.

## Shapes

13px plate radius, 11px pill radius, 4px judgement dots, 22px mod discs. Borders are 1px
hairline; no thick strokes and no outlines on type.

## Components

### Glass
The plate is smoked glass: an 85% charcoal fill over a 16px backdrop blur at 150% saturation,
lit by one white sheen from the top edge. It is the one softened surface in the overlay; OBS
cannot blur what sits behind a browser source, so the effect is carried by the translucency
and the sheen rather than by the blur alone.

### Ceiling (outside play)
The map's maximum pp alone, no pill and no label, centred both ways in the left stage so the
stage keeps one single number whether a play is running or not.

### Ceiling pill (in play)
The same number, worn on the shelf while a play runs: a 22px violet capsule holding the figure
alone, no key, because the ceiling never carries one in or out of play. It is the only surface
that is filled rather than tinted, and the only fixed hue in the overlay. It keeps one width
for any digit count and sits centred on the pp's axis, so the max is the second line of the pp
column rather than a badge on the left.

### Current pp
36px tabular number centred in the stage beside the judgements. Outside play the hero gives way
to the ceiling, so the stage never shows a standing `0` with nothing behind it.

### Mods
One 22px disc per mod, filled with the colour of its category, the acronym set inside in white:
the hue is the category and the letters are the label. The row follows the ceiling's cell, half
over the plate's bottom edge, so the mods read as tags clipped onto the card rather than as
content inside it. Whole pucks only; overflow collapses to a ringed `+N` disc.

### Judgements
19px number above, 4px dot below. No labels, no icons: colour is the label. SB runs flush with
the other three and is told apart by its grey alone.

### Grade
Alone in its column behind a divider; colour is set by the current rank — SS and S gold,
A green, B blue, C pink, D red. An SS or S holding HD or FL turns silver (#cfd5de), letter
and progress line together: the mod took the gold, so the grade loses it. Outside a play it
reads `SS` in gold.

### Progress
2px line on the plate's top edge, hairline track, filled in the rank colour; linear width
transition. It runs above the shelf, so the hanging pucks never cut it.

### Miss and slider break
The plate pulses on every miss. Each pulse is a 370ms fade — the red wash over the card (15% of
#ec7169) and the pp shifting to #f0a099 arrive in 70ms, hold 60ms, then leave over the remaining
240ms, so the red comes in faster than it goes. Numbers only: no flash, no jump. Nothing else
moves — the judgement counts keep counting, the grade keeps its colour, the shelf does not flicker.

The trigger is the miss total the game reports, and nothing is counted here: every miss and every
slider break is written to the judgement row on the update that carries it, pulsed or not. One red
per update that raises the miss count — so repeated telemetry for a total already on screen pulses
nothing, and a stack that lands two misses in a single update still draws one fade. Slider breaks
show in the row but never pulse.

The plate has no miss class, no keyframes and no system dependency. The controller owns a single
frame loop and writes the wash's opacity and the pp's ink mix every frame from the elapsed time
alone — never from a frame count, so 30 and 300 fps draw the same curve. Nothing is delegated to a
CSS animation or to Web Animations, so there is nothing for the machine's animation or appearance
settings to switch off: the wash is plain opacity on its own layer (`will-change: opacity`),
composited where the renderer has a compositor and painted normally where it does not. Without
`color-mix` the pp keeps its ink and only the wash tints; without a working `backdrop-filter` the
plate thickens instead of showing an unfrosted pane. The sheet keeps the timing (`--miss-fade`,
`--miss-in`, `--miss-hold`); the controller reads it back, so the curve has one source of truth and
can be retimed without touching JS.

The fade ends on the clock, never on a callback. A timer backstops the frame loop, and the
telemetry clears a fade whose time is up on its next update, so a window that stops painting —
hidden, occluded by the game, minimised — can never leave a tint on the plate. The frames only
draw; they never decide.

There is no cooldown and no queue. A miss that lands while the red is still on screen simply takes
the screen: the running curve is cut, the wash restarts from zero, and the new fade runs its full
length from there. Two never overlap, because there is only ever one, and none is ever dropped.

A new play (retry, map change, results) clears the wash and the counter it compares against: the
counts going backwards is the signal, so a restart never reads as a burst of misses. *(Before this
rule the plate copied osu!'s own combobreak cadence from `ComboEffects.cs`; it was replaced by a
simple one: every miss, every time.)*
per break, reopened by the next hit judgement.
