import type { RefObject } from "react"

// The place of the hero showpiece, empty until the Desk scene exists (GAPS.md, "Desk scene").
// The Sakura branch keeps its blossoms clear of it.
export const Stage = ({ ref }: { ref: RefObject<HTMLDivElement | null> }) => (
  <div className="min-w-0" ref={ref} />
)
