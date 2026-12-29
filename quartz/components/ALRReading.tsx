import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Crumbs, Logo } from "./ALRIcon"
import { getEchoes, getRealities } from "../util/alrEntries"

// Top of every regular reading page (reality reports, the Initiative and its divisions,
// equipment, guide pages, policies). It is built from the note itself: the title, the facts in
// the first callout ("**Label:** value"), and the section headings for "On this page".
// The note's own title, facts callout and first device picture are then hidden by CSS
// (.alr-read-* in redesign.scss), so nothing shows twice.

const SECTIONS: Record<string, { label: string; href: string }> = {
  Foundations: { label: "The Initiative", href: "/Foundations/ALR/ALR-Initiative" },
  Systems: { label: "Guide", href: "/Guide" },
  "Archive-Documentation-Format": { label: "Guide", href: "/Guide" },
  Protocols: { label: "About", href: "/About" },
  Equipment: { label: "Equipment", href: "/Equipment/" },
  "Reality-Reports": { label: "Realities", href: "/Index/Reality-Registry" },
  Echoes: { label: "Echoes", href: "/Index/ECHO-Registry" },
}

const DIVISIONS = [
  { file: "Reality-Investigation-Division", name: "Reality Investigation", text: "Enters collapsed realities and records what is there." },
  { file: "Echo-Research-Division", name: "Echo Research", text: "Studies what survives, and confirms each classification." },
  { file: "Archive-Operations", name: "Archive Operations", text: "Keeps the record intact and in order." },
  { file: "Device-Development-Bureau", name: "Device Development", text: "Builds the instruments the other three rely on." },
]
const DIVISION_DIR = "Foundations/ALR/Active-Personnel/"
const INITIATIVE = "Foundations/ALR/ALR-Initiative"

export const isReadingPage = (page: any) => {
  const { slug, frontmatter } = page.fileData
  const s = String(slug ?? "")
  return s.split("/")[0] in SECTIONS && s.includes("/") && !s.endsWith("/index") && frontmatter?.type !== "echo" && !s.includes("/Opposition/")
}

const SHORT_LABELS: Record<string, string> = { RTS: "Tier", RDS: "Divergence", RCC: "Collapse" }

const textOf = (n: any): string => (n?.type === "text" ? n.value : (n?.children ?? []).map(textOf).join(""))
const find = (n: any, test: (n: any) => boolean): any => {
  if (test(n)) return n
  for (const c of n?.children ?? []) {
    const hit = find(c, test)
    if (hit) return hit
  }
}
const isTag = (n: any, tag: string) => n?.type === "element" && n.tagName === tag

type Fact = { label: string; nodes: any[] }

// The "**Label:** value" lines of the page's opening callout. Empty when it holds ordinary text.
function readFacts(tree: any): Fact[] {
  const blocks = (tree?.children ?? []).filter((n: any) => n.type === "element")
  const box = blocks[0]?.tagName === "h1" ? blocks[1] : blocks[0]
  if (!isTag(box, "blockquote")) return []
  const facts: Fact[] = []
  const p = find(box, (n) => isTag(n, "p") && n.children?.some((c: any) => isTag(c, "strong") && /:\s*$/.test(textOf(c))))
  for (const n of p?.children ?? []) {
    if (isTag(n, "strong") && /:\s*$/.test(textOf(n))) facts.push({ label: textOf(n).replace(/:\s*$/, "").trim(), nodes: [] })
    else if (facts.length && !isTag(n, "br")) facts[facts.length - 1].nodes.push(n)
  }
  return facts
}

const Value = ({ nodes }: { nodes: any[] }) => {
  const whole = nodes.map(textOf).join("").trim()
  // "T3 — Developed": the code on top, its meaning underneath, the way echo entries show it.
  const pair = nodes.every((n) => n.type === "text") ? whole.match(/^(\S+) — (.+)$/) : null
  if (pair) return <dd>{pair[2]}<span class="alr-echo-tile-sub">{pair[1]}</span></dd>
  return (
    <dd>
      <span>{nodes.map((n) => (isTag(n, "a") ? <a href={n.properties?.href} class="internal alr-plain">{textOf(n)}</a> : textOf(n)))}</span>
    </dd>
  )
}

export const OnThisPage = ({ toc }: { toc?: { depth: number; text: string; slug: string }[] }) => {
  const all = (toc ?? []).filter((t) => t.depth > 0)
  if (all.length < 2) return null
  const top = Math.min(...all.map((t) => t.depth))
  const list = all.filter((t) => t.depth === top)
  if (list.length < 2) return null
  return (
    <details class="alr-echo-toc" open>
      <summary class="alr-echo-toc-title">On this page</summary>
      <ul>{list.map((t) => <li><a href={`#${t.slug}`}>{t.text}</a></li>)}</ul>
    </details>
  )
}

const ALRReading: QuartzComponent = ({ fileData, tree, allFiles, ctx }: QuartzComponentProps) => {
  const slug = String(fileData.slug ?? "")
  const section = SECTIONS[slug.split("/")[0]]
  const h1 = find(tree, (n) => isTag(n, "h1"))
  let title = (h1 && textOf(h1).trim()) || String(fileData.frontmatter?.title ?? "")
  let sub = String(fileData.frontmatter?.description ?? "")

  const all = readFacts(tree)
  const motto = all.find((f) => f.label === "Motto")
  if (motto && !sub) sub = motto.nodes.map(textOf).join("").trim().replace(/^["“]|["”]$/g, "")
  const facts = all.filter((f) => f !== motto && f.label !== "System Name")
  const division = DIVISIONS.find((d) => slug === DIVISION_DIR + d.file)
  if (division && !sub) sub = division.text

  const echoes = getEchoes(allFiles, ctx.allSlugs)
  const reality = getRealities(allFiles, echoes).find((r) => r.slug === slug)
  if (reality) {
    title = reality.id
    sub = reality.description
  }
  const isDevice = slug.startsWith("Equipment/")
  const photo = isDevice ? find(tree, (n) => isTag(n, "img"))?.properties?.src : undefined
  const isHero = !!reality || slug === INITIATIVE

  const strip = facts.length > 0 && (
    <dl class="alr-echo-tiles" aria-label="Key facts">
      {facts.map((f) => (
        <div class="alr-echo-tile"><dt>{SHORT_LABELS[f.label] ?? f.label}</dt><Value nodes={f.nodes} /></div>
      ))}
      {reality?.echo && (
        <div class="alr-echo-tile"><dt>Echo found here</dt><dd><a href={reality.echo.href} class="internal alr-plain">{reality.echo.name}</a></dd></div>
      )}
    </dl>
  )

  return (
    <div class={`alr-echo-hero alr-read${all.length ? " alr-read-facts" : ""}${photo ? " alr-read-photo" : ""}${isHero || photo ? "" : " alr-read-plain"}`}>
      <Crumbs items={slug === INITIATIVE ? [{ label: "The Initiative" }] : [section]} />
      {isHero ? (
        <div class="alr-echo-hero-card">
          <div class="alr-echo-hero-main">
            <h1 class="alr-echo-hero-title">{title}</h1>
            {sub && <p class="alr-echo-hero-desc">{sub}</p>}
          </div>
          {reality ? (
            <div class="alr-echo-hero-img alr-read-screen" aria-hidden="true"><Logo size={300} /><span>{title}</span></div>
          ) : (
            <div class="alr-echo-hero-img alr-tape" style="background-image: url('/Images/ECHO-000.webp');"></div>
          )}
        </div>
      ) : (
        <div class="alr-ph alr-read-head">
          <h1 class="alr-ph-title">{title}</h1>
          {sub && <p class="alr-ph-sub">{sub}</p>}
        </div>
      )}
      {photo && <img class="alr-read-img" src={photo} alt={title} />}
      {strip}
      <OnThisPage toc={(fileData as any).toc} />
    </div>
  )
}
ALRReading.displayName = "ALRReading"

// After the text: the four divisions (on the Initiative page), or the other three (on a division).
const Divisions: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = String(fileData.slug ?? "")
  const list = DIVISIONS.filter((d) => slug !== DIVISION_DIR + d.file)
  return (
    <section class="alr-read-more">
      <div class="alr-sec-head"><h2>{slug === INITIATIVE ? "Divisions" : "Other divisions"}</h2></div>
      <div class="alr-cards">
        {list.map((d) => <a class="alr-lcard internal" href={`/${DIVISION_DIR}${d.file}`}><strong>{d.name}</strong><span>{d.text}</span></a>)}
      </div>
    </section>
  )
}
Divisions.displayName = "ALRDivisions"
export const isInitiativePage = (page: any) => {
  const s = String(page.fileData.slug ?? "")
  return s === INITIATIVE || (s.startsWith(DIVISION_DIR) && !s.endsWith("/index"))
}

export const ALRDivisions = (() => Divisions) satisfies QuartzComponentConstructor
export default (() => ALRReading) satisfies QuartzComponentConstructor
