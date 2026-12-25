import type { STOPS } from "@/rooms/stops"
import type { ReactNode } from "react"

interface StopProps {
  as?: "article" | "section"
  children: ReactNode
  run?: "full" | "none" | "short"
  sign: string
  stop: (typeof STOPS)[number]["id"]
  title?: string
}

const RUN = { full: "stop", none: "stop-last", short: "stop stop-short" }

export function Stop({
  as: Tag = "section",
  children,
  run = "full",
  sign,
  stop,
  title,
}: StopProps) {
  return (
    <Tag
      aria-label={title}
      className={RUN[run]}
      data-sign={sign}
      data-stop={stop}
      id={stop}
    >
      <div className="stop-copy" data-copy>
        <div className="grid w-full min-w-0 gap-4 stop-column wide:gap-6">
          {children}
        </div>
      </div>
    </Tag>
  )
}
