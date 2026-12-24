import type { PANELS } from "../frame/panels"
import type { Leg } from "./journey"
import type { FIGURES } from "./keys"

export type Shot = readonly [number, number, number, number, number, number]

interface Stop {
  id: string
  panel: (typeof PANELS)[number]
  rest: Shot
  room: RoomName
  figure: keyof typeof FIGURES
}

export const ROOMS = {
  candriam: { glow: 0x2f_ae_78, sign: { scale: 1, x: -0.65, y: 2.39 } },
  "cognacq-jay": { glow: 0xf2_6a_58, sign: { scale: 1.05, x: -0.62, y: 2.4 } },
  contact: { glow: 0xff_8f_ae, sign: { scale: 0.73, x: 0.91, y: 2.194 } },
  desk: { glow: 0xf2_56_8c, sign: { scale: 0.62, x: -1.27, y: 2.52 } },
  masana: { glow: 0x4d_b3_f0, sign: { scale: 1.5, x: 0.15, y: 2.16 } },
  orano: { glow: 0x5a_68_ff, sign: { scale: 1.35, x: 0.53, y: 2.24 } },
  school: { glow: 0x9b_84_f0, sign: { scale: 1, x: -0.84, y: 2.4 } },
  stack: { glow: 0xff_d2_3c, sign: { scale: 1, x: -0.88, y: 2.4 } },
  tf1: { glow: 0x2f_bf_ae, sign: { scale: 1, x: -0.89, y: 2.46 } },
  vertuoza: { glow: 0xff_ae_2b, sign: { scale: 1.4, x: 0.63, y: 2.1 } },
} as const

export type RoomName = keyof typeof ROOMS

export const STOPS: readonly Stop[] = [
  {
    figure: "keyboard",
    id: "intro",
    panel: "intro",
    rest: [0.04, 1.12, -0.06, 6.2, 45, 26],
    room: "desk",
  },
  {
    figure: "building",
    id: "vertuoza",
    panel: "experience",
    rest: [0.1, 1.72, 0, 6.5, 45, 22],
    room: "vertuoza",
  },
  {
    figure: "heart",
    id: "masana",
    panel: "experience",
    rest: [0.02, 1.15, 0, 6.2, 42, 25],
    room: "masana",
  },
  {
    figure: "atom",
    id: "orano",
    panel: "experience",
    rest: [0.02, 1.25, 0, 6.2, 47, 25],
    room: "orano",
  },
  {
    figure: "chart",
    id: "candriam",
    panel: "experience",
    rest: [0.02, 1.2, 0, 6.2, 43, 25],
    room: "candriam",
  },
  {
    figure: "network",
    id: "cognacq-jay",
    panel: "experience",
    rest: [0.02, 1.2, 0, 6.2, 45, 26],
    room: "cognacq-jay",
  },
  {
    figure: "service",
    id: "tf1",
    panel: "experience",
    rest: [0, 1.15, 0, 6.2, 44, 25],
    room: "tf1",
  },
  {
    figure: "chefHat",
    id: "kitchen",
    panel: "background",
    rest: [-0.12, 1.15, -0.1, 6, 48, 25],
    room: "school",
  },
  {
    figure: "graduationCap",
    id: "schools",
    panel: "background",
    rest: [0.12, 1.15, -0.1, 6, 39, 25],
    room: "school",
  },
  {
    figure: "layers",
    id: "stack",
    panel: "stack",
    rest: [0.02, 1.15, 0, 6.2, 45, 24],
    room: "stack",
  },
  {
    figure: "envelope",
    id: "contact",
    panel: "contact",
    rest: [0.02, 1.26, 0, 6.08, 18, 18],
    room: "contact",
  },
]

export const turnsRoom = ({ from, to }: Pick<Leg, "from" | "to">) =>
  STOPS[from]?.panel !== STOPS[to]?.panel

export const mixShots = (a: Shot, b: Shot, way: number) => {
  const on = (i: 0 | 1 | 2 | 3 | 4 | 5) => a[i] + (b[i] - a[i]) * way

  return [on(0), on(1), on(2), on(3), on(4), on(5)] satisfies Shot
}
