# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS served by tosu (no build step). Assumption from the brief: this is a
personal overlay, not a distributed app.

## Users

Kaua, playing osu! on stream, and the people watching the stream. The player sets it up
once in OBS; the audience reads it in a fraction of a second while the map is running.

## Product Purpose

Put the live performance of the play — max pp, current pp, mods, judgement counts and
grade — into one small plate that never competes with gameplay. Success is a viewer
reading grade, pp and misses without the player explaining anything.

## Positioning

Not a now-playing card and not a replay browser: it is a scoreboard for the run. It has
no cover art, no title, no skin dependence, and its colour only ever means "what the play
is doing right now".

## Operating Context

- tosu 4.26.3 serving `static/aether-minimal/`; data from the advanced websocket v2.
- OBS Browser Source, 340 x 70, transparent background, usually small in a corner.
- States that matter: gameplay, results screen, song select, menu.

## Capabilities and Constraints

- Detects max pp from `performance.accuracy.100`; falls back to `play.pp.maxAchievable`.
- Outside a play it shows that ceiling alone, centred in the left stage, with the grade at SS.
- Reads hits, mods, pp and rank during play and from `resultsScreen` after it.
- Every miss pulses the plate and the current pp red: 70ms in, 60ms held, 240ms out, one
  animation at a time, no cooldown and no queue — a new miss simply restarts the curve. The counts
  stay ungated, and slider breaks are counted but never pulse.
- Rank colours are fixed by the brief: SS/S gold — silver when the play holds HD or FL — A
  green, B blue, C pink, D red.
- Judgements are fixed by the brief: 100 green, 50 yellow, miss red, SB grey, dots only.
- Mods are their acronyms alone, each set in a disc of its osu! category colour (reduction
  green, increase red, automation cyan, conversion indigo; neutral for anything outside those
  four), hung on the plate's bottom edge beside the max pp.
- Canvas is fixed at 340 x 70; the overlay scales as a whole in OBS.

## Brand Commitments

Pinned by the reference the user supplied: a flat, smoked-glass plate with nothing breaking
its outline, the current pp centred in the left stage with its mod acronyms beneath it,
dot-only judgement counts to the right of the number, and the grade alone on the far right
behind a hairline. Outside a play the stage shows the map's ceiling and the grade reads SS. No
wallpaper, no glow, no decorative icons, no pill, no label on a number.

## Evidence on Hand

No user data, screenshots of real plays, or testimonials were provided. The demo fixture
is invented sample data and is labelled as such in the README; it must not be presented
as a real score.

## Product Principles

1. **Glance, not read.** The grade and the pp are legible before anything else.
2. **Colour is data.** A colour only appears when it carries meaning: rank, mod category, judgement.
3. **Never cover the play.** The plate stays small, flat and quiet outside its numbers.
4. **Only what tosu can prove.** No invented accuracy, pp or rank; missing data shows as 0 or a dash.

## Accessibility & Inclusion

The plate is display-only, so it exposes each judgement with a text label for assistive
tech, keeps live text above 4.5:1 on the plate, and marks missing values as placeholders. The fade
peaks at a soft 15% tint with no flash, arrives in 70ms and leaves in 240ms, and it is drawn by the
page itself, so the same feedback reaches everyone whatever the machine's motion or appearance
settings are.
