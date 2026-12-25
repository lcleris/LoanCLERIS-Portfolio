import { m } from "@/paraglide/messages.js"

const CARS = [
  { file: "2021-1-series", name: () => m.intro_series_1(), year: "2021" },
  { file: "2024-4-series", name: () => m.intro_series_4(), year: "2024" },
  { file: "2025-1-series", name: () => m.intro_series_1(), year: "2025" },
  { file: "2024-ix1", name: () => "BMW iX1", year: "2024" },
  { file: "2025-i4", name: () => "BMW i4", year: "2025" },
] as const

// The order of this list is the combination that lights the wall (src/rooms/combination.ts).
export function Posters() {
  return (
    <fieldset aria-label={m.intro_wall()} className="scene-layer" data-posters>
      {CARS.map(({ file, name, year }, i) => (
        <button
          aria-label={m.intro_poster({ name: name(), year })}
          aria-pressed="false"
          className="scene-button poster"
          data-name={name()}
          data-place={i}
          data-poster={file}
          data-year={year}
          key={file}
          type="button"
        />
      ))}
    </fieldset>
  )
}
