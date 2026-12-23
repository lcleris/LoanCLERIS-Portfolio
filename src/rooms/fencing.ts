import { CubicInterpolant } from "three"

export const HIT = 7700
export const SLICE = 9460

// Each exchange has its own point of contact along the blade and exit path.
const shots = [
  { at: 2440, reach: 0.69, rebound: [1.32, 0.98, 0.22] },
  { at: 3260, reach: 0.77, rebound: [1.08, -0.75, -0.84] },
  { at: 4080, reach: 0.72, rebound: [0.34, 1.31, -1.02] },
  { at: 5150, reach: 0.79, rebound: [1.52, 0.46, 0.47] },
  { at: 5970, reach: 0.81, rebound: [0.72, 1.21, 0.83] },
  { at: 6790, reach: 0.65, rebound: [1.21, -0.45, 0.64] },
  { at: HIT, reach: 0, rebound: [] },
]

const finish = { at: SLICE, reach: 0.85, rebound: [] }

export const shotAt = (at: number) =>
  shots.find((shot) => at < shot.at + 345) ?? finish

// Radians in the room for the blade, relative to the joints for the body.
// The arm leads the wrist into a block, then carries through after contact.
type Pose = [
  time: number,
  elevation: number,
  depth: number,
  elbow: number,
  sweep: number,
  hips: number,
  lean: number,
  dip: number,
]

const poses: Pose[] = [
  [0, 1.5, 0, -0.8, 0, 0, 0, 0],
  [1370, 1.24, 0.1, -1.14, 0.28, 0.6, 0, 0],
  // Blue: high outside guard, low sweep, rising cross-body block.
  [1940, 1.89, 0.25, -0.99, -0.38, 0.53, 0.04, 0.028],
  [2270, 0.96, -0.37, -0.54, 0.27, 0.77, -0.03, 0.01],
  [2440, 0.56, -0.39, -0.49, 0.48, 0.87, -0.06, 0.018],
  [2580, 0.38, -0.58, -0.7, 0.59, 0.98, -0.04, 0.034],
  [2860, 0.78, -0.66, -1.16, 0.29, 0.95, 0.01, 0.05],
  [3260, -0.44, 0.18, -1.5, -0.17, 0.71, -0.07, 0.122],
  [3420, -0.66, 0.14, -1.62, -0.46, 0.48, -0.08, 0.107],
  [3670, -0.25, 0.29, -1.17, -0.52, 0.42, 0, 0.072],
  [4080, 1.03, -0.87, -0.8, 0.63, 1.04, -0.055, 0.014],
  [4250, 1.83, -0.61, -0.53, 0.71, 1.09, -0.03, 0],
  // Roll the wrist while the blade retracts, re-ignite on the return.
  [4570, 3.84, 0.16, -1.19, -0.24, 0.71, 0.04, 0.045],
  [4900, 5.79, 0.18, -1.53, -0.55, 0.49, 0, 0.085],
  [5150, 6.46, -0.64, -1.06, 0.38, 0.91, -0.087, 0.077],
  [5320, 6.83, -0.94, -0.83, 0.58, 1.11, -0.04, 0.049],
  [5680, 7.99, -0.08, -0.27, -0.13, 0.77, 0.06, 0.01],
  [5970, 7.04, 0.14, -0.48, -0.22, 0.55, 0.085, 0.068],
  [6140, 6.76, 0.32, -0.68, -0.41, 0.47, 0.02, 0.086],
  [6390, 7.32, -0.4, -0.94, 0.19, 0.81, -0.03, 0.028],
  [6790, 6.15, -0.58, -1.15, 0.52, 1.09, -0.07, 0.097],
  [6990, 5.62, -1.27, -1.71, 0.37, 0.98, -0.05, 0.125],
  // A late recovery leaves the face exposed. Recoil, gather, then cut.
  [HIT, 5.86, 0.31, -1.42, -0.54, 0.56, 0, 0.027],
  [7840, 5.58, 0.49, -2.04, -0.62, 0.44, 0.16, 0.055],
  [8270, 5.61, 0.17, -1.68, -0.18, 0.78, -0.08, 0.112],
  [8700, 6.86, 0.31, -0.83, -0.46, 0.58, -0.06, 0.087],
  [9050, 8.53, 0.18, -0.18, -0.47, 0.35, 0.06, 0.041],
  [9200, 8.21, 0.14, -0.36, -0.29, 0.42, 0.02, 0.054],
  [SLICE, 6.49, -0.49, -0.94, 0.39, 0.91, -0.105, 0.093],
  [9730, 5.56, -1.32, -1.64, 0.68, 1.14, -0.12, 0.138],
  [9960, 5.73, -1.27, -1.56, 0.6, 1.08, -0.079, 0.11],
  [10_670, 7.54, -0.17, -0.93, 0.09, 0.75, 0, 0],
  [11_380, 7.81, 0, -1.25, 0.18, 0.64, 0, 0],
]

// Round the changes of direction in time, so a dropped frame never changes
// the path of a parry. Hips start each turn, then the elbow, then the blade.
const choreography = () => {
  const lead = [0, 0, 2, 2, 4, 3, 4]

  const controls = new CubicInterpolant(
    new Float32Array(poses.map(([time]) => time)),
    new Float32Array(poses.flatMap(([, ...pose]) => pose)),
    lead.length
  )

  const interval = 18
  const last = poses.at(-1)?.[0] ?? 0
  const count = Math.ceil(last / interval) + 1
  const times = Float32Array.from({ length: count }, (_, i) => i * interval)
  const values = new Float32Array(times.length * lead.length)
  const radius = 12

  // Average neighbouring poses with a cosine window. Sample only once,
  // then reuse the same curve for the figure, trail and impact positions.
  for (let i = 0; i < count + Math.max(...lead); i += 1) {
    for (let j = -radius; j <= radius; j += 1) {
      const weight = (1 + Math.cos((Math.PI * j) / radius)) / (2 * radius)
      const pose = controls.evaluate((i + j) * interval)

      for (const [channel, advance] of lead.entries()) {
        const row = i - advance

        if (row >= 0 && row < count) {
          const index = row * lead.length + channel
          values[index] = (values[index] ?? 0) + (pose[channel] ?? 0) * weight
        }
      }
    }
  }

  return new CubicInterpolant(times, values, lead.length)
}

let movement: CubicInterpolant | undefined

export const stanceAt = (at: number) => {
  movement ??= choreography()

  const [
    angle = 0,
    depth = 0,
    elbow = 0,
    sweep = 0,
    twist = 0,
    lean = 0,
    crouch = 0,
  ] = movement.evaluate(at)

  return { angle, depth, dip: Math.max(0, crouch), elbow, lean, sweep, twist }
}
