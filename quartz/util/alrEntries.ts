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
