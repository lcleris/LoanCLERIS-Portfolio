import portrait from "../../../assets/images/loan_portrait.jpg"
import { Stop } from "../../frame/stop"
import { Hanko } from "../../hanko/hanko"
import { m } from "../../paraglide/messages.js"
import { SlideToCopy } from "./slide-to-copy"

const LINKS = [
  { href: "https://www.linkedin.com/in/loan-cleris/", name: "LinkedIn" },
  { href: "https://github.com/TheHikuro", name: "GitHub" },
  { href: "https://www.instagram.com/loan_cleris/", name: "Instagram" },
] as const

export const ContactPanel = () => (
  <Stop
    run="none"
    sign={m.contact_title()}
    stop="contact"
    title={m.contact_title()}
  >
    <figure className="relative w-20 max-wide:hidden wide:w-26">
      <img
        alt={m.contact_portrait_alt()}
        className="aspect-square w-full rounded-full border border-border object-cover"
        decoding="async"
        height={416}
        loading="lazy"
        src={portrait}
        width={416}
      />
      <Hanko
        className="absolute -right-4.5 -bottom-2 size-11 -rotate-8 rounded-sm bg-background p-1"
        label={m.contact_seal_label()}
      />
    </figure>
    <h2 className="text-headline text-balance">{m.contact_headline()}</h2>
    <p className="max-w-112 text-lead text-pretty">{m.contact_lede()}</p>
    <SlideToCopy />
    <nav
      aria-label={m.contact_social_label()}
      className="flex flex-wrap gap-x-6 gap-y-2"
    >
      {LINKS.map(({ href, name }) => (
        <a
          className="inline-flex min-h-11 items-center font-medium text-foreground underline decoration-faint underline-offset-4 transition-colors pointer-fine:hover:decoration-brand"
          href={href}
          key={name}
          rel="noopener noreferrer"
          target="_blank"
        >
          {name} ↗
        </a>
      ))}
    </nav>
    <footer className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-label text-muted-foreground">
      <span>© 2026 Loan Cleris</span>
      <span>{m.contact_colophon()}</span>
    </footer>
  </Stop>
)
