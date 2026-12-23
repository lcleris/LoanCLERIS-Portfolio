import { useEffect, useRef } from "react"

const begin = async (canvas: HTMLCanvasElement) => {
  const { startStage } = await import("./stage")

  return startStage(canvas)
}

export const Rooms = () => {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const stage = canvas && begin(canvas)

    stage?.catch(() => {
      document.documentElement.dataset.flat = ""
    })

    return () => {
      stage
        ?.then((stop) => {
          stop()
        })
        .catch(() => null)
    }
  }, [])

  return <canvas aria-hidden="true" className="rooms-canvas" ref={ref} />
}
