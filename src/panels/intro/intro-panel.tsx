import { Panel } from "../../frame/panel"
import { m } from "../../paraglide/messages.js"

export const IntroPanel = () => (
  <Panel id="intro">
    <div className="grid gap-6">
      <div className="grid gap-4">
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
      <p className="max-w-136 text-lead text-muted-foreground">
        {m.intro_lede()}
      </p>
    </div>
  </Panel>
)
