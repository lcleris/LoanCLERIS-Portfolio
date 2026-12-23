import { Stop } from "../../frame/stop"
import { m } from "../../paraglide/messages.js"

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
  <section aria-label={m.background_title()} id="background">
    <Stop as="article" run="short" sign={m.background_title()} stop="kitchen">
      <p className="text-small text-muted-foreground">{m.background_title()}</p>
      <h2 className="text-title text-balance">{m.background_headline()}</h2>
      <p className="max-w-112 text-pretty">{m.background_story_1()}</p>
      <p className="max-w-112 text-pretty">{m.background_story_2()}</p>
      <a
        className="inline-flex min-h-11 items-center justify-self-start font-medium text-foreground underline decoration-faint underline-offset-4 transition-colors pointer-fine:hover:decoration-brand"
        href="https://loan-cleris.com/ferrandi"
        rel="noopener noreferrer"
        target="_blank"
      >
        {m.background_link()}
      </a>
    </Stop>
    <Stop as="article" sign={m.background_title()} stop="schools">
      <h3 className="text-title">{m.background_schools()}</h3>
      <ul className="max-w-112 min-w-0">
        {SCHOOLS.map(({ diploma, school, years }) => (
          <li
            className="flex items-baseline gap-4 border-t border-border py-3 wide:py-4"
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
    </Stop>
  </section>
)
