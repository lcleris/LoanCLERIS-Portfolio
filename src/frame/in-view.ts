import { useEffect, useState } from "react"

export const useInView = <Id extends string>(ids: readonly Id[], first: Id) => {
  const [inView, setInView] = useState<Id>(first)

  useEffect(() => {
    const known = new Map<string, Id>(ids.map((id) => [id, id]))

    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = known.get(entry.target.id)

          if (entry.isIntersecting && id !== undefined) {
            setInView(id)
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    )

    for (const id of ids) {
      const element = document.querySelector(`#${id}`)

      if (element) {
        spy.observe(element)
      }
    }

    return () => {
      spy.disconnect()
    }
  }, [ids])

  return inView
}
