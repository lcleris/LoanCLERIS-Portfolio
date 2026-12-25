import type { STOPS } from "@/rooms/stops"

interface CutScenesProps {
  scenes: readonly {
    name: () => string
    stop: (typeof STOPS)[number]["id"]
  }[]
}

// The thing to press in a room. src/rooms/cut-scene.ts places the button and plays the scene.
export function CutScenes({ scenes }: CutScenesProps) {
  return (
    <div className="scene-layer">
      {scenes.map(({ name, stop }) => (
        <button
          aria-label={name()}
          className="scene-button touch-manipulation"
          data-cut-scene={stop}
          key={stop}
          type="button"
        />
      ))}
    </div>
  )
}
