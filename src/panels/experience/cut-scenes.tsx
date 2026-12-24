import { m } from "../../paraglide/messages.js"

const SCENES = [
  { name: () => m.experience_crane(), stop: "vertuoza" },
  { name: () => m.experience_heart(), stop: "masana" },
  { name: () => m.experience_reactor(), stop: "orano" },
  { name: () => m.experience_screens(), stop: "candriam" },
  { name: () => m.experience_computer(), stop: "cognacq-jay" },
  { name: () => m.experience_rush_bell(), stop: "tf1" },
] as const

// The thing to press in a room. src/rooms/cut-scene.ts places the button and plays the scene.
export const CutScenes = () => (
  <div className="scene-layer">
    {SCENES.map(({ name, stop }) => (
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
