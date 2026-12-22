import tf1 from "../../../assets/images/entreprises/tf1_banner.jpg"
import portrait from "../../../assets/images/loan_portrait.jpg"
import { Panel } from "../../frame/panel"
import { Hanko } from "../../hanko/hanko"
import { m } from "../../paraglide/messages.js"
import { PhotoBackdrop } from "../../photo-backdrop/photo-backdrop"

// Years and school names are the same in both languages. The diploma is a message, called at render.
const SCHOOLS = [
  { diploma: m.background_esgi, school: "ESGI", years: "2021 – 2023" },
  { diploma: m.background_efficom, school: "EFFICOM", years: "2019 – 2021" },
  { diploma: m.background_aforp, school: "AFORP", years: "2017 – 2019" },
  {
    diploma: m.background_ferrandi,
    school: "FERRANDI Paris",
    years: "2014 – 2017",
  },
] as const

export const BackgroundPanel = () => (
  <Panel
    backdrop={
      <PhotoBackdrop photos={[{ id: "tf1", src: tf1 }]} selected="tf1" />
    }
    id="background"
    title={m.background_title()}
  >
    <div className="flex flex-col gap-6 max-wide:pb-30 wide:flex-row wide:items-center wide:gap-16">
      <div className="grid min-w-0 enter items-start justify-items-start gap-4 delay-100 wide:flex-11">
        <figure className="relative mb-2 w-26">
          <img
            alt={m.background_portrait_alt()}
            className="aspect-square w-full rounded-full border border-border object-cover"
            decoding="async"
            height={416}
            loading="lazy"
            src={portrait}
            width={416}
          />
          <Hanko
            className="absolute -right-4.5 -bottom-2 size-11 -rotate-8 rounded-sm bg-background p-1"
            label={m.background_seal_label()}
          />
        </figure>
        <h3 className="text-headline text-balance">
          {m.background_headline()}
        </h3>
        <p className="max-w-136 text-muted-foreground">
          {m.background_story_1()}
        </p>
        <p className="max-w-136 text-muted-foreground">
          {m.background_story_2()}
        </p>
        <a
          className="inline-flex min-h-11 items-center font-medium text-foreground underline decoration-faint underline-offset-4 transition-colors pointer-fine:hover:decoration-brand"
          href="https://loan-cleris.com/ferrandi"
          rel="noopener noreferrer"
          target="_blank"
        >
          {m.background_link()}
        </a>
      </div>
      <i aria-hidden="true" className="block hatch wide:hidden" />
      <ul className="min-w-0 enter rounded-sm border border-border bg-card px-4 delay-200 wide:flex-9 wide:px-6">
        {SCHOOLS.map(({ diploma, school, years }) => (
          <li
            className="flex items-baseline gap-4 border-border py-4 not-first:border-t"
            key={school}
          >
            <span className="w-26 shrink-0 font-mono text-label text-muted-foreground tabular-nums">
              {years}
            </span>
            <div className="min-w-0">
              <strong className="block text-lead font-medium">{school}</strong>
              <span className="text-small text-muted-foreground">
                {diploma()}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </Panel>
)
