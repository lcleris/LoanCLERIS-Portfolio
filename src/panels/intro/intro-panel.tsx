import { Stop } from "@/frame/stop"
import { m } from "@/paraglide/messages.js"
import { DropletButton } from "./droplet-button"
import { Posters } from "./posters"
import { Secrets } from "./secrets"

export function IntroPanel() {
  return (
    <>
      <Stop sign={m.chrome_intro()} stop="intro">
        <div className="grid enter-load gap-4">
          <p
            aria-hidden="true"
            className="font-jp text-lead leading-none font-medium tracking-kana text-brand"
            lang="ja"
          >
            ロアン・クレリス
          </p>
          <h1 className="ml-(--display-offset) text-display">Loan Cleris</h1>
        </div>
        <p className="max-w-112 enter-load text-lead delay-100">
          {m.intro_lede()}
        </p>
        <DropletButton />
      </Stop>
      <Posters />
      <Secrets />
    </>
  )
}
