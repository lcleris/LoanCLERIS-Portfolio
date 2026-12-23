import { isKeyboardClick } from "../keyboard-click/keyboard-click"

const HOLD_MS = 400
const HOLD_SLACK_PX = 10

interface Answers<Item> {
  find: (target: EventTarget | null) => Item | undefined
  hold: (item: Item, byKeyboard: boolean) => void
  press: (item: Item | undefined, byKeyboard: boolean) => void
}

const isPressKey = ({ key }: KeyboardEvent) => key === "Enter" || key === " "

export const listenToHolds = <Item extends object>(
  { find, hold, press }: Answers<Item>,
  signal: AbortSignal
) => {
  let timer = 0
  let held = false
  let from: { x: number; y: number } | undefined

  const letGo = () => {
    clearTimeout(timer)
    timer = 0
  }

  const start = (item: Item, byKeyboard: boolean) => {
    letGo()
    timer = window.setTimeout(() => {
      timer = 0
      held = true
      hold(item, byKeyboard)
    }, HOLD_MS)
  }

  addEventListener(
    "pointerdown",
    ({ button, clientX, clientY, isPrimary, target }: PointerEvent) => {
      const item = find(target)

      held = false

      if (item && isPrimary && button === 0) {
        from = { x: clientX, y: clientY }
        start(item, false)
      }
    },
    { signal }
  )
  // The item sways under a pointer that stays still, so what counts is how far the pointer went.
  addEventListener(
    "pointermove",
    ({ clientX, clientY }: PointerEvent) => {
      if (
        from &&
        Math.hypot(clientX - from.x, clientY - from.y) > HOLD_SLACK_PX
      ) {
        letGo()
      }
    },
    { passive: true, signal }
  )
  // A press takes the focus from the item pressed before it: only a held key ends with the focus.
  addEventListener(
    "focusout",
    () => {
      if (!from) {
        letGo()
      }
    },
    { signal }
  )
  addEventListener("pointerup", letGo, { signal })
  addEventListener("pointercancel", letGo, { signal })
  addEventListener(
    "click",
    (event: MouseEvent) => {
      // The click that ends a hold. It can land beside the item, which has moved since.
      if (held) {
        held = false

        return
      }

      press(find(event.target), isKeyboardClick(event))
    },
    { signal }
  )
  // A finger held on Android opens the menu of the browser, which cancels the press.
  addEventListener(
    "contextmenu",
    (event) => {
      if (find(event.target)) {
        event.preventDefault()
      }
    },
    { signal }
  )
  // Enter clicks on its way down and repeats, so a click waits for the key to come up.
  addEventListener(
    "keydown",
    (event: KeyboardEvent) => {
      const item = find(event.target)

      if (!(item && isPressKey(event))) {
        return
      }

      event.preventDefault()

      if (!event.repeat) {
        held = false
        from = undefined
        start(item, true)
      }
    },
    { signal }
  )
  addEventListener(
    "keyup",
    (event: KeyboardEvent) => {
      const { target } = event

      if (!(find(target) && isPressKey(event))) {
        return
      }

      event.preventDefault()

      if (timer && target instanceof HTMLElement) {
        letGo()
        target.click()
      }

      held = false
    },
    { signal }
  )
  signal.addEventListener("abort", letGo)
}
