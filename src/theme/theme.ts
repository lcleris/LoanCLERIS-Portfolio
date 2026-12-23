export type Theme = "dark" | "light"

const STORAGE_KEY = "theme"

export const RESTORE_THEME = `try{var t=localStorage.getItem('${STORAGE_KEY}');if(t)document.documentElement.dataset.theme=t}catch(e){}`

export const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme

  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Storage is blocked: the choice holds for this page only.
  }
}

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
