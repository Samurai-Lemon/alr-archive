import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { PageHead } from "./ALRIcon"
import { getEchoes } from "../util/alrEntries"
import { htmlToJsx } from "../util/jsx"

// The Echo Stability page: one card per class with its signal bars, a short summary and the
// echoes rated that way. The full wording always comes from the note itself: each "S1 — Stable"
// section opens inside its card, and the other sections fold up underneath. The note's normal
// text is hidden by CSS on this page (.alr-stability in redesign.scss) so nothing shows twice.
const SLUG = "Systems/Echo-Stability-Classification-(ESC)"
export const isStabilityPage = (page: any) => page.fileData.slug === SLUG

const CLASSES = [
  { id: "S1", name: "Stable", bars: 4, lead: "Minimal instability and predictable behavior.", text: "Standard investigation protocols apply. No Echo is considered entirely without risk." },
  { id: "S2", name: "Volatile", bars: 3, lead: "Moderate instability, with occasional unpredictable effects.", text: "Not acutely dangerous under standard conditions, but watched more closely." },
  { id: "S3", name: "Fractured", bars: 2, lead: "Significant instability and unpredictable behavior.", text: "May affect the physical or psychological state of nearby personnel. Exposure time is limited." },
  { id: "S4", name: "Terminal", bars: 1, lead: "Extreme instability. The highest-risk class.", text: "Requires senior authorization from two divisions. The term refers to the state of the anomaly, not necessarily to outcomes for personnel." },
]

const OTHERS = [
  ["Echo class", "What form it takes", "Echo-Classification-(EC)"],
  ["Reality tier", "Scale and complexity", "Reality-Tier-System-(RTS)"],
  ["Divergence", "Distance from our baseline", "Reality-Divergence-Scale-(RDS)"],
  ["Collapse", "How a reality ended", "Reality-Collapse-Classification-(RCC)"],
]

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

const Stability: QuartzComponent = ({ fileData, tree, allFiles, ctx }: QuartzComponentProps) => {
  const body = (nodes: any[]) => <div class="alr-fold-text">{htmlToJsx(fileData.filePath!, { type: "root", children: nodes } as any)}</div>
  const page = split((tree as any).children.filter((n: any) => !(n.type === "element" && n.tagName === "h1")), "h2")
  const levels = page.parts.find((p) => /^Stability Classes/i.test(p.title))
  const { intro, parts } = split(levels?.nodes ?? [], "h3")
  const rest = page.parts.filter((p) => p !== levels)
  const echoes = getEchoes(allFiles, ctx.allSlugs)

  return (
    <div class="alr-list-page alr-stability">
      <PageHead
        title="Echo stability"
        sub="How unstable an echo is, from S1 to S4. Form does not predict behavior, so stability is rated separately from class."
        crumbs={[{ label: "Guide", href: "/Guide" }]}
      />

      <div class="alr-levels" id={levels?.id}>
        {CLASSES.map((c) => {
          const full = parts.find((p) => p.title.startsWith(c.id))
          return (
            <section class={`alr-level alr-level-${c.id.toLowerCase()}`} id={full?.id}>
              <div class="alr-level-id">
                <span class="alr-level-bars" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i class={i <= c.bars ? "on" : ""}></i>)}</span>
                <h2>{c.name}</h2>
                <span>{c.id}</span>
              </div>
              <div class="alr-level-main">
                <p class="alr-level-lead">{c.lead}</p>
                <p>{c.text}</p>
                <div class="alr-level-links">
                  {echoes.filter((e) => e.esc === c.id).map((e) => <a class="internal alr-plain" href={e.href}>{e.name}</a>)}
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
          {OTHERS.map(([t, d, s]) => <a class="alr-lcard internal" href={`/Systems/${s}`}><strong>{t}</strong><span>{d}</span></a>)}
        </div>
      </section>
    </div>
  )
}
Stability.displayName = "ALRStability"
export default (() => Stability) satisfies QuartzComponentConstructor
