import { useState } from "react"

import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/react/tabs"

import candriam from "../../../assets/images/entreprises/candraim_banner.jpg"
import cognacqJay from "../../../assets/images/entreprises/cognacqJay_banner.jpg"
import orano from "../../../assets/images/entreprises/orano.jpeg"
import tf1 from "../../../assets/images/entreprises/tf1_banner.jpg"
import { Panel } from "../../frame/panel"
import { m } from "../../paraglide/messages.js"
import { PhotoBackdrop } from "../../photo-backdrop/photo-backdrop"

interface Entry {
  city: string
  company: string
  id: string
  photo?: string
  sector: () => string
  text: () => string
  when: () => string
}

// Messages are read through thunks: the page is prerendered once for each locale.
const ENTRIES: readonly Entry[] = [
  {
    city: "Nivelles, BE",
    company: "Vertuoza",
    id: "vertuoza",
    sector: () => m.experience_vertuoza_sector(),
    text: () => m.experience_vertuoza_text(),
    when: () => m.experience_now(),
  },
  {
    city: "Tournai, BE",
    company: "masana care",
    id: "masana",
    sector: () => m.experience_masana_sector(),
    text: () => m.experience_masana_text(),
    when: () => "2023 →",
  },
  {
    city: "Paris",
    company: "Orano",
    id: "orano",
    photo: orano,
    sector: () => m.experience_orano_sector(),
    text: () => m.experience_orano_text(),
    when: () => "2020 – 23",
  },
  {
    city: "Paris",
    company: "Candriam",
    id: "candriam",
    photo: candriam,
    sector: () => m.experience_candriam_sector(),
    text: () => m.experience_candriam_text(),
    when: () => "2019 – 20",
  },
  {
    city: "Paris",
    company: "Cognacq-Jay",
    id: "cognacq-jay",
    photo: cognacqJay,
    sector: () => m.experience_cognacq_jay_sector(),
    text: () => m.experience_cognacq_jay_text(),
    when: () => "2018 – 19",
  },
  {
    city: "Boulogne-Billancourt",
    company: "TF1 Group",
    id: "tf1",
    photo: tf1,
    sector: () => m.experience_tf1_sector(),
    text: () => m.experience_tf1_text(),
    when: () => "2014 – 17",
  },
]

// DESIGN.md, "Motion": a keyboard-triggered change is instant. The tabs report why the
// selection changed, so the last cause decides whether the marker and the card animate.
type Cause = "keyboard" | "pointer"

// Old content leaves in 110ms; the new content waits for it, then enters in 320ms. The panel
// that leaves and the panel that enters share one grid cell. "down" is a lower entry.
const PANEL_MOTION = [
  "col-start-1 row-start-1 transition duration-320 delay-110 ease-out",
  "data-starting-style:opacity-0 data-starting-style:blur-xs",
  "data-ending-style:opacity-0 data-ending-style:blur-xs data-ending-style:delay-0 data-ending-style:duration-110 data-ending-style:ease-in-out",
  "data-starting-style:data-[activation-direction=down]:translate-y-2",
  "data-starting-style:data-[activation-direction=up]:-translate-y-2",
  "data-ending-style:data-[activation-direction=down]:-translate-y-1.5",
  "data-ending-style:data-[activation-direction=up]:translate-y-1.5",
  "group-data-[cause=keyboard]/tabs:transition-none motion-reduce:transition-none",
].join(" ")

const PHOTOS = ENTRIES.flatMap(({ id, photo }) =>
  photo === undefined ? [] : [{ id, src: photo }]
)

export const ExperiencePanel = () => {
  const [cause, setCause] = useState<Cause>("pointer")
  const [selected, setSelected] = useState<string | null>("vertuoza")

  return (
    <Panel
      backdrop={
        <PhotoBackdrop
          instant={cause === "keyboard"}
          photos={PHOTOS}
          selected={selected}
        />
      }
      id="experience"
      title={m.experience_title()}
    >
      <Tabs
        className="group/tabs flex flex-col gap-6 max-wide:pb-30 wide:flex-row wide:items-center wide:gap-16"
        data-cause={cause}
        onValueChange={(value, details) => {
          setSelected(value)
          setCause(
            details.reason === "list-navigation" ? "keyboard" : "pointer"
          )
        }}
        value={selected}
        orientation="vertical"
      >
        <TabsList
          aria-label={m.experience_title()}
          className="relative grid min-w-0 enter flex-10 delay-100"
        >
          {ENTRIES.map((entry) => (
            <TabsTab
              className="group/tab min-h-11 w-full cursor-pointer py-1 pl-6 text-left text-muted-foreground transition-colors data-selected:text-foreground pointer-fine:hover:text-foreground"
              key={entry.id}
              value={entry.id}
            >
              <span className="flex origin-left items-baseline transition-transform duration-(--duration-press) ease-out-quad group-active/tab:scale-97 motion-reduce:transition-none">
                <span className="w-20 shrink-0 font-mono text-label whitespace-nowrap tabular-nums transition-colors group-data-selected/tab:text-brand wide:w-22">
                  {entry.when()}
                </span>
                <span className="text-title">{entry.company}</span>
              </span>
            </TabsTab>
          ))}
          <TabsIndicator className="absolute top-0 left-0 h-(--active-tab-height) w-0.75 origin-center translate-y-(--active-tab-top) scale-y-56 bg-brand transition-transform duration-(--duration-move) ease-in-out not-data-visible:hidden data-[activation-direction=none]:transition-none group-data-[cause=keyboard]/tabs:transition-none motion-reduce:transition-none" />
        </TabsList>
        <i aria-hidden="true" className="block hatch wide:hidden" />
        <div className="grid min-h-52 min-w-0 enter flex-9 delay-200 content-start rounded-sm border border-border bg-card p-6 wide:min-h-64 wide:p-8">
          {ENTRIES.map((entry) => (
            <TabsPanel
              className={`grid gap-4 ${PANEL_MOTION}`}
              key={entry.id}
              value={entry.id}
            >
              <ul className="flex flex-wrap gap-2">
                {[entry.when(), entry.sector(), entry.city].map((chip) => (
                  <li
                    className="rounded-sm bg-fill px-3 py-1 text-small font-medium first:bg-sakura first:text-sakura-foreground"
                    key={chip}
                  >
                    {chip}
                  </li>
                ))}
              </ul>
              <p className="max-w-136 text-lead text-muted-foreground">
                {entry.text()}
              </p>
            </TabsPanel>
          ))}
        </div>
      </Tabs>
    </Panel>
  )
}
