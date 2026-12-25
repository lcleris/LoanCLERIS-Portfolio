import { CutScenes } from "@/frame/cut-scenes"
import { Stop } from "@/frame/stop"
import { m } from "@/paraglide/messages.js"

const SCENES = [{ name: () => m.stack_ship(), stop: "stack" }] as const

const LISTS = [
  {
    label: m.stack_also_label,
    names:
      "Hono · oRPC · NestJS · PostgreSQL · Next.js · Expo · XState · Docker · Playwright",
  },
  { label: m.stack_learning_label, names: "Go · Rust · Kubernetes" },
] as const

export function StackPanel() {
  return (
    <>
      <Stop sign={m.stack_title()} stop="stack" title={m.stack_title()}>
        <h2 className="text-small text-muted-foreground">{m.stack_title()}</h2>
        <p className="text-title text-balance">
          {m.stack_words_before()}
          <span className="text-brand">{m.stack_words_mark()}</span>
          {m.stack_words_after()}
        </p>
        {LISTS.map(({ label, names }) => (
          <div className="grid gap-1" key={names}>
            <p className="text-small text-muted-foreground">{label()}</p>
            <p className="text-lead font-medium">{names}</p>
          </div>
        ))}
      </Stop>
      <CutScenes scenes={SCENES} />
    </>
  )
}
