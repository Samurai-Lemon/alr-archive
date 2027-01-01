import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Icon, PageHead } from "./ALRIcon"
import { NoSignal } from "./ALRArt"
import { getStories, StoryAbout, StoryEntry } from "../util/alrEntries"
import { MANY_STORIES } from "../util/growth"
import { VOTES_OPEN, voteKey } from "../util/votes"
// @ts-ignore
import script from "./scripts/stories.inline"

// The Stories section: the list page, and the top and bottom of each story. A story is a note in
// the Stories folder (its properties are listed at getStories in util/alrEntries.ts).

const slugOf = (page: any) => String(page.fileData.slug ?? "")
export const isStories = (page: any) => slugOf(page) === "Stories/index"
export const isStory = (page: any) => slugOf(page).startsWith("Stories/") && !isStories(page)

const storiesOf = ({ allFiles, ctx }: QuartzComponentProps) => getStories(allFiles, ctx?.allSlugs as any)
const pictureOf = (s: StoryEntry) => s.about.find((a) => a.image && a.image === s.image)

const Card = ({ s, big, mark }: { s: StoryEntry; big: boolean; mark?: string }) => (
  <a href={s.href} class={`${big ? "alr-story-top" : "alr-story-card"} internal`}>
    <span class="alr-story-pic">
      {s.image ? <img src={s.image} alt="" loading={big ? undefined : "lazy"} /> : <NoSignal big />}
      {pictureOf(s) ? <i>{pictureOf(s)!.id}</i> : null}
    </span>
    <span class="alr-story-text">
      {mark ? <span class="alr-tag-soft">{mark}</span> : null}
      {s.example ? <span class="alr-tag-ex">EXAMPLE, NOT A REAL STORY</span> : null}
      <strong>{s.title}</strong>
      <span class="alr-story-open">{s.opening}</span>
      <span class="alr-story-by"><b>{s.example ? "Written by " : ""}{s.author}</b><span>{s.minutes} min read</span></span>
    </span>
  </a>
)

// ─── Hundreds of stories ──────────────────────────────────
// Every story is in the page as a link; scripts/stories.inline.ts searches, sorts and pages them.
const PER_PAGE = 24
const Tile = ({ a }: { a?: { id: string; image?: string } }) =>
  a?.image ? <img src={a.image} alt="" loading="lazy" /> : <span class="alr-no-pic">{a?.id.match(/^(?:ECHO|R)-(\d+)/)?.[1] ?? "?"}</span>

const Choice = ({ id, label, options }: { id: string; label: string; options: [string, string][] }) => (
  <div class="alr-seg" role="group" aria-label={label} data-pick={id}>
    {options.map(([v, text], i) => <button type="button" data-v={v} class={i ? "" : "on"} aria-pressed={i ? "false" : "true"}>{text}</button>)}
  </div>
)

const ManyStories = ({ all }: { all: StoryEntry[] }) => {
  const pick = all.find((s) => s.pick && !s.example)
  const records = new Map<string, StoryAbout & { n: number }>()
  for (const s of all)
    for (const a of s.about) records.set(a.id, { ...a, n: (records.get(a.id)?.n ?? 0) + 1 })
  const most = [...records.values()].filter((a) => a.n > 1).sort((a, b) => b.n - a.n || a.id.localeCompare(b.id)).slice(0, 8)
  return (
    <div class="alr-many" id="alr-many-stories" data-per={PER_PAGE}>
      <Card s={pick ?? all[0]} big mark={pick ? "PICK OF THE WEEK" : "NEWEST STORY"} />
      {most.length > 1 && (
        <section>
          <div class="alr-sec-head"><h2>Most written about</h2></div>
          <div class="alr-most">
            {most.map((a) => (
              <button type="button" data-about={a.id} aria-pressed="false">
                <span class="alr-most-pic"><Tile a={a} /></span>
                <span class="alr-most-n">{a.n}</span>
                <span class="alr-most-name">{a.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <div class="alr-find-bar">
        <label class="alr-find"><input type="search" placeholder="Search stories, writers or echoes" aria-label="Search stories, writers or echoes" autocomplete="off" /></label>
        {VOTES_OPEN && <Choice id="sort" label="Order" options={[["new", "Newest"], ["top", "Most votes"]]} />}
        <Choice id="length" label="Length" options={[["", "Any length"], ["s", "Under 5 min"], ["m", "5 to 10"], ["l", "Longer"]]} />
      </div>
      <div class="alr-find-count"><span aria-live="polite">{all.length} stories</span><button type="button" hidden>Clear filters</button></div>
      <div class="alr-story-list">
        {all.map((s, i) => (
          <a
            href={s.href}
            class="internal"
            hidden={i >= PER_PAGE}
            data-min={s.minutes}
            data-about={s.about.map((a) => a.id).join("|")}
            data-find={[s.title, s.author, ...s.about.flatMap((a) => [a.id, a.name])].join(" ").toLowerCase()}
            data-vote={VOTES_OPEN && !s.example ? voteKey(s.slug) : undefined}
          >
            <span class="alr-story-list-pic">{s.image ? <img src={s.image} alt="" loading="lazy" /> : <Tile a={s.about[0]} />}</span>
            <span class="alr-story-list-text">
              <strong>{s.title}</strong>
              <span class="alr-story-list-open">{s.opening}</span>
              <span class="alr-story-list-by"><b>{s.example ? "Example, by " : ""}{s.author}</b><span>{s.minutes} min</span>{VOTES_OPEN && !s.example ? <span class="alr-votes" data-votes></span> : null}</span>
            </span>
          </a>
        ))}
      </div>
      <p class="alr-find-none" hidden>No stories match that.</p>
      <nav class="alr-pages" aria-label="Pages of stories"></nav>
    </div>
  )
}

const Stories: QuartzComponent = (props: QuartzComponentProps) => {
  const all = storiesOf(props)
  const [first, ...rest] = all
  const many = all.length > MANY_STORIES
  return (
    <div class="alr-list-page">
      <PageHead title="Stories" sub="Short fiction set in the Archive. Every story starts from something on record." scene="stories" />
      {many ? <ManyStories all={all} /> : first ? <Card s={first} big /> : <p>No stories yet.</p>}
      {!many && rest.length > 0 && <div class="alr-stories">{rest.map((s) => <Card s={s} big={false} />)}</div>}
      {props.allFiles.some((f) => f.slug === "Submit-Story") && (
        <div class="alr-stories-ask">
          <div><strong>Have one of your own?</strong><span>Pick anything on record and tell us what happened there.</span></div>
          <a href="/Submit-Story" class="alr-btn alr-btn-pri internal">Submit a story</a>
        </div>
      )}
    </div>
  )
}
Stories.displayName = "ALRStories"
Stories.afterDOMLoaded = script

const About = ({ a }: { a: StoryAbout }) => (
  <div class="alr-echo-tile">
    <dt>{a.label}</dt>
    <dd>{a.href ? <a href={a.href} class="internal alr-plain">{a.name}</a> : a.name}</dd>
  </div>
)

const Head: QuartzComponent = (props: QuartzComponentProps) => {
  const s = storiesOf(props).find((x) => x.slug === props.fileData.slug)
  if (!s) return null
  const osd = pictureOf(s)?.id ?? "STORY"
  return (
    <div class="alr-echo-hero alr-story-head">
      <nav class="alr-echo-crumbs" aria-label="Breadcrumb">
        <a href="/Stories/" class="internal">Stories</a>
        <span aria-hidden="true">/</span>
        <span class="alr-echo-crumbs-current">{s.title}</span>
      </nav>
      <div class="alr-echo-hero-card">
        <div class="alr-echo-hero-main">
          <div class="alr-echo-hero-id">{s.example ? "EXAMPLE, WRITTEN BY AI" : "STORY"}</div>
          <h1 class="alr-echo-hero-title">{s.title}</h1>
          {s.description && <p class="alr-echo-hero-desc">{s.description}</p>}
          <a class="alr-btn alr-echo-hero-map internal" href={`/Map#${s.slug.split("/").pop()}`}><Icon name="map" size={18} />See on the map</a>
        </div>
        <div class="alr-echo-hero-img alr-tape" style={s.image ? `background-image: url('${s.image}');` : undefined}>
          {!s.image && <NoSignal big />}
          <div class="alr-osd" aria-hidden="true">
            <span class="alr-osd-tl">PLAY ▶</span>
            <span class="alr-osd-tr">{osd}</span>
          </div>
        </div>
      </div>
      <dl class="alr-echo-tiles" aria-label="About this story">
        <div class="alr-echo-tile"><dt>Written by</dt><dd>{s.author}</dd></div>
        {s.about.map((a) => <About a={a} />)}
        <div class="alr-echo-tile"><dt>Reading time</dt><dd>{s.minutes} {s.minutes === 1 ? "minute" : "minutes"}</dd></div>
      </dl>
      {s.example && (
        <div class="alr-example"><b>EXAMPLE</b><span>This is not a real story. It was written by AI to show what a story page looks like, and it isn’t part of the record.</span></div>
      )}
    </div>
  )
}
Head.displayName = "ALRStoryHead"

const End: QuartzComponent = (props: QuartzComponentProps) => {
  const all = storiesOf(props)
  const at = all.findIndex((x) => x.slug === props.fileData.slug)
  if (at < 0) return null
  const record = all[at].about.find((a) => a.href)
  const next = all.length > 1 ? all[(at + 1) % all.length] : undefined
  if (!record && !next) return null
  const Link = ({ href, img, label, name }: { href: string; img?: string; label: string; name: string }) => (
    <a href={href} class="internal">
      {img && <img src={img} alt="" loading="lazy" />}
      <span><small>{label}</small><strong>{name}</strong></span>
    </a>
  )
  return (
    <nav class="alr-story-end" aria-label="After this story">
      {record && <Link href={record.href!} img={record.image} label="The record behind it" name={record.name} />}
      {next && <Link href={next.href} img={next.image} label="Next story" name={next.title} />}
    </nav>
  )
}
End.displayName = "ALRStoryEnd"

export const ALRStoryHead = (() => Head) satisfies QuartzComponentConstructor
export const ALRStoryEnd = (() => End) satisfies QuartzComponentConstructor
export default (() => Stories) satisfies QuartzComponentConstructor
