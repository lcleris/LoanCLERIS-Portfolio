import { CutScenes } from "@/frame/cut-scenes"
import { useInView } from "@/frame/in-view"
import { Stop } from "@/frame/stop"
import { m } from "@/paraglide/messages.js"

const SCENES = [
  { name: () => m.experience_crane(), stop: "vertuoza" },
  { name: () => m.experience_heart(), stop: "masana" },
  { name: () => m.experience_reactor(), stop: "orano" },
  { name: () => m.experience_screens(), stop: "candriam" },
  { name: () => m.experience_computer(), stop: "cognacq-jay" },
  { name: () => m.experience_rush_bell(), stop: "tf1" },
] as const

const JOBS = [
  {
    city: "Nivelles, BE",
    company: "Vertuoza",
    id: "vertuoza",
    sector: () => m.experience_vertuoza_sector(),
    startYear: () => "2026",
    text: () => m.experience_vertuoza_text(),
    when: () => "2026 →",
  },
  {
    city: "Tournai, BE",
    company: "masana care",
    id: "masana",
    sector: () => m.experience_masana_sector(),
    startYear: () => "2023",
    text: () => m.experience_masana_text(),
    when: () => "2023 – 26",
  },
  {
    city: "Paris",
    company: "Orano",
    id: "orano",
    sector: () => m.experience_orano_sector(),
    startYear: () => "2020",
    text: () => m.experience_orano_text(),
    when: () => "2020 – 23",
  },
  {
    city: "Paris",
    company: "Candriam",
    id: "candriam",
    sector: () => m.experience_candriam_sector(),
    startYear: () => "2020",
    text: () => m.experience_candriam_text(),
    when: () => "2020",
  },
  {
    city: "Paris",
    company: "Cognacq-Jay",
    id: "cognacq-jay",
    sector: () => m.experience_cognacq_jay_sector(),
    startYear: () => "2018",
    text: () => m.experience_cognacq_jay_text(),
    when: () => "2018 – 19",
  },
  {
    city: "Boulogne-Billancourt",
    company: "TF1 Group",
    id: "tf1",
    sector: () => m.experience_tf1_sector(),
    startYear: () => "2014",
    text: () => m.experience_tf1_text(),
    when: () => "2014 – 17",
  },
] as const

const IDS = JOBS.map(({ id }) => id)

function Timeline() {
  const inView = useInView(IDS, "vertuoza")

  return (
    <nav aria-label={m.experience_title()} className="timeline bleed">
      <ol className="flex w-full wide:w-fit">
        {JOBS.map(({ company, id, startYear, when }) => (
          <li className="min-w-0 flex-1 wide:flex-none" key={id}>
            <a
              aria-current={id === inView ? "true" : undefined}
              aria-label={`${company}, ${when()}`}
              className="grid min-h-11 content-start gap-1 border-t border-border pt-2 text-muted-foreground transition-colors aria-[current=true]:border-brand aria-[current=true]:text-foreground wide:pr-6 pointer-fine:hover:text-foreground"
              href={`#${id}`}
            >
              <span className="font-mono text-label tabular-nums wide:hidden">
                {startYear()}
              </span>
              <span className="font-mono text-label tabular-nums max-wide:hidden">
                {when()}
              </span>
              <span className="truncate text-small font-medium max-wide:hidden">
                {company}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function ExperiencePanel() {
  return (
    <section
      aria-label={m.experience_title()}
      className="relative"
      id="experience"
    >
      <h2 className="sr-only">{m.experience_title()}</h2>
      {JOBS.map(({ city, company, id, sector, text, when }) => (
        <Stop as="article" key={id} sign={company} stop={id}>
          <p className="text-small text-muted-foreground">
            {[when(), sector(), city].join(" · ")}
          </p>
          <h3 className="text-headline">{company}</h3>
          <p className="max-w-112 text-lead text-pretty">{text()}</p>
        </Stop>
      ))}
      <Timeline />
      <CutScenes scenes={SCENES} />
    </section>
  )
}
