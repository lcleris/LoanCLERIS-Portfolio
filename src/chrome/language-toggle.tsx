import { cn } from "@/cn/cn"
import { m } from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

const SEGMENTS = [
  { home: "/", locale: "en", text: "EN", transitionClass: "lang-en" },
  { home: "/fr", locale: "fr", text: "FR", transitionClass: "lang-fr" },
] as const

export function LanguageToggle({ hash }: { hash: string }) {
  const current = getLocale()

  return (
    <nav
      aria-label={m.chrome_language()}
      className="relative flex h-9 rounded-full border border-border bg-card p-0.75"
    >
      <i
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0.75 left-0.75 w-10 rounded-full bg-primary lang-lens",
          { "translate-x-full": current === "fr" }
        )}
      />
      {SEGMENTS.map((segment) => (
        <a
          aria-current={segment.locale === current ? "page" : undefined}
          className={cn(
            "relative grid w-10 place-items-center rounded-full font-mono text-label leading-none text-muted-foreground transition-transform duration-(--duration-press) ease-out-quad before:absolute before:-inset-x-0.5 before:-inset-y-2 active:scale-97 aria-[current=page]:text-primary-foreground motion-reduce:transition-none",
            segment.transitionClass
          )}
          href={`${segment.home}${hash}`}
          hrefLang={segment.locale}
          key={segment.locale}
          lang={segment.locale}
        >
          {segment.text}
        </a>
      ))}
    </nav>
  )
}
