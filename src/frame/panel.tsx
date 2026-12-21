import type { ReactNode } from "react"

import { useEffect, useRef } from "react"

import { PANELS } from "./panels"

// The two-character Japanese label of each eyebrow. Intro has no eyebrow.
const JA = {
  background: "学歴",
  contact: "連絡",
  experience: "経歴",
  stack: "技術",
} as const

// `backdrop` is drawn behind the content, as a direct child of the section.
type PanelProps = { backdrop?: ReactNode; children?: ReactNode } & (
  | { id: "intro"; title?: never }
  | { id: keyof typeof JA; title: string }
)

// DESIGN.md, "Motion", "Panel entrance". A panel below the fold at mount hides its groups with
// `data-entrance` until it is 20% visible, once. The attribute is written on the element, not in
// React state, so the prerendered HTML and the hydration are untouched, and with no script
// nothing is hidden. The groups are the `enter` elements of the panel.
const useEntrance = (id: PanelProps["id"]) => {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = ref.current
    let observer: IntersectionObserver | null = null

    if (
      id !== "intro" &&
      section !== null &&
      section.getBoundingClientRect().top > innerHeight * 0.8
    ) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting === true) {
            delete section.dataset.entrance
            observer?.disconnect()
          }
        },
        { threshold: 0.2 }
      )
      section.dataset.entrance = ""
      observer.observe(section)
    }

    return () => {
      observer?.disconnect()
    }
  }, [id])

  return ref
}

export const Panel = ({ backdrop, id, title, children }: PanelProps) => {
  const ref = useEntrance(id)

  return (
    <section
      className="relative z-1 grid min-h-(--panel-h) snap-start content-center pt-20 pb-14 wide:pt-22"
      id={id}
      ref={ref}
    >
      {backdrop}
      <div className="wrap">
        {id === "intro" ? null : (
          <header className="mb-8 flex enter items-center gap-3">
            <span className="font-mono text-label text-muted-foreground">
              {String(PANELS.indexOf(id) + 1).padStart(2, "0")}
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
}
