import { useRef } from "react"

import { Panel } from "../../frame/panel"
import { m } from "../../paraglide/messages.js"
import { DropletButton } from "./droplet-button"
import { SakuraBranch } from "./sakura-branch"
import { Stage } from "./stage"

export const IntroPanel = () => {
  const stage = useRef<HTMLDivElement>(null)

  return (
    <Panel backdrop={<SakuraBranch clear={stage} />} id="intro">
      <div className="relative grid items-center gap-6 wide:grid-cols-2 wide:gap-10">
        <div className="grid min-w-0 gap-6">
          <div className="grid enter-load gap-4">
            <p
              aria-hidden="true"
              className="font-jp text-lead leading-none font-medium tracking-kana text-brand"
              lang="ja"
            >
              ロアン・クレリス
            </p>
            <h1 className="ml-(--display-offset) text-display">
              Loan
              <br />
              Cleris
            </h1>
          </div>
          <p className="max-w-136 enter-load text-lead text-muted-foreground delay-100">
            {m.intro_lede()}
          </p>
          <DropletButton />
        </div>
        <Stage ref={stage} />
      </div>
    </Panel>
  )
}
