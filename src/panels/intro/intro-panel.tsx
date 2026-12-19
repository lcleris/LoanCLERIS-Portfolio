import { m } from "../../paraglide/messages.js"

export const IntroPanel = () => (
  <section
    className="relative grid min-h-(--panel-h) content-center pt-22 pb-14"
    id="intro"
  >
    <div className="wrap">
      <div className="grid gap-6">
        <h1 className="text-display">
          Loan
          <br />
          Cleris
        </h1>
        <p className="max-w-136 text-lead text-muted-foreground">
          {m.intro_lede()}
        </p>
      </div>
    </div>
  </section>
)
