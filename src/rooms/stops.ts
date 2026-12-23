import type { FIGURES } from "./keys"

export type Shot = readonly [number, number, number, number, number, number]

interface Stop {
  arrive?: Shot
  id: string
  leave?: Shot
  rest: Shot
  room: RoomName
  figure: keyof typeof FIGURES
}

export const ROOMS = {
  candriam: { glow: 0x2f_ae_78, sign: { scale: 0.78, x: -0.86, y: 2.5 } },
  "cognacq-jay": { glow: 0xf2_6a_58, sign: { scale: 0.74, x: -0.92, y: 2.56 } },
  contact: { glow: 0xff_8f_ae, sign: { scale: 0.8, x: 2.12, y: 2.44 } },
  desk: { glow: 0xf2_56_8c, sign: { scale: 0.62, x: -1.27, y: 2.52 } },
  masana: { glow: 0x4d_b3_f0, sign: { scale: 1, x: -0.5, y: 2.4 } },
  orano: { glow: 0x5a_68_ff, sign: { scale: 1, x: 0.2, y: 2.4 } },
  school: { glow: 0x9b_84_f0, sign: { scale: 1, x: -0.84, y: 2.4 } },
  stack: { glow: 0xff_d2_3c, sign: { scale: 1, x: -0.88, y: 2.4 } },
  tf1: { glow: 0x2f_bf_ae, sign: { scale: 0.62, x: -1.12, y: 2.06 } },
  vertuoza: { glow: 0xff_ae_2b, sign: { scale: 1, x: 0.25, y: 2.3 } },
} as const

export type RoomName = keyof typeof ROOMS

export const WIDE: Shot = [0, 1.3, 0, 7.4, 45, 24]

export const STOPS: readonly Stop[] = [
  {
    figure: "keyboard",
    id: "intro",
    leave: [-0.3, 1.15, -0.95, 2.1, 36, 34],
    rest: [0.04, 1.12, -0.06, 6.2, 45, 26],
    room: "desk",
  },
  {
    figure: "building",
    id: "vertuoza",
    rest: [0.1, 1.72, 0, 6.5, 45, 22],
    room: "vertuoza",
  },
  {
    arrive: [-1.1, 1.05, 0.4, 2.6, 40, 16],
    figure: "heart",
    id: "masana",
    rest: [0.02, 1.15, 0, 6.2, 42, 25],
    room: "masana",
  },
  {
    arrive: [0.12, 0.5, 0.12, 3, 45, 52],
    figure: "atom",
    id: "orano",
    rest: [0.02, 1.25, 0, 6.2, 47, 25],
    room: "orano",
  },
  {
    arrive: [0.15, 1.5, -1.5, 2.2, 22, 12],
    figure: "chart",
    id: "candriam",
    rest: [0.02, 1.2, 0, 6.2, 43, 25],
    room: "candriam",
  },
  {
    arrive: [0.05, 1.15, -1.1, 2.4, 24, 10],
    figure: "network",
    id: "cognacq-jay",
    rest: [0.02, 1.2, 0, 6.2, 45, 26],
    room: "cognacq-jay",
  },
  {
    arrive: [0.42, 1.42, -1.1, 2.6, 38, 24],
    figure: "service",
    id: "tf1",
    rest: [0, 1.15, 0, 6.2, 44, 25],
    room: "tf1",
  },
  {
    figure: "chefHat",
    id: "kitchen",
    rest: [-0.12, 1.15, -0.1, 6, 48, 25],
    room: "school",
  },
  {
    figure: "graduationCap",
    id: "schools",
    rest: [0.12, 1.15, -0.1, 6, 39, 25],
    room: "school",
  },
  {
    figure: "words",
    id: "stack",
    rest: [0.02, 1.15, 0, 6.2, 45, 24],
    room: "stack",
  },
  {
    arrive: [0.7, 0.75, -1.1, 2.6, 34, 18],
    figure: "envelope",
    id: "contact",
    rest: [0.02, 1.25, 0, 6.4, 43, 24],
    room: "contact",
  },
]
