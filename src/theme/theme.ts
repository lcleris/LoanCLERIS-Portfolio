export type Theme = "dark" | "light"

export const readTheme = () => {
  const theme: Theme =
    getComputedStyle(document.documentElement).colorScheme === "light"
      ? "light"
      : "dark"

  return theme
}

export const subscribeTheme = (onChange: () => void) => {
  const os = matchMedia("(prefers-color-scheme: light)")
  const attribute = new MutationObserver(onChange)

  attribute.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  })
  os.addEventListener("change", onChange)

  return () => {
    attribute.disconnect()
    os.removeEventListener("change", onChange)
  }
}
