// The decisions of Slide to copy that need no DOM. Positions are in px along a track `length` px
// long: 0 is the start, `length` is the end. Velocities are in px/ms, positive towards the end.

// DESIGN.md, "Motion", "Slide to copy, confirm threshold".
const CONFIRM_FROM = 0.9
const FLICK_FROM = 0.5
const FLICK_VELOCITY = 0.6

// DESIGN.md, "Motion", "Drag".
const RESISTANCE = 0.2
const MAX_OVERSHOOT = 12

/** Whether letting go of the thumb at `x` copies the address. Anything else springs back. */
export const confirmsOnRelease = (
  x: number,
  length: number,
  velocity: number
) =>
  length > 0 &&
  (x >= length * CONFIRM_FROM ||
    (x > length * FLICK_FROM && velocity >= FLICK_VELOCITY))

/** Where the thumb shows when the pointer asks for `raw`: 1:1 on the track, held back past either end. */
export const resist = (raw: number, length: number) => {
  if (raw < 0) {
    return -Math.min(MAX_OVERSHOOT, -raw * RESISTANCE)
  }

  if (raw > length) {
    return length + Math.min(MAX_OVERSHOOT, (raw - length) * RESISTANCE)
  }

  return raw
}
