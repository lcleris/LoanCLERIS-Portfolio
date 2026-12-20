import type { ReactNode } from "react"

// The five panels in page order. The eyebrow number is the position, never a retyped "04".
const ORDER = ["intro", "experience", "background", "stack", "contact"] as const

// The two-character Japanese label of each eyebrow. Intro has no eyebrow.
const JA = {
  background: "学歴",
  contact: "連絡",
  experience: "経歴",
  stack: "技術",
} as const

type PanelProps =
  | { id: "intro"; title?: never; children?: ReactNode }
  | { id: keyof typeof JA; title: string; children?: ReactNode }

export const Panel = ({ id, title, children }: PanelProps) => (
  <section
    className="relative z-1 grid min-h-(--panel-h) snap-start content-center pt-20 pb-14 wide:pt-22"
    id={id}
  >
    <div className="wrap">
      {id === "intro" ? null : (
        <header className="mb-8 flex items-center gap-3">
          <span className="font-mono text-label text-muted-foreground">
            {String(ORDER.indexOf(id) + 1).padStart(2, "0")}
          </span>
          <span
            aria-hidden="true"
            className="text-body leading-none tracking-ja-label text-brand"
            lang="ja"
          >
            {JA[id]}
          </span>
          <h2 className="font-mono text-label text-muted-foreground uppercase">
            {title}
          </h2>
          <i aria-hidden="true" className="h-px flex-1 bg-border" />
        </header>
      )}
      {children}
    </div>
  </section>
)
