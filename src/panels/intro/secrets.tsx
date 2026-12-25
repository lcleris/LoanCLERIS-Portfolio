import { m } from "@/paraglide/messages.js"

const SECRETS = [
  { name: () => m.intro_hello(), secret: "loan" },
  { name: () => m.intro_bowl(), secret: "bowl" },
  { name: () => m.intro_top(), secret: "drawer-1" },
  { name: () => m.intro_middle(), secret: "drawer-2" },
  { name: () => m.intro_bottom(), secret: "drawer-3" },
] as const

const HINTS = [() => m.intro_hint_look(), () => m.intro_hint_cats()] as const

export function Secrets() {
  return (
    <>
      <fieldset
        aria-label={m.intro_secrets()}
        className="scene-layer"
        data-secrets
      >
        {SECRETS.map(({ name, secret }) => (
          <button
            aria-label={name()}
            className="scene-button"
            data-recall={secret === "drawer-1" ? m.intro_recall() : undefined}
            data-secret={secret}
            key={secret}
            type="button"
          />
        ))}
      </fieldset>
      <output
        className="speech w-max max-w-60 rounded-sm border border-border bg-card px-4 py-3 text-small text-foreground"
        data-speech
      >
        {HINTS.map((hint) => (
          <span data-hint hidden key={hint()}>
            {hint()}
          </span>
        ))}
      </output>
    </>
  )
}
