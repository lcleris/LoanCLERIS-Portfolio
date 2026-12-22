import { m } from "../paraglide/messages.js"
import { getLocale } from "../paraglide/runtime.js"

// The site is one route, so each language has one address. With a second route these become
// `localizeHref` of the current path. `layer` names the segment for the view transition between
// the two pages (styles/app.css).
const SEGMENTS = [
  { home: "/", layer: "lang-en", locale: "en", text: "EN" },
  { home: "/fr", layer: "lang-fr", locale: "fr", text: "FR" },
] as const

// Each language is its own prerendered page, so a segment is a plain link and the change is a
// page load: `<Link>` would let the router rewrite `/fr` away and keep the compiled messages of
// the page it came from. `hash` keeps the visitor on the panel being read.
export const LanguageToggle = ({ hash }: { hash: string }) => {
  const current = getLocale()

  return (
    <nav
      aria-label={m.chrome_language()}
      className="relative flex h-9 rounded-full border border-border bg-card p-0.75"
    >
      <i
        aria-hidden="true"
        className={`absolute inset-y-0.75 left-0.75 w-10 rounded-full bg-primary lang-lens ${current === "fr" ? "translate-x-full" : ""}`}
      />
      {SEGMENTS.map((segment) => (
        <a
          aria-current={segment.locale === current ? "page" : undefined}
          className={`relative grid w-10 place-items-center rounded-full font-mono text-label leading-none text-muted-foreground transition-transform duration-(--duration-press) ease-out-quad before:absolute before:-inset-x-0.5 before:-inset-y-2 active:scale-97 aria-[current=page]:text-primary-foreground motion-reduce:transition-none ${segment.layer}`}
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
