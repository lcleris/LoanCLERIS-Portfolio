import { m } from "../../paraglide/messages.js"

// The bell of the kitchen. src/rooms/kitchen.ts places the button and plays the dinner rush.
export const Rush = () => (
  <div className="scene-layer" data-rush>
    <button
      aria-label={m.experience_rush_bell()}
      className="scene-button touch-manipulation"
      type="button"
    />
  </div>
)
