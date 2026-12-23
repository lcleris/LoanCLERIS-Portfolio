import { m } from "../../paraglide/messages.js"

// `file` names the picture in assets/posters/ and its small copy in assets/posters/wall/.
const CARS = [
  { file: "2021-1-series", name: () => m.intro_series_1(), year: "2021" },
  { file: "2024-4-series", name: () => m.intro_series_4(), year: "2024" },
  { file: "2025-1-series", name: () => m.intro_series_1(), year: "2025" },
  { file: "2024-ix1", name: () => "BMW iX1", year: "2024" },
  { file: "2025-i4", name: () => "BMW i4", year: "2025" },
] as const

export const Posters = () => (
  <fieldset aria-label={m.intro_wall()} className="poster-wall" data-posters>
    {CARS.map(({ file, name, year }) => (
      <button
        aria-label={m.intro_poster({ name: name(), year })}
        aria-pressed="false"
        className="poster"
        data-name={name()}
        data-poster={file}
        data-year={year}
        key={file}
        type="button"
      />
    ))}
  </fieldset>
)
