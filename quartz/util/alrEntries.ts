import { ecTypeLabels, escLabels, rccLabels } from "./alrClassifications"

// One place that reads echo and reality entries out of the content files, so the sidebar, home
// page and registries always agree on names, counts and links.
export type EchoEntry = {
  id: string // "ECHO-003"
  num: string // "003"
  name: string
  href: string
  slug: string
  ec: string // ENT / OBJ / LOC / PHN / EVT
  className: string // "Entity"
  esc: string // S1–S4, or "" when it isn't rated
  stability: string // "Terminal"
  description: string
  image?: string // only when Images/<ID>.webp exists
}

export type RealityEntry = {
  id: string // "R-007"
  href: string
  slug: string
  collapse: string // "Silent Collapse"
  description: string
  echo?: EchoEntry
}

// A story is any note in the Stories folder. Its properties:
//   title, description, author
//   about     what it is about: ECHO-128, R-052 or the name of a device. The first echo gives it its picture
//   image     another picture from Images/, if you'd rather
//   opening   the lines shown on the Stories page (the description, if left out)
//   pick      true puts it at the top of the Stories page as the pick of the week, once there are
//             enough stories for the big layout. Without one, the newest story goes there
//   example   true marks it everywhere as an example written by AI, not a real story
export type StoryAbout = { id: string; label: string; name: string; href?: string; image?: string }
export type StoryEntry = { slug: string; href: string; title: string; description: string; opening: string; author: string; minutes: number; example: boolean; pick: boolean; image?: string; about: StoryAbout[] }

export function getStories(allFiles: any[] = [], allSlugs: string[] = []): StoryEntry[] {
  const files = allFiles.filter((f) => String(f.slug ?? "").startsWith("Stories/") && !String(f.slug).endsWith("/index"))
  if (!files.length) return []
  const echoes = getEchoes(allFiles, allSlugs)
  const realities = getRealities(allFiles, echoes)
  const about = (what: string): StoryAbout => {
    const id = what.match(/\b(ECHO|R)-\d+/i)?.[0].toUpperCase()
    if (id?.startsWith("E")) {
      const e = echoes.find((x) => x.id === id)
      return { id, label: "Echo", name: e?.name ?? id, href: e?.href, image: e?.image }
    }
    if (id) return { id, label: "Reality", name: id, href: realities.find((r) => r.id === id)?.href }
    const name = what.replace(/[[\]]/g, "").split("|")[0].trim()
    const page = allFiles.find((f) => String(f.frontmatter?.title ?? "").toLowerCase() === name.toLowerCase())
    const slug = String(page?.slug ?? "")
    return { id: slug.split("/").pop() || name, label: slug.startsWith("Equipment/") ? "Device" : "About", name, href: page && `/${slug}` }
  }
  return files
    .map((f) => {
      const slug = String(f.slug)
      const fm = (f.frontmatter ?? {}) as Record<string, unknown>
      const on = [fm.about ?? []].flat().map(String).filter(Boolean).map(about)
      const own = String(fm.image ?? "").replace(/[[\]]/g, "").split("/").pop()!.trim().replace(/\s/g, "-")
      const description = String(fm.description ?? "").trim()
      return {
        slug,
        href: `/${slug}`,
        title: String(fm.title ?? slug.split("/").pop()),
        description,
        opening: String(fm.opening ?? "").trim() || description,
        author: String(fm.author ?? fm.submitted_by ?? "").trim() || "Unsigned",
        minutes: Math.max(1, Math.round(String(f.text ?? "").split(/\s+/).length / 200)),
        example: fm.example === true || fm.example === "true",
        pick: fm.pick === true || fm.pick === "true",
        image: own ? `/Images/${own}` : on.find((a) => a.image)?.image,
        about: on,
        when: Number(f.dates?.created ?? 0),
      }
    })
    // Newest first, with examples last.
    .sort((a, b) => Number(a.example) - Number(b.example) || b.when - a.when || a.title.localeCompare(b.title))
    .map(({ when: _, ...s }) => s)
}

// One-line summaries for lists and cards. A "description" in an entry's own frontmatter wins over these.
const SUMMARIES: Record<string, string> = {
  "ECHO-000": "The structure that houses the Initiative itself",
  "ECHO-001": "Non-humanoid entities that assist staff inside the Archive",
  "ECHO-002": "A calm figure met only in dreams",
  "ECHO-003": "A presence in dreams that first passes for Dreamwalker",
  "ECHO-005": "One painting, reported in galleries across several realities",
  "ECHO-006": "A small room reached through doorways nobody can account for",
  "ECHO-009": "Remnants recovered from the collapse of R-031",
  "ECHO-031": "A sleep that spreads until a whole population is under",
  "ECHO-047": "Blossoms that appear from solid surfaces, then dissolve",
  "ECHO-127": "Takes people out of their reality and leaves them in another",
  "ECHO-128": "A corridor of identical doors with no known end",
}

const FOLDER_CLASS: Record<string, string> = { Entities: "ENT", Objects: "OBJ", Locations: "LOC", Phenomena: "PHN" }

export const CLASS_PLURALS: [string, string][] = [
  ["ENT", "Entities"],
  ["OBJ", "Objects"],
  ["LOC", "Locations"],
  ["PHN", "Phenomena"],
  ["EVT", "Events"],
]

const upper = (v: unknown) => String(v ?? "").toUpperCase().trim()

export function getEchoes(allFiles: any[] = [], allSlugs: string[] = []): EchoEntry[] {
  const images = new Set(allSlugs.map(String))
  return allFiles
    .filter((f) => String(f.slug ?? "").startsWith("Echoes/"))
    .flatMap((f) => {
      const slug = String(f.slug)
      const fm = (f.frontmatter ?? {}) as Record<string, unknown>
      const title = String(fm.title ?? slug)
      const m = `${title} ${slug}`.match(/ECHO-(\d+)/i)
      if (!m) return []
      const id = `ECHO-${m[1]}`
      const ec = upper(fm.ec) || FOLDER_CLASS[slug.split("/")[1]] || "EVT"
      const esc = ["S1", "S2", "S3", "S4"].includes(upper(fm.esc)) ? upper(fm.esc) : ""
      return [
        {
          id,
          num: m[1],
          name: title.replace(/^ECHO-\d+\s*[—–-]?\s*/i, "").trim() || id,
          href: `/${slug}`,
          slug,
          ec,
          className: ecTypeLabels[ec] ?? ec,
          esc,
          stability: esc ? (escLabels[esc] ?? esc) : "",
          description: String(fm.description ?? "").trim() || SUMMARIES[id] || "",
          image: images.has(`Images/${id}.webp`) ? `/Images/${id}.webp` : undefined,
        },
      ]
    })
    .sort((a, b) => Number(a.num) - Number(b.num))
}

const REALITY_SUMMARIES: Record<string, string> = {
  "R-007": "A civilization that recorded every ordinary day, until one had no entry.",
  "R-019": "An abandoned city under a still sky. No weather, no remains, and blossoms that open from the walls.",
}

export function getRealities(allFiles: any[] = [], echoes: EchoEntry[] = []): RealityEntry[] {
  return allFiles
    .filter((f) => String(f.slug ?? "").startsWith("Reality-Reports/"))
    .flatMap((f) => {
      const slug = String(f.slug)
      const fm = (f.frontmatter ?? {}) as Record<string, unknown>
      const m = `${String(fm.title ?? "")} ${slug}`.match(/R-(\d+)/i)
      if (!m) return []
      const linked = JSON.stringify(fm.associatedEcho ?? fm.associatedecho ?? fm.echoes ?? "").match(/ECHO-\d+/i)
      const id = `R-${m[1]}`
      return [
        {
          id,
          href: `/${slug}`,
          slug,
          collapse: rccLabels[upper(fm.rcc)] ?? "Investigation report",
          description: String(fm.description ?? "").trim() || REALITY_SUMMARIES[id] || "",
          echo: linked ? echoes.find((e) => e.id === linked[0].toUpperCase()) : undefined,
        },
      ]
    })
    .sort((a, b) => a.id.localeCompare(b.id))
}
