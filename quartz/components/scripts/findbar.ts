// Small pieces shared by the pages with a search bar: Stories, Top rated and the big connection map.

// Previous, 1 … 4 5 6 … 12, Next.
export function drawPages(nav: HTMLElement, page: number, pages: number, go: (page: number) => void) {
  nav.replaceChildren()
  nav.hidden = pages < 2
  if (pages < 2) return
  const button = (text: string, to: number, off = false) => {
    const b = document.createElement("button")
    b.type = "button"
    b.textContent = text
    b.disabled = off
    b.onclick = () => go(to)
    nav.append(b)
    return b
  }
  button("Previous", page - 1, page < 2)
  let was = 0
  for (const n of [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n > 0 && n <= pages)) {
    if (n - was > 1) nav.append(Object.assign(document.createElement("span"), { textContent: "…" }))
    const b = button(String(n), n)
    b.setAttribute("aria-label", `Page ${n}`)
    if (n === page) {
      b.className = "on"
      b.setAttribute("aria-current", "page")
    }
    was = n
  }
  button("Next", page + 1, page >= pages)
}

// A row of choices where one is on. Returns a function that sets it.
export function choices(el: Element | null, changed: (value: string) => void) {
  const all = [...(el?.querySelectorAll<HTMLButtonElement>("button") ?? [])]
  const set = (b: HTMLButtonElement) =>
    all.forEach((x) => {
      x.classList.toggle("on", x === b)
      x.setAttribute("aria-pressed", String(x === b))
    })
  const valueOf = (b: HTMLButtonElement) => b.dataset.v ?? b.dataset.kind ?? ""
  all.forEach((b) => (b.onclick = () => (set(b), changed(valueOf(b)))))
  return (value: string) => all.filter((b) => valueOf(b) === value).forEach(set)
}

// After changing page, back up to the top of the list, below the site's own bar.
export const toTop = (el: Element) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84, behavior: "instant" })

export function make<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text) e.textContent = text
  return e
}
