// Reader votes: the button on a file, the numbers on the Stories page, and the Top rated page.
// Totals come from vote_counts() and each person's own votes from the votes table, which lets people
// see and change only their own (supabase/migration_votes.sql).
import { choices, drawPages, make, toTop } from "./findbar"

type File = { kind: string; key: string; name: string; sub: string; href: string; img?: string; no?: string }
type Totals = Record<string, [number, number]> // all time, this month

let totals: Totals = {}
let mine = new Map<string, boolean>() // what this person voted for, and whether it was this month
let user = ""
const db = (): Promise<any> => (window as any).ALR_supabase()

async function load() {
  const sb = await db()
  const [counts, session] = await Promise.all([sb.rpc("vote_counts"), sb.auth.getSession()])
  if (counts.error) throw counts.error
  totals = counts.data ?? {}
  user = session.data.session?.user.id ?? ""
  mine = new Map()
  if (!user) return
  const own = await sb.from("votes").select("file, created_at")
  if (own.error) throw own.error
  const month = new Date().toISOString().slice(0, 7)
  mine = new Map(own.data.map((v: { file: string; created_at: string }) => [v.file, new Date(v.created_at).toISOString().startsWith(month)]))
}

const count = (key: string, month = false) => totals[key]?.[month ? 1 : 0] ?? 0
const label = (b: HTMLButtonElement) => {
  const key = b.dataset.vote!
  const on = mine.has(key)
  b.setAttribute("aria-pressed", String(on))
  b.querySelector(".alr-votes")!.textContent = String(count(key, b.hasAttribute("data-month")))
  b.lastElementChild!.textContent = on ? "Voted" : "Vote"
}

// Said next to the button: in the box on a file's own page, or under the row on Top rated.
const note = (b: Element, text: string, link?: [string, string]) => {
  document.querySelectorAll(".alr-vote-note").forEach((n) => n.remove())
  let at = b.closest(".alr-vote-box")?.querySelector("[data-vote-note]")
  if (!at) {
    at = make("p", "alr-vote-note")
    b.closest("article, .alr-rank > div")?.append(at)
  }
  at.setAttribute("role", "status")
  at.textContent = text
  if (link) at.append(" ", Object.assign(make("a", "internal alr-plain", link[0]), { href: link[1] }))
}

const busy = new Set<string>()
async function press(b: HTMLButtonElement, redraw: () => void) {
  const key = b.dataset.vote!
  if (busy.has(key)) return
  if (!user) return note(b, "You need an account to vote.", ["Log in or sign up", "/Account"])
  busy.add(key)
  const on = !mine.has(key)
  const was = mine.get(key)
  // Shown right away, and put back if it doesn't save.
  const set = (voted: boolean) => {
    if (voted === mine.has(key)) return
    const recent = voted ? (was ?? true) : mine.get(key)
    voted ? mine.set(key, recent!) : mine.delete(key)
    const [all, month] = totals[key] ?? [0, 0]
    const step = voted ? 1 : -1
    totals[key] = [Math.max(0, all + step), Math.max(0, month + (recent ? step : 0))]
    redraw()
  }
  set(on)
  try {
    const sb = await db()
    const { error } = on ? await sb.from("votes").insert({ file: key }) : await sb.from("votes").delete().eq("user_id", user).eq("file", key)
    // Already voted from another tab: nothing to put right.
    if (error && error.code !== "23505") throw error
  } catch {
    set(!on)
    note(b, "That didn’t save. Try again in a moment.")
  } finally {
    busy.delete(key)
  }
}

document.addEventListener("nav", () => {
  const box = document.querySelector<HTMLButtonElement>(".alr-vote-box .alr-vote")
  const stories = document.getElementById("alr-many-stories")
  const page = document.getElementById("alr-top-rated")
  if (!box && !stories && !page) return
  let gone = false
  window.addCleanup(() => (gone = true))
  const ready = load()

  if (box) {
    box.onclick = () => ready.then(() => press(box, () => label(box)), () => note(box, "Votes aren’t loading right now. Try again in a moment."))
    ready.then(() => !gone && label(box), () => {})
  }

  if (stories)
    ready.then(() => {
      if (gone) return
      stories.querySelectorAll<HTMLElement>("a[data-vote]").forEach((a) => {
        a.dataset.total = String(count(a.dataset.vote!))
        a.querySelector("[data-votes]")!.textContent = a.dataset.total
      })
      stories.dispatchEvent(new Event("alr-votes"))
    }, () => {})

  if (page) topRated(page, ready, () => gone)
})

function topRated(page: HTMLElement, ready: Promise<void>, gone: () => boolean) {
  const PER = 25
  const files = JSON.parse(document.getElementById("alr-vote-files")!.textContent!) as File[]
  const bar = page.querySelector<HTMLElement>(".alr-find-bar")!
  const find = bar.querySelector<HTMLInputElement>("input")!
  const total = page.querySelector<HTMLElement>(".alr-find-count span")!
  const top3 = page.querySelector<HTMLElement>(".alr-top3")!
  const list = page.querySelector<HTMLElement>(".alr-rank")!
  const none = page.querySelector<HTMLElement>(".alr-find-none")!
  const pages = page.querySelector<HTMLElement>(".alr-pages")!
  const now = { kind: "echo", when: "month", find: "", page: 1 }
  top3.hidden = list.hidden = true

  const picture = (f: File) => {
    if (f.img) return Object.assign(make("img"), { src: f.img, alt: "", loading: "lazy" as const })
    return make("span", "alr-no-pic", (f.no ?? f.key).match(/^(?:ECHO|R)-(\d+)/)?.[1] ?? "?")
  }
  const button = (f: File) => {
    const b = make("button", "alr-vote")
    b.type = "button"
    b.dataset.vote = f.key
    b.toggleAttribute("data-month", now.when === "month")
    b.append(make("span", "alr-votes"), make("span"))
    label(b)
    b.setAttribute("aria-label", `Vote for ${f.name}`)
    b.onclick = () =>
      press(b, () => {
        // The order stays put while you vote, so nothing jumps from under the pointer.
        page.querySelectorAll<HTMLButtonElement>(".alr-vote").forEach((x) => x.dataset.vote === f.key && label(x))
      })
    return b
  }
  const link = (f: File) => {
    const a = make("a", "internal alr-plain")
    a.href = f.href
    a.append(make("strong", "", f.name), make("span", "", f.sub))
    return a
  }

  const draw = () => {
    if (gone()) return
    const value = (f: File) => count(f.key, now.when === "month")
    const mineOnly = now.kind === "mine"
    const all = files
      .filter((f) => (mineOnly ? mine.has(f.key) : f.kind === now.kind))
      .sort((a, b) => value(b) - value(a) || a.name.localeCompare(b.name))
      .map((f, i) => ({ f, place: i + 1 }))
    const words = now.find.split(/\s+/).filter(Boolean)
    // Files without a vote only turn up when searched for, so that anything can be voted for.
    const fit = all.filter(({ f }) => (words.length ? words.every((w) => `${f.name} ${f.sub} ${f.key}`.toLowerCase().includes(w)) : mineOnly || value(f) > 0))
    const podium = !words.length && !mineOnly && fit.length >= 3
    const rest = podium ? fit.slice(3) : fit
    const last = Math.max(1, Math.ceil(rest.length / PER))
    now.page = Math.min(now.page, last)
    const most = Math.max(1, ...all.map(({ f }) => value(f)))

    top3.replaceChildren(
      ...(podium && now.page === 1 ? fit.slice(0, 3) : []).map(({ f, place }) => {
        const card = make("article")
        const pic = make("span", "alr-top3-pic")
        pic.append(picture(f))
        const foot = make("div")
        foot.append(link(f), button(f))
        card.append(pic, make("span", "alr-top3-place", String(place)), foot)
        return card
      }),
    )
    list.replaceChildren(
      ...rest.slice((now.page - 1) * PER, now.page * PER).map(({ f, place }) => {
        const row = make("div")
        const pic = make("span", "alr-rank-pic")
        pic.append(picture(f))
        const line = make("span", "alr-rank-bar")
        line.style.setProperty("--w", `${Math.round((value(f) / most) * 100)}%`)
        row.append(make("span", "alr-rank-place", value(f) ? String(place) : "–"), pic, link(f), line, button(f))
        return row
      }),
    )
    top3.hidden = !top3.childElementCount
    list.hidden = !list.childElementCount
    none.hidden = fit.length > 0
    none.textContent = words.length
      ? "Nothing matches that."
      : !mineOnly
        ? `No votes yet${now.when === "month" ? " this month" : ""}. Search for a file to give it the first one.`
        : user
          ? "You haven’t voted for anything yet. Files you vote for are kept here."
          : "Log in to see the files you voted for."
    total.textContent = fit.length ? `${fit.length} ${fit.length === 1 ? "file" : "files"}${mineOnly ? " you voted for" : ""}` : ""
    drawPages(pages, now.page, last, (p) => {
      now.page = p
      draw()
      toTop(bar)
    })
  }
  ready.then(
    () => {
      const set = (change: Partial<typeof now>) => {
        Object.assign(now, change, { page: 1 })
        draw()
      }
      choices(bar.querySelector('[data-pick="kind"]'), (kind) => set({ kind }))
      choices(bar.querySelector('[data-pick="when"]'), (when) => set({ when }))
      find.oninput = () => set({ find: find.value.trim().toLowerCase() })
      draw()
    },
    () => (none.textContent = "The votes aren’t loading right now. Try again in a moment."),
  )
}
