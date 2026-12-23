import { Stop } from "../../frame/stop"
import { m } from "../../paraglide/messages.js"

export const StackPanel = () => (
  <Stop sign={m.stack_title()} stop="stack" title={m.stack_title()}>
    <h2 className="text-small text-muted-foreground">{m.stack_title()}</h2>
    <p className="text-title text-balance">
      {m.stack_words_before()}
      <span className="text-brand">{m.stack_words_mark()}</span>
      {m.stack_words_after()}
    </p>
    <div className="grid gap-1">
      <p className="text-small text-muted-foreground">{m.stack_also_label()}</p>
      <p className="text-lead font-medium">
        Docker · GitHub · CircleCI · Python · Symfony · Vue.js
      </p>
    </div>
  </Stop>
)
