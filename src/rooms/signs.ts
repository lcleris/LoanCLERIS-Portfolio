import type { RoomName } from "./stops"

import {
  CanvasTexture,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three"

import { seg, smooth } from "./journey"
import { ROOMS } from "./stops"

// One tube of a neon: its path in the space of the mark, and its colour. Two colours run
// from the left of the mark to its right.
interface Tube {
  colours: readonly [number, number?]
  path: string
}

interface Mark {
  // On a low wall the name stands beside the mark, not under it.
  beside?: boolean
  box: readonly [x: number, y: number, width: number, height: number]
  thick: number
  tubes: readonly Tube[]
}

const WEAVE = 0x4f_c4_ff

// The marks follow the official logos of the companies, one path for each line of glass.
const MARKS: Partial<Record<RoomName, Mark>> = {
  candriam: {
    beside: true,
    box: [-150, -150, 300, 300],
    thick: 11,
    tubes: [
      {
        colours: [WEAVE],
        path: "M-38-145A202.5 202.5 0 0 0 44 0M-13-149A177.5 177.5 0 0 0 67-15M11-149A153 153 0 0 0 95-27M36-145A128.5 128.5 0 0 0 139-37M62-136A105 105 0 0 0 136-62M145-38A202.5 202.5 0 0 0 0 44M149-13A177.5 177.5 0 0 0 15 67M149 11A153 153 0 0 0 27 95M145 36A128.5 128.5 0 0 0 37 139M136 62A105 105 0 0 0 62 136M38 145A202.5 202.5 0 0 0-44 0M13 149A177.5 177.5 0 0 0-67 15M-11 149A153 153 0 0 0-95 27M-36 145A128.5 128.5 0 0 0-139 37M-62 136A105 105 0 0 0-136 62M-145 38A202.5 202.5 0 0 0 0-44M-149 13A177.5 177.5 0 0 0-15-67M-149-11A153 153 0 0 0-27-95M-145-36A128.5 128.5 0 0 0-37-139M-136-62A105 105 0 0 0-62-136",
      },
    ],
  },
  "cognacq-jay": {
    beside: true,
    box: [405, 65, 435, 435],
    thick: 30,
    tubes: [
      {
        colours: [0xff_d8_2e],
        path: "M566 160C500 166 420 236 420 310C420 380 500 450 574 462",
      },
      {
        colours: [0xff_a0_1f],
        path: "M688 142C740 210 822 290 822 372C822 450 740 500 642 466",
      },
      {
        colours: [0xff_7a_d0],
        path: "M631 80A16 16 0 1 1 631 112A16 16 0 1 1 631 80Z",
      },
    ],
  },
  masana: {
    box: [1, 0, 1105, 947],
    thick: 48,
    tubes: [
      {
        colours: [0x3d_ff_dc],
        path: "M347 0V626A346 321 0 0 1 1 947V310A346 310 0 0 1 347 0ZM761 0V470A346 318 0 0 1 415 788V310A346 310 0 0 1 761 0ZM1106 0V300A277 252 0 0 1 829 552V246A277 246 0 0 1 1106 0Z",
      },
    ],
  },
  orano: {
    box: [0, 0, 141, 141],
    thick: 3,
    tubes: [
      {
        colours: [0xff_e6_00],
        path: "m98.5 134.1c13.5-9.6 22-18.9 31.6-36.5 5.6-9.7 11.4-45.3 5.1-69.5 6.9 12.5 8 38.1 2 57.9-5.9 20.7-18.8 35.6-38.7 48.1m-15.2 2.2c-11.9-.8-20.4-5.8-29.7-12 25.1 8.4 46.2-2.8 59.7-40 5.8-7.8 7.6-13.5 9.3-20.3-2.7 22.6-15.4 64.1-39.3 72.3M37.7 116.7c3.6 2.7 8.2 4.9 12.2 6.3 14.3 9.9 28.6 13.7 30 14-16.5 1.6-29.7-8.9-42.2-20.3M20.5 49.8C1.6 80.6 26 115.3 51.7 131.2 32.1 125.8 17.7 108 11.1 93.1 4.7 77.3 6 64.5 20.5 49.8m89.3 39.1C99.4 114.4 84.1 125.7 67.5 124 47.4 122.5 38.6 116.7 28 100.4c0 0 0 .1.1.1-3.4-5.5-5-13.3-5.3-19.4 12.8 31 61 40.7 87 7.8M53.1 34.6C66.3 23 81.7 14.6 96 15.1c25.3 1.2 25.8 40.9 15.7 68.8-27 36.8-72.4 26.3-82.9-1.3-3-13.1 3.5-29.5 24.3-48M132.4 12.1C129.1 6.6 116.8-2 95.8.4 69.5.4 44.2 14.6 27 28.1 9.6 42.1.1 55.3 0 62.8c-.2 9.4 5 29.1 15.3 44.5 10.1 14.6 19.1 19.7 32.8 26.7 13.5 7.2 31.3 11.3 44.8 3.6 17-3.6 32.5-23.1 42.2-43.5 9.4-19.2 12.3-58.8-2.7-82",
      },
    ],
  },
  tf1: {
    box: [0, 0, 409, 149],
    thick: 9,
    tubes: [
      {
        colours: [0x3d_6b_ff, 0xff_2b_3d],
        path: "M0 0H409V149H0Z",
      },
      {
        colours: [0xff_ff_ff],
        path: "M101.4 127.2H55.6V58.9H31.9V22.9H125.1V58.9H101.4ZM181.1 127.2V22.9H266.2V49.1H226.9V67.9H255.2V94.1H226.9V127.2ZM320.2 127.2V35.6L367.6 22.1V127.2Z",
      },
    ],
  },
  vertuoza: {
    box: [52, 52, 227, 187],
    thick: 24,
    tubes: [
      {
        colours: [0xff_f4_d6],
        path: "M68 67.5H185M222.5 67.5H263.5M94 119.5H126.5M164.5 119.5H243M121.5 171.3H170M208 171.3H215.6M144 223H191.5",
      },
    ],
  },
}

// The picture of a sign, in its own pixels, and the border its light needs around it.
const WIDTH = 1024
const HEIGHT = 512
const EDGE = 200
const PIXEL = 1.9 / WIDTH

const css = (colour: number, white = 0) =>
  new Color(colour).lerp(new Color(1, 1, 1), white).getStyle()

const paint = (draw: (pen: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas")
  const pen = canvas.getContext("2d")

  canvas.width = WIDTH + EDGE * 2
  canvas.height = HEIGHT + EDGE * 2

  if (pen) {
    pen.translate(EDGE, EDGE)
    draw(pen)
  }

  const texture = new CanvasTexture(canvas)

  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  return new Mesh(
    new PlaneGeometry(canvas.width * PIXEL, canvas.height * PIXEL),
    new MeshBasicMaterial({
      depthWrite: false,
      map: texture,
      transparent: true,
    })
  )
}

const MARK = { height: 280, width: 640 }

const sizeOf = ({ box }: Mark) =>
  Math.min(MARK.height / box[3], MARK.width / box[2])

const place = (pen: CanvasRenderingContext2D, mark: Mark) => {
  const { box, thick } = mark
  const [x, y, , height] = box
  const size = sizeOf(mark)

  pen.translate(22, MARK.height - height * size)
  pen.scale(size, size)
  pen.translate(-x, -y)
  pen.lineCap = "round"
  pen.lineJoin = "round"
  pen.lineWidth = thick
}

const strokeOf = (
  pen: CanvasRenderingContext2D,
  { box: [x, , width] }: Mark,
  { colours: [from, to = from] }: Tube,
  white = 0
) => {
  const run = pen.createLinearGradient(x, 0, x + width, 0)

  run.addColorStop(0.15, css(from, white))
  run.addColorStop(0.85, css(to, white))

  return run
}

const paintLight = (mark: Mark) =>
  paint((pen) => {
    place(pen, mark)

    for (const tube of mark.tubes) {
      const path = new Path2D(tube.path)

      // A wide glow on the wall, then the glass, then its white heart.
      for (const [blur, alpha] of [
        [190, 0.8],
        [100, 0.9],
        [40, 1],
      ] as const) {
        pen.globalAlpha = alpha
        pen.shadowBlur = blur
        pen.shadowColor = css(tube.colours[0])
        pen.strokeStyle = strokeOf(pen, mark, tube)
        pen.stroke(path)
      }

      pen.globalAlpha = 1
      pen.shadowBlur = 0

      for (const [width, white] of [
        [1, 0],
        [0.6, 0.35],
        [0.28, 0.95],
      ] as const) {
        pen.lineWidth = mark.thick * width
        pen.strokeStyle = strokeOf(pen, mark, tube, white)
        pen.stroke(path)
      }

      pen.lineWidth = mark.thick
    }
  })

const nameAt = (mark?: Mark) => {
  if (!mark) {
    return { align: "left", x: 22, y: 150 } as const
  }

  const width = mark.box[2] * sizeOf(mark)

  return mark.beside === true
    ? ({ align: "left", x: 22 + width + 56, y: 176 } as const)
    : ({ align: "center", x: 22 + width / 2, y: 400 } as const)
}

const paintWall = (name: string, mark?: Mark) =>
  paint((pen) => {
    const { align, x, y } = nameAt(mark)

    pen.fillStyle = "white"
    pen.globalAlpha = 0.9
    pen.font = `600 ${mark ? 104 : 150}px Geist, system-ui, sans-serif`
    pen.letterSpacing = "-4px"
    pen.textAlign = align
    pen.fillText(name, x, y)

    if (mark) {
      place(pen, mark)
      pen.globalAlpha = 0.3
      pen.strokeStyle = css(0x14_08_2a)

      for (const { path } of mark.tubes) {
        pen.stroke(new Path2D(path))
      }
    }
  })

// The neon catches once, then holds.
const power = (landed: number) =>
  landed < 0.88
    ? smooth(seg(landed, 0.72, 0.76)) * (1 - 0.8 * seg(landed, 0.8, 0.82))
    : 0.2 + 0.8 * smooth(seg(landed, 0.88, 0.94))

export const createSign = (room: RoomName, name: string) => {
  const mark = MARKS[room]
  const { scale, x, y } = ROOMS[room].sign
  const group = new Group()
  const wall = paintWall(name, mark)
  const light = mark && paintLight(mark)

  group.position.set(x, y, 0.125)
  group.scale.setScalar(scale)
  wall.renderOrder = 2
  group.add(wall)

  if (light) {
    light.position.z = 0.04
    light.renderOrder = 3
    group.add(light)
  }

  return {
    group,
    light: (landed: number, go: number) => {
      if (light) {
        light.material.opacity = power(landed) * (1 - smooth(seg(go, 0, 0.3)))
      }
    },
    textures: [wall, light].flatMap((mesh) => mesh?.material.map ?? []),
  }
}
