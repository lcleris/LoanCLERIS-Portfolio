import type { SliderValueChangeDetails } from "@ui-sdk/react/slider"
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react"

import { useEffect, useId, useRef, useState } from "react"

import { createVelocityTracker, solveSpring } from "@ui-sdk/react/gesture"
import { Slider, SliderThumb } from "@ui-sdk/react/slider"

import { m } from "../../paraglide/messages.js"
import { confirmsOnRelease, resist } from "./slide"

const EMAIL = "contact@loan-cleris.com"

// The control is in exactly one of these. Where the thumb is and whether a finger holds it is
// frame data of SlideMotion, never part of this.
type Phase =
  | { name: "idle" }
  // `landed`: the thumb has reached the end, so the track may close into a ring around it.
  | { landed: boolean; name: "copying" }
  | { name: "done" }

const IDLE: Phase = { name: "idle" }

// The slider's value, for the keyboard and for assistive technology: the thumb's place in
// tenths of the track. DESIGN.md, "Components": an arrow key moves a tenth.
const END = 100
const STEP = 10

// The values below come from the prototype and have no token (GAPS.md).
const RING_FOR = 480
const RESET_AFTER = 6500

// A pointer that rested this long before letting go was not flicked.
const STALE_AFTER = 80

// For a mass of 1. Back to the start is the stiffer one: a refused release returns fast.
const SPRINGS = {
  end: { damping: 26, stiffness: 300 },
  start: { damping: 42, stiffness: 520 },
} as const

const REST_DISTANCE = 0.4
const REST_SPEED = 0.006

// The fill and the stretch ease by a share of the gap for each 60Hz frame.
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

// The thumb's position and everything painted from it, written straight to the DOM: a drag or a
// spring never renders the component on a frame.
class SlideMotion {
  readonly root: HTMLElement
  readonly #thumb: HTMLElement
  readonly #icon: HTMLElement
  readonly #fill: HTMLElement
  readonly #label: HTMLElement
  readonly #report: (value: number) => void
  readonly #reduced = matchMedia("(prefers-reduced-motion: reduce)")
  readonly #tracker = createVelocityTracker({ staleAfter: STALE_AFTER })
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

  /** `report` hears the slider's value each time the thumb crosses into another tenth. */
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

  // Also catches the thumb mid-flight: the spring stops and the drag starts where the thumb is.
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
    // The thumb moves in the event, not a frame later.
    this.#place()
  }

  /** The velocity the thumb is let go with, or `null` when `pointer` does not hold it. */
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

  /** Puts the thumb at a share of the track, from 0 to 1, with no motion. */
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

    // A thumb at the end stays at the end.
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

  /** Moves the thumb along its spring and returns its speed in px/ms. */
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
    // The fill is as long as the track: it slides in from the left, its end under the thumb.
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

// The address reaches the clipboard or it does not: a browser with no clipboard, or one that
// refuses, is an answer the control shows, never an error.
const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)

    return true
  } catch {
    return false
  }
}

const useSlide = () => {
  const root = useRef<HTMLDivElement>(null)
  const motion = useRef<SlideMotion>(null)
  const [phase, setPhase] = useState<Phase>(IDLE)
  const [value, setValue] = useState(0)
  // The answer of the last clipboard write. It outlives `done`, so the word fades out with it.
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

  // A done control resets RESET_AFTER later. The timer is armed on every phase so that its
  // cleanup is unconditional; on any other phase it does nothing.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (phase.name === "done") {
        setPhase(IDLE)
        motion.current?.settle("start", 0)
      }
    }, RESET_AFTER)

    return () => {
      clearTimeout(timer)
    }
  }, [phase.name])

  const confirm = (slide: SlideMotion, velocity: number, byKey: boolean) => {
    setPhase({ landed: false, name: "copying" })

    // Started inside the pointer or key event: a browser refuses a clipboard write that no
    // gesture asked for.
    const writing = copyText(EMAIL)

    const land = async () => {
      const landedAt = performance.now()

      setPhase({ landed: true, name: "copying" })

      const ok = await writing

      // The ring stays long enough to be seen, however fast the clipboard answers.
      const ringLeft = slide.reduced
        ? 0
        : RING_FOR - (performance.now() - landedAt)

      setTimeout(
        () => {
          setCopied(ok)
          setPhase({ name: "done" })

          if (!ok) {
            // The visitor copies it by hand.
            getSelection()?.selectAllChildren(part(slide.root, "email"))
          }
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
    if (phase.name !== "idle" || event.button > 0) {
      return
    }

    setTouched(true)
    motion.current?.grab(event.pointerId, event.clientX, event.timeStamp)
  }

  const handlePointerMove = (event: PointerEvent) => {
    motion.current?.drag(event.pointerId, event.clientX, event.timeStamp)
  }

  // A cancelled pointer (the browser took it to scroll the page) never copies.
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

  // Only a key or a screen reader's own gesture asks for a value. A pointer moves the thumb,
  // and the thumb reports the value.
  const handleValueChange = (
    next: number,
    { reason }: SliderValueChangeDetails
  ) => {
    const slide = motion.current

    if (
      !slide ||
      (reason !== "step-key" && reason !== "accessibility-adjust")
    ) {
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

  // The slider's own keys stop at the arrows, Home and End.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return
    }

    event.preventDefault()

    if (motion.current && phase.name === "idle") {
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

const viewOf = (phase: Phase) => {
  if (phase.name === "copying") {
    return phase.landed ? "ring" : "slide"
  }

  return phase.name === "done" ? "done" : "slide"
}

type View = ReturnType<typeof viewOf>

const ICON = "col-start-1 row-start-1 size-5 transition"

const iconClass = (shown: boolean) =>
  shown ? ICON : `${ICON} opacity-0 blur-xs`

const Glyph = ({ className, d }: { className: string; d: string }) => (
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

const Icons = ({ nudging, view }: { nudging: boolean; view: View }) => (
  <span
    className="pointer-events-none absolute top-1.5 left-1.5 grid size-13 place-items-center text-primary-foreground"
    data-part="icon"
  >
    <Glyph
      className={`${iconClass(view === "slide")} ${nudging ? "slide-nudge" : ""}`}
      d="M9 5l7 7-7 7"
    />
    <span
      className={`${iconClass(view === "ring")} rounded-full border-2 border-primary-foreground/20 border-t-primary-foreground ${view === "ring" ? "slide-spin" : ""}`}
    />
    <Glyph className={iconClass(view === "done")} d="M5 12.5l4.5 4.5L19 7.5" />
  </span>
)

// Always in the HTML, so the address is on the page before any script runs.
const Address = ({ copied, shown }: { copied: boolean; shown: boolean }) => (
  <span
    className={`absolute inset-0 flex items-center pr-16 pl-6 font-medium whitespace-nowrap text-sakura-foreground transition-opacity motion-reduce:transition-none ${shown ? "delay-(--duration-fast) duration-(--duration-move)" : "pointer-events-none opacity-0"}`}
  >
    <span
      className={`flex min-w-0 items-center gap-2 transition-transform motion-reduce:transition-none ${shown ? "delay-(--duration-fast) duration-(--duration-enter) ease-out" : "translate-x-2.5"}`}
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

// Joins the fill and the thumb into one liquid shape.
const Goo = ({ id }: { id: string }) => (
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

export const SlideToCopy = () => {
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
  const view = viewOf(phase)
  const busy = phase.name !== "idle"

  // Set on the element: a `url(#id)` written in a stylesheet may resolve against the stylesheet.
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
        data-state={phase.name}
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
        {/* Hidden from assistive technology: it hears the range input and the status below. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 slide-track overflow-hidden rounded-full border border-border bg-card"
          data-ring={view === "ring" ? "" : undefined}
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
              className={`absolute top-1.5 left-1.5 size-13 rounded-full bg-primary ${view === "done" ? "slide-swell" : ""}`}
              data-part="thumb"
            />
          </span>
          <Address copied={copied} shown={view === "done"} />
          <Icons nudging={!touched} view={view} />
        </div>
        {/* The slider itself, for the keyboard and for assistive technology: a native range
            input, kept over the thumb. */}
        <div className="pointer-events-none absolute inset-1.5">
          <SliderThumb
            aria-label={m.contact_slide_label()}
            className="size-13"
          />
        </div>
      </Slider>
      <output className="sr-only">{view === "done" ? copiedStatus : ""}</output>
      <Goo id={gooId} />
    </div>
  )
}
