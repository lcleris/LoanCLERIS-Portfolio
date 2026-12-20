import { Panel } from "../../frame/panel"
import { m } from "../../paraglide/messages.js"
import { SlideToCopy } from "./slide-to-copy"

const LINKS = [
  { href: "https://www.linkedin.com/in/loan-cleris/", name: "LinkedIn" },
  { href: "https://github.com/TheHikuro", name: "GitHub" },
  { href: "https://www.instagram.com/loan_cleris/", name: "Instagram" },
] as const

export const ContactPanel = () => (
  <Panel id="contact" title={m.contact_title()}>
    <div className="grid justify-items-start gap-6">
      <h3 className="enter text-headline text-balance">
        {m.contact_headline()}
      </h3>
      <p className="max-w-136 enter text-lead text-pretty text-muted-foreground delay-100">
        {m.contact_lede()}
      </p>
      <div className="enter w-full delay-100">
        <SlideToCopy />
      </div>
      <nav
        aria-label={m.contact_social_label()}
        className="flex enter flex-wrap gap-x-6 gap-y-2 delay-200"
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
    </div>
    {/* The panel's section is the positioned ancestor: from `wide` the footer sits at its bottom. */}
    <footer className="max-wide:mt-12 wide:absolute wide:inset-x-0 wide:bottom-6">
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 font-mono text-label text-muted-foreground wide:wrap">
        <span>© 2026 Loan Cleris</span>
        <span>{m.contact_colophon()}</span>
      </div>
    </footer>
  </Panel>
)
