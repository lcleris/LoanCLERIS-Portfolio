interface HankoProps {
  className?: string
  label?: string
}

export function Hanko({ className, label }: HankoProps) {
  return (
    <svg
      aria-hidden={label === undefined ? "true" : undefined}
      aria-label={label}
      className={className}
      role={label === undefined ? undefined : "img"}
      viewBox="0 0 100 100"
    >
      <g
        className="font-jp font-bold text-hanko"
        fill="currentColor"
        fontSize="35"
        lang="ja"
        textAnchor="middle"
      >
        <rect
          fill="none"
          height="88"
          rx="15"
          stroke="currentColor"
          strokeWidth="7"
          width="88"
          x="6"
          y="6"
        />
        <text x="68" y="46">
          ク
        </text>
        <text x="68" y="83">
          レ
        </text>
        <text x="32" y="46">
          リ
        </text>
        <text x="32" y="83">
          ス
        </text>
      </g>
    </svg>
  )
}
