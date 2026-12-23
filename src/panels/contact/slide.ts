const CONFIRM_FROM = 0.9
const FLICK_FROM = 0.5
const FLICK_PX_PER_MS = 0.6

const RESISTANCE = 0.2
const MAX_OVERSHOOT_PX = 12

export const confirmsOnRelease = (
  x: number,
  length: number,
  velocity: number
) =>
  length > 0 &&
  (x >= length * CONFIRM_FROM ||
    (x > length * FLICK_FROM && velocity >= FLICK_PX_PER_MS))

export const resist = (raw: number, length: number) => {
  if (raw < 0) {
    return -Math.min(MAX_OVERSHOOT_PX, -raw * RESISTANCE)
  }

  if (raw > length) {
    return length + Math.min(MAX_OVERSHOOT_PX, (raw - length) * RESISTANCE)
  }

  return raw
}
