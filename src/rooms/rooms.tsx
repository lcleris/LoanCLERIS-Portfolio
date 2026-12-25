const begin = async (canvas: HTMLCanvasElement) => {
  const { startStage } = await import("./stage")

  return startStage(canvas)
}

const mountStage = (canvas: HTMLCanvasElement) => {
  const stage = begin(canvas)

  stage.catch(() => {
    document.documentElement.dataset.flat = ""
  })

  return () => {
    stage
      .then((stop) => {
        stop()
      })
      .catch(() => null)
  }
}

export function Rooms() {
  return <canvas aria-hidden="true" className="rooms-canvas" ref={mountStage} />
}
