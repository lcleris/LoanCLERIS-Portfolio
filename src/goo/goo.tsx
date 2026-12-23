// Joins shapes that sit close together into one liquid shape (DESIGN.md, "Shapes"): the slider's
// fill and thumb, the droplet button's body and drop. A caller gives it a unique `id` and points
// a `filter` at `url("#id")`.
export const Goo = ({ id }: { id: string }) => (
  <svg aria-hidden="true" className="absolute size-0">
    <defs>
      <filter
        colorInterpolationFilters="sRGB"
        height="220%"
        id={id}
        width="140%"
        x="-20%"
        y="-60%"
      >
        <feGaussianBlur in="SourceGraphic" result="b" stdDeviation="5" />
        <feColorMatrix
          in="b"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
        />
      </filter>
    </defs>
  </svg>
)
