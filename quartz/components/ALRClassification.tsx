import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { PageHead } from "./ALRIcon"
import { getEchoes, getRealities } from "../util/alrEntries"
import { htmlToJsx } from "../util/jsx"

// The five classification pages (echo class, echo stability, reality tier, divergence, collapse):
// one card per level with a small drawing, a short summary and everything rated that way.
// The full wording always comes from the note itself: each level's section opens inside its card,
// and the other sections fold up underneath. The note's normal text is hidden by CSS on these
// pages (.alr-classes in redesign.scss) so nothing shows twice.
type Level = { id: string; name: string; lead: string; text: string }
type System = {
  title: string
  card: string // its line on the "Other systems" cards
  sub: string
  section: string // the note's "## " heading that holds the levels
  field: "ec" | "esc" | "rts" | "rds" | "rcc" // frontmatter field an entry is rated with
  heading: string // what the levels' own "### " titles start with, before the id
  art: (n: number) => any
  levels: Level[]
}

const DIR = "Systems/"
// The drawings are built from solid blocks, to match the stability bars. A block is [x, y, width, height, turn];
// faint blocks are "not lit" or stand for our own baseline.
type Block = [number, number, number, number, number?]
const Art = ({ children }: { children: any }) => <svg class="alr-level-art" viewBox="0 0 118 66" width="118" height="66" fill="currentColor" aria-hidden="true">{children}</svg>
const Blocks = ({ on = [], off = [] }: { on?: Block[]; off?: Block[] }) => <>{[...off, ...on].map(([x, y, w, h, turn], i) =>
  <rect x={x} y={y} width={w} height={h} rx={w < 10 ? 2 : 4} opacity={i < off.length ? 0.18 : undefined} transform={turn ? `rotate(${turn} ${x + w / 2} ${y + h / 2})` : undefined} />)}</>

const ROW = [0, 31, 62, 93]
const CLASS_ART = [
  <Blocks on={[[14, 0, 24, 24], [0, 31, 52, 35]]} />, // a figure
  <><Blocks on={[[0, 0, 66, 17]]} /><path fill-rule="evenodd" d="M8 24h50v38a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4zM24 32a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h18a3 3 0 0 0 3-3v-2a3 3 0 0 0-3-3z" /></>, // a storage box
  <Blocks on={[[0, 0, 66, 16], [0, 23, 16, 43], [50, 23, 16, 43]]} off={[[23, 23, 20, 43]]} />, // a doorway
  <Blocks on={[[48, 0, 18, 66]]} off={[[0, 52, 18, 14], [24, 52, 18, 14], [72, 52, 18, 14], [96, 52, 18, 14]]} />, // one moment that stands out
  <><Blocks on={[[24, 24, 18, 18]]} /><rect x="15" y="15" width="36" height="36" rx="2" fill="none" stroke="currentColor" stroke-width="6" opacity=".5" /><rect x="3" y="3" width="60" height="60" rx="2" fill="none" stroke="currentColor" stroke-width="6" opacity=".22" /></>, // spreading out
]
// A pyramid: one more step is lit for each tier.
const TIER_STEPS: Block[] = [20, 44, 68, 92, 116].map((w, i) => [(116 - w) / 2, i * 14, w, 10])
// The reality, under a faint row for our baseline: further out of line with each grade.
const BASELINE: Block[] = ROW.map((x) => [x, 0, 24, 24])
const DIVERGENCE: Block[][] = [
  ROW.map((x) => [x, 36, 24, 24]),
  ROW.map((x, i) => [x, i === 2 ? 42 : 36, 24, 24]),
  [[0, 36, 24, 24], [29, 42, 24, 24], [66, 33, 24, 14], [93, 48, 24, 18]],
  [[3, 34, 15, 15, 24], [26, 47, 30, 12, -14], [63, 31, 20, 20, 41], [97, 44, 12, 20, -26]],
]
const COLLAPSE_ART = [
  <Blocks on={[[0, 0, 24, 66], [31, 0, 24, 66]]} off={[[62, 0, 24, 66], [93, 0, 24, 66]]} />, // still standing, gone dark
  <Blocks on={[66, 47, 28, 10].map((h, i) => [ROW[i], 66 - h, 24, h])} off={ROW.map((x) => [x, 0, 24, 66])} />, // runs down
  <Blocks on={[[0, 0, 24, 66], [33, 30, 24, 36, -9], [38, 2, 20, 18, 28], [68, 46, 30, 18, 17], [72, 16, 15, 15, -32], [100, 34, 12, 12, 38], [98, 6, 8, 8, 20]]} />, // breaks apart
]

const SYSTEMS: Record<string, System> = {
  "Echo-Classification-(EC)": {
    title: "Echo class",
    card: "What form it takes",
    sub: "What form an echo takes. Each one is filed under its strongest trait, even when it fits more than one class.",
    section: "Classification Categories",
    field: "ec",
    heading: "",
    art: (n) => <Art>{CLASS_ART[n]}</Art>,
    levels: [
      { id: "ENT", name: "Entity", lead: "Behaves like something alive.", text: "Acts on its own, through movement, awareness, or interaction with people and its surroundings." },
      { id: "OBJ", name: "Object", lead: "An artifact with unusual properties.", text: "Often looks ordinary at first. Its effects stay with the object itself." },
      { id: "LOC", name: "Location", lead: "The anomaly is the place itself.", text: "Rooms, structures or outdoor spaces that do not follow expected physical or geographical logic." },
      { id: "EVT", name: "Event", lead: "A moment that repeats or never ends.", text: "The anomaly is the event itself, with no physical object or entity needed." },
      { id: "PHN", name: "Phenomenon", lead: "A condition that affects whole regions or populations.", text: "Set apart by its scope. It may affect everything within its range." },
    ],
  },
  "Echo-Stability-Classification-(ESC)": {
    title: "Echo stability",
    card: "How unstable it is",
    sub: "How unstable an echo is, from S1 to S4. Form does not predict behavior, so stability is rated separately from class.",
    section: "Stability Classes",
    field: "esc",
    heading: "",
    art: (n) => <span class="alr-level-bars" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i class={i <= 4 - n ? "on" : ""}></i>)}</span>,
    levels: [
      { id: "S1", name: "Stable", lead: "Minimal instability and predictable behavior.", text: "Standard investigation protocols apply. No Echo is considered entirely without risk." },
      { id: "S2", name: "Volatile", lead: "Moderate instability, with occasional unpredictable effects.", text: "Not acutely dangerous under standard conditions, but watched more closely." },
      { id: "S3", name: "Fractured", lead: "Significant instability and unpredictable behavior.", text: "May affect the physical or psychological state of nearby personnel. Exposure time is limited." },
      { id: "S4", name: "Terminal", lead: "Extreme instability. The highest-risk class.", text: "Requires senior authorization from two divisions. The term refers to the state of the anomaly, not necessarily to outcomes for personnel." },
    ],
  },
  "Reality-Tier-System-(RTS)": {
    title: "Reality tier",
    card: "Scale and complexity",
    sub: "How large and complex a reality was, from T1 to T5. It measures how much existed before the Unwritten claimed it.",
    section: "Reality Tiers",
    field: "rts",
    heading: "",
    art: (n) => <Art><Blocks on={TIER_STEPS.slice(0, n + 1)} off={TIER_STEPS.slice(n + 1)} /></Art>,
    levels: [
      { id: "T1", name: "Fragmentary", lead: "Small, isolated, and often structurally incomplete.", text: "Pocket environments and partial worlds. Frequently unstable, so small does not mean low risk." },
      { id: "T2", name: "Localized", lead: "Limited but coherent environments.", text: "May hold small ecosystems or settlements, but not a fully developed world." },
      { id: "T3", name: "Developed", lead: "A fully realized world.", text: "Stable environments, complex ecosystems, and in many cases civilization. The most commonly investigated type." },
      { id: "T4", name: "Grand", lead: "Larger than a single planet.", text: "May span multiple worlds or dimensional layers. No single investigation can cover one completely." },
      { id: "T5", name: "Cosmic", lead: "Entire universe-spanning systems.", text: "The upper limit of the scale. No T5 reality has been comprehensively investigated." },
    ],
  },
  "Reality-Divergence-Scale-(RDS)": {
    title: "Reality divergence",
    card: "Distance from our baseline",
    sub: "How different a reality was from baseline human reality, from A to D.",
    section: "Divergence Grades",
    field: "rds",
    heading: "RDS-",
    art: (n) => <Art><Blocks on={DIVERGENCE[n]} off={BASELINE} /></Art>,
    levels: [
      { id: "A", name: "Analogous", lead: "Closely matches baseline human reality.", text: "Standard protocols apply without changes. Conditions that resemble home are still not home." },
      { id: "B", name: "Variant", lead: "Recognizable, with noticeable differences.", text: "Often seems more familiar than it is, so personnel are advised to look more closely." },
      { id: "C", name: "Divergent", lead: "Significantly different in one or more ways.", text: "Needs specialized preparation. Familiar assumptions are treated as provisional." },
      { id: "D", name: "Exotic", lead: "Extreme divergence from baseline.", text: "Difficult to interpret, predict, or safely navigate. Treated as a specialist operation." },
    ],
  },
  "Reality-Collapse-Classification-(RCC)": {
    title: "Reality collapse",
    card: "How a reality ended",
    sub: "How a reality ended, judged by the evidence it left behind.",
    section: "Collapse Classifications",
    field: "rcc",
    heading: "",
    art: (n) => <Art>{COLLAPSE_ART[n]}</Art>,
    levels: [
      { id: "RCC-1", name: "Silent Collapse", lead: "The reality simply stops.", text: "No identifiable external cause. Structures and civilizations may appear largely preserved." },
      { id: "RCC-2", name: "Systemic Failure", lead: "Essential systems break down first.", text: "The collapse accumulates over time and leaves layered evidence of the failure." },
      { id: "RCC-3", name: "Catastrophic Collapse", lead: "Sudden and severe destabilization.", text: "The most hazardous sites to investigate. Physical laws, space and time may no longer be reliable." },
    ],
  },
}

export const isClassificationPage = (page: any) => {
  const s = String(page.fileData.slug ?? "")
  return s.startsWith(DIR) && s.slice(DIR.length) in SYSTEMS
}

type Part = { id: string; title: string; nodes: any[] }
const textOf = (n: any): string => (n?.type === "text" ? n.value : (n?.children ?? []).map(textOf).join(""))

// Cuts a list of nodes at each heading of one level. Anything before the first heading is `intro`.
function split(nodes: any[], tag: string): { intro: any[]; parts: Part[] } {
  const intro: any[] = []
  const parts: Part[] = []
  for (const n of nodes) {
    if (n.type === "element" && n.tagName === "hr") continue
    if (n.type === "element" && n.tagName === tag) {
      // The heading's own "#" link isn't part of its title.
      const title = n.children.filter((c: any) => !(c.type === "element" && c.properties?.role === "anchor")).map(textOf).join("").trim()
      parts.push({ id: String(n.properties?.id ?? ""), title, nodes: [] })
    } else (parts.length ? parts[parts.length - 1].nodes : intro).push(n)
  }
  return { intro, parts }
}

const Classification: QuartzComponent = ({ fileData, tree, allFiles, ctx }: QuartzComponentProps) => {
  const slug = String(fileData.slug).slice(DIR.length)
  const system = SYSTEMS[slug]
  const body = (nodes: any[]) => <div class="alr-fold-text">{htmlToJsx(fileData.filePath!, { type: "root", children: nodes } as any)}</div>
  const page = split((tree as any).children.filter((n: any) => !(n.type === "element" && n.tagName === "h1")), "h2")
  const levels = page.parts.find((p) => p.title === system.section)
  const { intro, parts } = split(levels?.nodes ?? [], "h3")
  const rest = page.parts.filter((p) => p !== levels)

  // Everything rated on this scale, straight from the entries' own frontmatter.
  const echoes = getEchoes(allFiles, ctx.allSlugs)
  const entries = [...echoes.map((e) => ({ slug: e.slug, name: e.name })), ...getRealities(allFiles, echoes).map((r) => ({ slug: r.slug, name: r.id }))]
  const ratings = new Map(allFiles.map((f) => [String(f.slug), String((f.frontmatter as any)?.[system.field] ?? "").toUpperCase().trim()]))

  return (
    <div class="alr-list-page alr-classes">
      <PageHead title={system.title} sub={system.sub} scene="guide" crumbs={[{ label: "Guide", href: "/Guide" }]} />

      <div class="alr-levels" id={levels?.id}>
        {system.levels.map((c, i) => {
          const full = parts.find((p) => p.title.startsWith(system.heading + c.id))
          const rated = entries.filter((e) => ratings.get(e.slug) === c.id)
          return (
            <section class={`alr-level alr-level-${c.id.toLowerCase()}`} id={full?.id}>
              <div class="alr-level-id">
                {system.art(i)}
                <h2>{c.name}</h2>
                <span>{system.heading + c.id}</span>
              </div>
              <div class="alr-level-main">
                <p class="alr-level-lead">{c.lead}</p>
                <p>{c.text}</p>
                <div class="alr-level-links">
                  {rated.length ? rated.map((e) => <a class="internal alr-plain" href={`/${e.slug}`}>{e.name}</a>) : <span>Nothing on record yet</span>}
                </div>
                {full && (
                  <details class="alr-level-more">
                    <summary>Full classification</summary>
                    {body(full.nodes)}
                  </details>
                )}
              </div>
            </section>
          )
        })}
      </div>

      <section>
        <div class="alr-sec-head"><h2>About this system</h2></div>
        <div class="alr-box alr-folds">
          {rest.map((p, i) => (
            <details id={p.id}>
              <summary>{p.title}</summary>
              {body(i === 0 ? [...page.intro, ...p.nodes, ...intro] : p.nodes)}
            </details>
          ))}
        </div>
      </section>

      <section>
        <div class="alr-sec-head"><h2>Other systems</h2><a class="internal" href="/Guide">Back to the guide</a></div>
        <div class="alr-cards alr-cards-4">
          {Object.entries(SYSTEMS).filter(([s]) => s !== slug).map(([s, o]) => (
            <a class="alr-lcard internal" href={`/${DIR}${s}`}><strong>{o.title}</strong><span>{o.card}</span></a>
          ))}
        </div>
      </section>
    </div>
  )
}
Classification.displayName = "ALRClassification"
export default (() => Classification) satisfies QuartzComponentConstructor
