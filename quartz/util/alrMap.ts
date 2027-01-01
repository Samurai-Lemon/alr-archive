import { getEchoes, getRealities, getStories } from "./alrEntries"
import { unescapeHTML } from "./escape"
import { MANY_POINTS } from "./growth"

// The points and lines on the connection map (/Map). Nothing is listed by hand: every page in the
// Echoes, Reality Reports, Equipment, Foundations, Systems and Stories folders becomes a point, and a
// line is drawn wherever one page names another, with the sentence that does it kept as the reason.

export type MapKind = "hub" | "group" | "foe" | "device" | "echo" | "reality" | "unfiled" | "idea" | "system" | "story"
export type MapNode = {
  id: string
  name: string
  kind: MapKind
  type: string // "Entity", "Device"
  text: string
  href?: string
  img?: string
  esc?: string
  stability?: string
  wide: [number, number] // place on the map in percent, on wide and on phone screens
  tall: [number, number]
}
// "quiet" lines only show once one of their ends is picked: nearly every page names the Initiative,
// a division or a classification system.
export type MapLine = { a: string; b: string; why: string; quiet: boolean }

// Nicer one-liners and extra names for pages that have them. A page that isn't here uses its
// "description" and "aliases" properties, or its first sentence and its title.
const EXTRA: Record<string, { text?: string; also?: string[] }> = {
  "ALR-Initiative": { text: "Documents what is left when a reality collapses." },
  "Reality-Investigation-Division": { text: "Enters collapsed realities and brings back the first records." },
  "Echo-Research-Division": { text: "Studies each echo and confirms its classification." },
  "Archive-Operations": { text: "Keeps the records, and decides who may see them." },
  "Device-Development-Bureau": { text: "Builds and maintains the field equipment." },
  "Ordo-Damnatio-Memoriae": { text: "Works to erase what the Archive keeps.", also: ["Ordo Damnatio"] },
  "Echo-Scanner-Unit": { text: "Finds, analyzes and tracks echoes in the field.", also: ["Scanner Unit"] },
  "Lastlight-Recorder": { text: "Records the final observable state of a collapsing world.", also: ["Lastlight"] },
  "A.L.I.C.E": { text: "The handheld that personnel use to share research and reach the records." },
}

// Which kind of point a page is, from the folder it sits in. Undefined keeps it off the map.
function kindOf(slug: string, fm: Record<string, unknown>): [MapKind, string] | undefined {
  if (slug.endsWith("/index") || slug === "Foundations/ALR/The-Archive") return undefined // the Archive is ECHO-000
  if (slug === "Foundations/ALR/ALR-Initiative") return ["hub", "Organization"]
  if (slug.startsWith("Foundations/Opposition/")) return ["foe", "Opposition"]
  if (slug.startsWith("Foundations/")) return ["group", slug.includes("/Active-Personnel/") ? "Division" : "Group"]
  if (slug.startsWith("Equipment/")) return ["device", "Device"]
  if (slug.startsWith("Stories/")) return ["story", "Story"]
  if (slug.startsWith("Systems/")) return fm.type === "concept" ? ["idea", "Idea"] : ["system", "Classification system"]
  return undefined
}

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "")
const naming = (names: string[]) =>
  new RegExp(`(?<!\\w)(?:${names.filter(Boolean).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?!\\w)`)
// People write "the Waiting Room" as well as "The Waiting Room".
const bare = (name: string) => name.replace(/^(The|A|An) /, "")

const FIELD = /^[A-Z][\w /-]{2,30}:\s/ // "Related Entries: …" from the box at the top of a page

function reason(text: string, find: RegExp, signed: RegExp): string | undefined {
  const all = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim())
  // Quotes are signed "Voss, Archive Operations", often run together with the sentence after them.
  const found = all.map((s) => s.replace(signed, "")).filter((s) => find.test(s))
  if (!found.length) return all.some((s) => find.test(s)) ? "Someone from here left a note on file." : undefined
  const best = found.find((s) => s.length > 45 && !FIELD.test(s)) ?? found.find((s) => FIELD.test(s)) ?? found[0]
  if (best.length < 45 && !FIELD.test(best)) return "Named in the file."
  if (/^See Also/i.test(best)) return "Listed under See Also."
  if (/^Related/.test(best)) return "Filed as related entries."
  if (/^Devices/.test(best)) return "On the list of devices used to document it."
  if (/^Primary Users/.test(best)) return "One of the device's main users."
  if (FIELD.test(best)) return best.length > 90 ? "Named in the details at the top of the page." : best
  return best.length > 190 ? best.slice(0, 180).replace(/[\s,;:—–-]+\S*$/, "") + "…" : best
}

export function getMap(allFiles: any[] = [], allSlugs: string[] = []): { nodes: MapNode[]; lines: MapLine[]; rows: [number, number] } {
  const echoes = getEchoes(allFiles, allSlugs)
  const realities = getRealities(allFiles, echoes)
  const stories = getStories(allFiles, allSlugs)
  const textOf = (slug: string) => unescapeHTML(String(allFiles.find((f) => f.slug === slug)?.text ?? ""))
  const images = allSlugs.map(String).sort((a, b) => Number(b.endsWith(".webp")) - Number(a.endsWith(".webp"))).filter((s) => /^Images\/.+\.(webp|png|jpe?g)$/i.test(s) && !/ECHO-\d/.test(s))
  type Entry = Omit<MapNode, "wide" | "tall"> & { find: RegExp; body: string; links: string[]; about?: string[] }
  const linksOf = (slug: string): string[] => (allFiles.find((f) => f.slug === slug)?.links ?? []).map(String)

  const pages: Entry[] = allFiles.flatMap((f) => {
    const slug = String(f.slug ?? "")
    const fm = (f.frontmatter ?? {}) as Record<string, unknown>
    const kind = kindOf(slug, fm)
    if (!kind) return []
    const id = slug.split("/").pop()!
    const name = String(fm.title ?? id.replace(/-/g, " ")).replace(/ \([A-Z]+\)$/, "")
    const body = textOf(slug)
    const first = body.split("\n").find((s) => s.length > 60 && !FIELD.test(s.trim()))?.trim().split(/(?<=[.!?])\s/)[0] ?? ""
    const img = images.find((s) => {
      const file = plain(s.slice(7).replace(/\.\w+$/, ""))
      return file.length > 3 && plain(name).startsWith(file)
    })
    const story = stories.find((s) => s.slug === slug)
    const names = [name, bare(name), ...(EXTRA[id]?.also ?? []), ...[fm.aliases ?? []].flat().map(String)]
    return [{
      id, name, kind: kind[0], type: story?.example ? "Example, written by AI" : kind[1], about: story?.about.map((a) => a.id), href: `/${slug}`, body, links: linksOf(slug), find: naming(kind[0] === "device" ? [...names, name.replace(/^Echo /, "ECHO ")] : names),
      text: String(fm.description ?? "").trim() || EXTRA[id]?.text || (first.length > 170 ? first.slice(0, 160).replace(/[\s,;:—–-]+\S*$/, "") + "…" : first),
      img: img && `/${img}`,
    }]
  })
  const order: MapKind[] = ["hub", "group", "foe", "device", "idea", "system", "story"]
  pages.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.id.localeCompare(b.id))

  const entries: Entry[] = [
    ...pages,
    ...echoes.map((e) => ({
      id: e.id, name: e.name, kind: "echo" as const, type: e.className, text: e.description, href: e.href, img: e.image,
      esc: e.esc, stability: e.stability, find: naming([e.id, e.id === "ECHO-000" ? "" : bare(e.name)]),
      body: textOf(e.slug) + (e.id === "ECHO-000" ? "\n" + textOf("Foundations/ALR/The-Archive") : ""),
      links: [...linksOf(e.slug), ...(e.id === "ECHO-000" ? linksOf("Foundations/ALR/The-Archive") : [])],
    })),
    ...realities.map((r) => ({
      id: r.id, name: r.collapse, kind: "reality" as const, type: "Reality", text: r.description, href: r.href, find: naming([r.id]), body: textOf(r.slug), links: linksOf(r.slug),
    })),
  ]
  // Echoes and realities that a page names but nobody has written up.
  const known = new Set(entries.map((e) => e.id))
  for (const e of [...entries]) {
    if (e.kind === "system") continue // these use made-up numbers as examples
    for (const id of `${e.body} ${e.about ?? ""}`.match(/\b(ECHO|R)-\d{3}\b/g) ?? []) {
      if (known.has(id)) continue
      known.add(id)
      const what = id.startsWith("R") ? "reality" : "echo"
      entries.push({ id, name: "No report", kind: "unfiled", type: `Unfiled ${what}`, text: `This ${what} is named in the records, but nobody has filed a report on it.`, find: naming([id]), body: "", links: [] })
    }
  }

  const groups = entries.filter((e) => e.kind === "group").map((e) => e.name)
  const signed = new RegExp(`^(?:[\\w.]+, )(?:${groups.join("|") || "-"})\\]?\\s*`)
  const archive = /(?<!\w)[Tt]he Archive(?!\w)/
  // Whether a line between two kinds is always on show.
  const shown = (a: Entry, b: Entry) => {
    const k = [a.kind, b.kind]
    if (k.includes("hub")) return k.includes("group") || k.includes("foe") || a.id === "ECHO-000" || b.id === "ECHO-000"
    if (k.includes("system")) return a.kind === b.kind
    if (k.includes("group")) return k.every((x) => x === "group" || x === "device")
    return !k.includes("foe") || k.includes("story")
  }
  // A [[link]] in Obsidian always makes a line, whatever words it was given.
  const linked = (a: Entry, b: Entry) => !!b.href && a.links.includes(b.href.slice(1))
  const lines: MapLine[] = []
  entries.forEach((a, i) =>
    entries.slice(i + 1).forEach((b) => {
      if (a.about?.includes(b.id) || b.about?.includes(a.id)) return void lines.push({ a: a.id, b: b.id, why: "What the story is about.", quiet: false })
      const why = reason(b.body, a.find, signed) ?? reason(a.body, b.find, signed)
      const other = reason(a.body, b.find, signed)
      const best = (why?.startsWith("Someone") && other ? other : why) ?? (linked(a, b) || linked(b, a) ? "Linked in the file." : undefined)
      if (best) return void lines.push({ a: a.id, b: b.id, why: best, quiet: !shown(a, b) })
      // Pages that only speak of "the Archive" mean the place, ECHO-000.
      const home = a.id === "ECHO-000" ? b : b.id === "ECHO-000" ? a : undefined
      const place = home && reason(home.body, archive, signed)
      if (place) lines.push({ a: a.id, b: b.id, why: place, quiet: true })
    }),
  )
  // With this many, scripts/mapbig.inline.ts places them in clusters instead.
  if (entries.length > MANY_POINTS) return { nodes: entries.map(({ find, body, links: _, about: __, ...n }) => ({ ...n, wide: [0, 0], tall: [0, 0] })), lines, rows: [0, 0] }
  const wide = arrange(entries, lines, false)
  const tall = arrange(entries, lines, true)
  return { nodes: entries.map(({ find, body, links: _, about: __, ...n }, i) => ({ ...n, wide: wide.at[i], tall: tall.at[i] })), lines, rows: [wide.rows, tall.rows] }
}

// Gives every point its own spot on a staggered grid, so none can overlap, then keeps swapping spots
// while that makes the lines shorter and less tangled. Always gives the same answer for the same pages.
function arrange(entries: { id: string; kind: MapKind }[], lines: MapLine[], small: boolean): { rows: number; at: [number, number][] } {
  const [w, step, left, top, bottom] = small ? [370, 96, 38, 72, 70] : [760, 128, 60, 134, 94]
  const cols = small ? 5 : 7
  const other = small ? 4 : 6 // points in every second row
  const widest = Math.max(cols, other)
  let rows = small ? 6 : 5
  const countIn = (r: number) => (Math.abs(r - Math.floor((rows - 1) / 2)) % 2 ? other : cols)
  const room = () => [...Array(rows)].reduce((sum, _, r) => sum + countIn(r), 0)
  while (room() < entries.length) rows++
  const h = top + bottom + step * (rows - 1)
  const gap = (w - left * 2) / (widest - 1)
  let seed = 11
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
  const spots: [number, number][] = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < countIn(r); c++) spots.push([w / 2 + (c - (countIn(r) - 1) / 2) * gap, top + r * step])
  const middle = [w / 2, top + Math.floor((rows - 1) / 2) * step]
  const away = (s: number[]) => Math.hypot((s[0] - middle[0]) / (w / 2), (s[1] - middle[1]) / (h / 2))
  spots.sort((a, b) => away(a) - away(b))

  const index = new Map(entries.map((e, i) => [e.id, i]))
  const joins = lines.filter((l) => !l.quiet).map((l) => [index.get(l.a)!, index.get(l.b)!])
  // who[spot] is the entry there, or -1. The Initiative takes the middle and stays; its parts start close by.
  const near: Record<MapKind, number> = { hub: 0, group: 1, device: 2, echo: 3, reality: 3, unfiled: 4, foe: 4, story: 3, idea: 4, system: 5 }
  const who = spots.map(() => -1)
  entries.map((_, i) => i).sort((a, b) => near[entries[a].kind] - near[entries[b].kind]).forEach((e, s) => (who[s] = e))
  const at: [number, number][] = []
  const side = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  const cost = () => {
    who.forEach((e, s) => e >= 0 && (at[e] = spots[s]))
    let sum = 0
    entries.forEach((e, i) => {
      if (e.kind === "group") sum += away(at[i]) * 3
      if (e.kind === "foe" || e.kind === "unfiled") sum -= away(at[i]) * 1.5
    })
    joins.forEach(([a, b], n) => {
      const A = at[a], B = at[b]
      const long = Math.hypot(B[0] - A[0], B[1] - A[1])
      sum += (long / gap) ** 1.5
      for (let m = n + 1; m < joins.length; m++) {
        const [c, d] = joins[m]
        if (a === c || a === d || b === c || b === d) continue
        if (side(A, B, at[c]) * side(A, B, at[d]) < 0 && side(at[c], at[d], A) * side(at[c], at[d], B) < 0) sum += 1.2
      }
      // A line running behind a point it has nothing to do with looks like a join.
      for (let k = 0; k < at.length; k++) {
        if (k === a || k === b) continue
        const t = ((at[k][0] - A[0]) * (B[0] - A[0]) + (at[k][1] - A[1]) * (B[1] - A[1])) / (long * long)
        if (t > 0 && t < 1 && Math.abs(side(A, B, at[k])) / long < (small ? 20 : 30)) sum += 4
      }
    })
    return sum
  }
  let now = cost()
  const STEPS = Math.round(Math.min(16000, 5e7 / (joins.length * (joins.length / 2 + entries.length))))
  for (let i = 0; i < STEPS; i++) {
    const a = 1 + Math.floor(rand() * (spots.length - 1)), b = 1 + Math.floor(rand() * (spots.length - 1))
    if (a === b || (who[a] < 0 && who[b] < 0)) continue
    ;[who[a], who[b]] = [who[b], who[a]]
    const next = cost()
    if (next < now || rand() < Math.exp((now - next) / (6 * (1 - i / STEPS) ** 2 + 0.01))) now = next
    else [who[a], who[b]] = [who[b], who[a]]
  }
  cost()
  // A small nudge each, so it doesn't look like a grid.
  const loose = small ? [1, 2] : [2, 5]
  return {
    rows,
    at: at.map(([x, y], i) => {
      const [dx, dy] = entries[i].kind === "hub" ? [0, 0] : [(rand() * 2 - 1) * loose[0], (rand() * 2 - 1) * (entries[i].kind === "group" ? 2 : loose[1])]
      return [+(((x + dx) / w) * 100).toFixed(2), +(((y + dy) / h) * 100).toFixed(2)]
    }),
  }
}
