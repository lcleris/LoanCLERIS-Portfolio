export function GooFilter({ id }: { id: string }) {
  return (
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
}
