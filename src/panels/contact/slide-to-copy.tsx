import type { SliderValueChangeDetails } from "@ui-sdk/react/slider"
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react"

import { useEffect, useId, useRef, useState } from "react"

import { createVelocityTracker, solveSpring } from "@ui-sdk/react/gesture"
import { Slider, SliderThumb } from "@ui-sdk/react/slider"

import { cn } from "@/cn/cn"
import { GooFilter } from "@/goo/goo"
import { m } from "@/paraglide/messages.js"
import { confirmsOnRelease, resist } from "./slide"

const EMAIL = "loan.cleris@gmail.com"

type Phase = "idle" | "sliding" | "ring" | "done"

const END = 100
const STEP = 10

const MIN_RING_MS = 480
const RESET_AFTER_MS = 6500

const STALE_AFTER_MS = 80

const SPRINGS = {
  end: { damping: 26, stiffness: 300 },
  start: { damping: 42, stiffness: 520 },
} as const

const REST_DISTANCE = 0.4
const REST_SPEED = 0.006

const FRAME = 1000 / 60
const FILL_SHARE = 0.3
const FILL_NEAR = 0.3
const FILL_FADE = 18
const STRETCH_SHARE = 0.25
const STRETCH_NEAR = 0.003
const STRETCH_PER_SPEED = 0.1
const MAX_STRETCH = 0.22
const LABEL_FADE = 1.7

type Rest = keyof typeof SPRINGS

const springTowards = (rest: Rest, distance: number, velocity: number) => {
  const { damping, stiffness } = SPRINGS[rest]
  const frequency = Math.sqrt(stiffness)

  return solveSpring(
    (2 * Math.PI) / frequency,
    damping / (2 * frequency),
    distance,
    velocity
  )
}

const approach = (
  from: number,
  to: number,
  share: number,
  frames: number,
  near: number
) => {
  const next = from + (to - from) * (1 - (1 - share) ** frames)

  return Math.abs(to - next) < near ? to : next
}

const part = (root: HTMLElement, name: string) => {
  const found = root.querySelector<HTMLElement>(`[data-part="${name}"]`)

  if (!found) {
    throw new Error(`Slide to copy renders no "${name}" part`)
  }

  return found
}

class SlideMotion {
  readonly root: HTMLElement
  readonly #thumb: HTMLElement
  readonly #icon: HTMLElement
  readonly #fill: HTMLElement
  readonly #label: HTMLElement
  readonly #report: (value: number) => void
  readonly #reduced = matchMedia("(prefers-reduced-motion: reduce)")
  readonly #tracker = createVelocityTracker({ staleAfter: STALE_AFTER_MS })
  readonly #observer: ResizeObserver
  #length = 0
  #x = 0
  #fillX = 0
  #stretch = 0
  #value = 0
  #grab: { offset: number; pointer: number } | undefined
  #spring:
    | {
        onRest: (() => void) | undefined
        rest: Rest
        solver: ReturnType<typeof solveSpring>
        start: number
      }
    | undefined
  #frame = 0
  #last = 0

  constructor(root: HTMLElement, report: (value: number) => void) {
    this.root = root
    this.#report = report
    this.#thumb = part(root, "thumb")
    this.#icon = part(root, "icon")
    this.#fill = part(root, "fill")
    this.#label = part(root, "label")
    this.#observer = new ResizeObserver(this.#measure)
    this.#observer.observe(root)
  }

  get x() {
    return this.#x
  }

  get length() {
    return this.#length
  }

  get reduced() {
    return this.#reduced.matches
  }

  destroy() {
    this.#observer.disconnect()
    cancelAnimationFrame(this.#frame)
  }

  grab(pointer: number, clientX: number, time: number) {
    this.#spring = undefined
    this.#grab = { offset: clientX - this.#x, pointer }
    this.#tracker.reset()
    this.#tracker.add(time, this.#x)
    this.root.setPointerCapture(pointer)
    this.#run()
  }

  drag(pointer: number, clientX: number, time: number) {
    if (this.#grab?.pointer !== pointer) {
      return
    }

    this.#x = resist(clientX - this.#grab.offset, this.#length)
    this.#tracker.add(time, this.#x)
    this.#place()
  }

  release(pointer: number, time: number) {
    if (this.#grab?.pointer !== pointer) {
      return null
    }

    this.#grab = undefined

    return this.#tracker.velocity(time)
  }

  settle(rest: Rest, velocity: number, onRest?: () => void) {
    if (this.reduced) {
      this.jump(rest === "end" ? 1 : 0)
      onRest?.()

      return
    }

    this.#spring = {
      onRest,
      rest,
      solver: springTowards(rest, this.#x - this.#at(rest), velocity),
      start: performance.now(),
    }
    this.#run()
  }

  jump(share: number) {
    this.#spring = undefined
    this.#x = share * this.#length
    this.#run()
  }

  #at(rest: Rest) {
    return rest === "end" ? this.#length : 0
  }

  readonly #measure = () => {
    const length =
      this.root.clientWidth -
      this.#thumb.offsetWidth -
      2 * this.#thumb.offsetLeft

    const share = this.#length > 0 ? this.#x / this.#length : 0

    this.#length = length
    this.#x = share * length
    this.#fillX = this.#x
    this.#run()
  }

  #run() {
    if (!this.#frame) {
      this.#frame = requestAnimationFrame(this.#tick)
    }
  }

  readonly #tick = (now: number) => {
    const frames = this.#last ? Math.min(2, (now - this.#last) / FRAME) : 1
    const speed = this.#advance(now)
    const calm = this.reduced

    this.#fillX = approach(
      this.#fillX,
      this.#x,
      calm ? 1 : FILL_SHARE,
      frames,
      FILL_NEAR
    )
    this.#stretch = approach(
      this.#stretch,
      calm ? 0 : Math.min(MAX_STRETCH, speed * STRETCH_PER_SPEED),
      calm ? 1 : STRETCH_SHARE,
      frames,
      STRETCH_NEAR
    )
    this.#paint()

    const moving =
      this.#grab !== undefined ||
      this.#spring !== undefined ||
      this.#fillX !== this.#x ||
      this.#stretch !== 0

    this.#last = moving ? now : 0
    this.#frame = moving ? requestAnimationFrame(this.#tick) : 0
  }

  #advance(now: number) {
    const spring = this.#spring

    if (!spring) {
      return this.#grab ? Math.abs(this.#tracker.velocity(now)) : 0
    }

    const elapsed = Math.max(0, now - spring.start)
    const distance = spring.solver.position(elapsed)
    const velocity = spring.solver.velocity(elapsed)

    if (Math.abs(distance) < REST_DISTANCE && Math.abs(velocity) < REST_SPEED) {
      this.#spring = undefined
      this.#x = this.#at(spring.rest)
      spring.onRest?.()

      return 0
    }

    this.#x = this.#at(spring.rest) + distance

    return Math.abs(velocity)
  }

  #place() {
    this.#thumb.style.transform = `translateX(${this.#x}px) scaleX(${1 + this.#stretch})`
    this.#icon.style.transform = `translateX(${this.#x}px)`
  }

  #paint() {
    const progress =
      this.#length > 0 ? Math.max(0, Math.min(1, this.#x / this.#length)) : 0

    const value = Math.round((progress * END) / STEP) * STEP

    this.#place()
    this.#fill.style.transform = `translateX(${this.#fillX - this.#length}px)`
    this.#fill.style.opacity = String(
      Math.max(0, Math.min(1, this.#fillX / FILL_FADE))
    )
    this.#label.style.opacity = String(Math.max(0, 1 - progress * LABEL_FADE))

    if (value !== this.#value) {
      this.#value = value
      this.#report(value)
    }
  }
}

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)

    return true
  } catch {
    return false
  }
}

function useSlide() {
  const root = useRef<HTMLDivElement>(null)
  const motion = useRef<SlideMotion>(null)
  const [phase, setPhase] = useState<Phase>("idle")
  const [value, setValue] = useState(0)
  const [copied, setCopied] = useState(false)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    const mounted = root.current
      ? new SlideMotion(root.current, setValue)
      : null

    motion.current = mounted

    return () => {
      mounted?.destroy()
    }
  }, [])

  const confirm = (slide: SlideMotion, velocity: number, byKey: boolean) => {
    setPhase("sliding")

    // Started inside the pointer or key event: a browser refuses a clipboard write that no
    // gesture asked for.
    const writing = copyText(EMAIL)

    const land = async () => {
      const landedAt = performance.now()

      setPhase("ring")

      const ok = await writing

      const ringLeft = slide.reduced
        ? 0
        : MIN_RING_MS - (performance.now() - landedAt)

      setTimeout(
        () => {
          setCopied(ok)
          setPhase("done")

          if (!ok) {
            getSelection()?.selectAllChildren(part(slide.root, "email"))
          }

          setTimeout(() => {
            setPhase("idle")
            slide.settle("start", 0)
          }, RESET_AFTER_MS)
        },
        Math.max(0, ringLeft)
      )
    }

    const landThenReport = () => {
      land().catch(reportError)
    }

    if (byKey) {
      slide.jump(1)
      landThenReport()
    } else {
      slide.settle("end", velocity, landThenReport)
    }
  }

  const handlePointerDown = (event: PointerEvent) => {
    if (phase !== "idle" || event.button > 0) {
      return
    }

    setTouched(true)
    motion.current?.grab(event.pointerId, event.clientX, event.timeStamp)
  }

  const handlePointerMove = (event: PointerEvent) => {
    motion.current?.drag(event.pointerId, event.clientX, event.timeStamp)
  }

  const handleRelease = (event: PointerEvent) => {
    const slide = motion.current
    const velocity = slide?.release(event.pointerId, event.timeStamp) ?? null

    if (!slide || velocity === null) {
      return
    }

    if (
      event.type === "pointerup" &&
      confirmsOnRelease(slide.x, slide.length, velocity)
    ) {
      confirm(slide, velocity, false)
    } else {
      slide.settle("start", velocity)
    }
  }

  const handleValueChange = (
    next: number,
    { reason }: SliderValueChangeDetails
  ) => {
    const slide = motion.current

    const byKeyOrScreenReader =
      reason === "step-key" || reason === "accessibility-adjust"

    if (!(slide && byKeyOrScreenReader)) {
      return
    }

    setTouched(true)
    setValue(next)

    if (next >= END) {
      confirm(slide, 0, true)
    } else {
      slide.jump(next / END)
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return
    }

    event.preventDefault()

    if (motion.current && phase === "idle") {
      setTouched(true)
      confirm(motion.current, 0, true)
    }
  }

  return {
    copied,
    handleKeyDown,
    handlePointerDown,
    handlePointerMove,
    handleRelease,
    handleValueChange,
    phase,
    root,
    touched,
    value,
  }
}

const ICON = "col-start-1 row-start-1 size-5 transition"

const iconClass = (shown: boolean) => cn(ICON, { "opacity-0 blur-xs": !shown })

function Glyph({ className, d }: { className: string; d: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.2"
      viewBox="0 0 24 24"
    >
      <path d={d} />
    </svg>
  )
}

function Icons({ nudging, phase }: { nudging: boolean; phase: Phase }) {
  return (
    <span
      className="pointer-events-none absolute top-1.5 left-1.5 grid size-13 place-items-center text-primary-foreground"
      data-part="icon"
    >
      <Glyph
        className={cn(iconClass(phase === "idle" || phase === "sliding"), {
          "slide-nudge": nudging,
        })}
        d="M9 5l7 7-7 7"
      />
      <span
        className={cn(
          iconClass(phase === "ring"),
          "rounded-full border-2 border-primary-foreground/20 border-t-primary-foreground",
          { "slide-spin": phase === "ring" }
        )}
      />
      <Glyph
        className={iconClass(phase === "done")}
        d="M5 12.5l4.5 4.5L19 7.5"
      />
    </span>
  )
}

function Address({ copied, shown }: { copied: boolean; shown: boolean }) {
  return (
    <span
      className={cn(
        "absolute inset-0 flex items-center pr-16 pl-6 font-medium whitespace-nowrap text-sakura-foreground transition-opacity motion-reduce:transition-none",
        shown
          ? "delay-(--duration-fast) duration-(--duration-move)"
          : "pointer-events-none opacity-0"
      )}
    >
      <span
        className={cn(
          "flex min-w-0 items-center gap-2 transition-transform motion-reduce:transition-none",
          shown
            ? "delay-(--duration-fast) duration-(--duration-enter) ease-out"
            : "translate-x-2.5"
        )}
      >
        <span
          className="truncate font-mono text-small select-all selection:bg-sakura-foreground selection:text-sakura"
          data-part="email"
        >
          {EMAIL}
        </span>
        <span>{copied ? m.contact_copied() : null}</span>
      </span>
    </span>
  )
}

export function SlideToCopy() {
  const {
    copied,
    handleKeyDown,
    handlePointerDown,
    handlePointerMove,
    handleRelease,
    handleValueChange,
    phase,
    root,
    touched,
    value,
  } = useSlide()

  const gooId = useId()
  const busy = phase !== "idle"

  const goo: CSSProperties & Record<"--slide-goo", string> = {
    "--slide-goo": `url("#${gooId}")`,
  }

  const copiedStatus = copied
    ? m.contact_copied_status({ email: EMAIL })
    : EMAIL

  return (
    <div className="w-full max-w-108">
      <Slider<number>
        aria-disabled={busy ? true : undefined}
        className="relative h-16 cursor-grab touch-pan-y rounded-full select-none active:cursor-grabbing has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-brand"
        data-state={phase}
        onKeyDown={handleKeyDown}
        onPointerCancel={handleRelease}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handleRelease}
        onValueChange={handleValueChange}
        readOnly={busy}
        ref={root}
        step={STEP}
        thumbAlignment="edge"
        value={value}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 slide-track overflow-hidden rounded-full border border-border bg-card"
          data-ring={phase === "ring" ? "" : undefined}
        >
          <span
            className="absolute inset-0 grid place-items-center pr-4 pl-16 font-medium whitespace-nowrap"
            data-part="label"
          >
            <span className="slide-shimmer">{m.contact_slide_label()}</span>
          </span>
          <span className="absolute -inset-px filter-(--slide-goo)" style={goo}>
            <i
              className="absolute inset-1.5 rounded-full bg-sakura opacity-0"
              data-part="fill"
            />
            <i
              className={cn(
                "absolute top-1.5 left-1.5 size-13 rounded-full bg-primary",
                { "slide-swell": phase === "done" }
              )}
              data-part="thumb"
            />
          </span>
          <Address copied={copied} shown={phase === "done"} />
          <Icons nudging={!touched} phase={phase} />
        </div>
        <div className="pointer-events-none absolute inset-1.5">
          <SliderThumb
            aria-label={m.contact_slide_label()}
            className="size-13"
          />
        </div>
      </Slider>
      <output className="sr-only">
        {phase === "done" ? copiedStatus : ""}
      </output>
      <GooFilter id={gooId} />
    </div>
  )
}
