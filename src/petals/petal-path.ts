// One petal, pointing up from the origin, as a path of `g`. The caller fills it.
export const petalPath = (g: CanvasRenderingContext2D, r: number) => {
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(r * 0.58, -r * 0.12, r * 0.66, -r * 0.86, r * 0.17, -r)
  g.lineTo(0, -r * 0.8)
  g.lineTo(-r * 0.17, -r)
  g.bezierCurveTo(-r * 0.66, -r * 0.86, -r * 0.58, -r * 0.12, 0, 0)
}
