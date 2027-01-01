// The Stories page once there are many (see ManyStories in ALRStories.tsx): search, filters, pages.
import { choices, drawPages, toTop } from "./findbar"

document.addEventListener("nav", () => {
  const root = document.getElementById("alr-many-stories")
  if (!root) return
  const per = Number(root.dataset.per)
  const list = root.querySelector<HTMLElement>(".alr-story-list")!
  const cards = [...list.querySelectorAll<HTMLAnchorElement>("a")] // newest first
  const bar = root.querySelector<HTMLElement>(".alr-find-bar")!
  const find = bar.querySelector<HTMLInputElement>("input")!
  const count = root.querySelector<HTMLElement>(".alr-find-count span")!
  const clear = root.querySelector<HTMLButtonElement>(".alr-find-count button")!
  const none = root.querySelector<HTMLElement>(".alr-find-none")!
  const pages = root.querySelector<HTMLElement>(".alr-pages")!
  const records = [...root.querySelectorAll<HTMLButtonElement>(".alr-most button")]
  const now = { find: "", length: "", about: "", sort: "new", page: 1 }

  const fits = (c: HTMLAnchorElement) => {
    const min = Number(c.dataset.min)
    return (
      (!now.find || now.find.split(/\s+/).every((w) => c.dataset.find!.includes(w))) &&
      (!now.about || c.dataset.about!.split("|").includes(now.about)) &&
      (!now.length || (now.length === "s" ? min < 5 : now.length === "m" ? min >= 5 && min <= 10 : min > 10))
    )
  }
  const draw = () => {
    const votes = (c: HTMLAnchorElement) => Number(c.dataset.total ?? 0)
    const order = now.sort === "top" ? [...cards].sort((a, b) => votes(b) - votes(a)) : cards
    const fit = order.filter(fits)
    const last = Math.max(1, Math.ceil(fit.length / per))
    now.page = Math.min(now.page, last)
    const from = (now.page - 1) * per
    const showing = new Set(fit.slice(from, from + per))
    list.append(...order)
    cards.forEach((c) => (c.hidden = !showing.has(c)))
    count.textContent = fit.length ? `Showing ${from + 1} to ${from + showing.size} of ${fit.length} ${fit.length === 1 ? "story" : "stories"}` : ""
    none.hidden = fit.length > 0
    clear.hidden = !(now.find || now.length || now.about)
    records.forEach((r) => r.setAttribute("aria-pressed", String(r.dataset.about === now.about)))
    drawPages(pages, now.page, last, (p) => {
      now.page = p
      draw()
      toTop(bar)
    })
  }
  const set = (change: Partial<typeof now>) => {
    Object.assign(now, change, { page: 1 })
    draw()
  }

  find.oninput = () => set({ find: find.value.trim().toLowerCase() })
  const setLength = choices(bar.querySelector('[data-pick="length"]'), (length) => set({ length }))
  choices(bar.querySelector('[data-pick="sort"]'), (sort) => set({ sort }))
  records.forEach((r) => (r.onclick = () => set({ about: now.about === r.dataset.about ? "" : r.dataset.about! })))
  clear.onclick = () => {
    find.value = ""
    setLength("")
    set({ find: "", length: "", about: "" })
    find.focus()
  }
  // Votes arrive a moment after the page (votes.inline.ts).
  const counted = () => draw()
  root.addEventListener("alr-votes", counted)
  window.addCleanup(() => root.removeEventListener("alr-votes", counted))
  draw()
})
