import { Panel } from "../../frame/panel"
import { m } from "../../paraglide/messages.js"

export const StackPanel = () => (
  <Panel id="stack" title={m.stack_title()}>
    <p className="max-w-272 enter text-headline text-balance delay-100">
      {m.stack_words_before()}
      <span className="text-brand">{m.stack_words_mark()}</span>
      {m.stack_words_after()}
    </p>
    <div className="mt-8 enter delay-200">
      <i aria-hidden="true" className="mb-6 block hatch" />
      <div className="grid max-w-176 gap-2">
        <p className="font-mono text-label text-muted-foreground">
          {m.stack_also_label()}
        </p>
        <p className="text-lead font-medium">
          Docker · GitHub · CircleCI · Python · Symfony · Vue.js
        </p>
      </div>
    </div>
  </Panel>
)
