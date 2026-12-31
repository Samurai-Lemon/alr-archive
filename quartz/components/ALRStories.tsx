import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Icon, PageHead } from "./ALRIcon"
import { NoSignal } from "./ALRArt"
import { getStories, StoryAbout, StoryEntry } from "../util/alrEntries"

// The Stories section: the list page, and the top and bottom of each story. A story is a note in
// the Stories folder (its properties are listed at getStories in util/alrEntries.ts).

const slugOf = (page: any) => String(page.fileData.slug ?? "")
export const isStories = (page: any) => slugOf(page) === "Stories/index"
export const isStory = (page: any) => slugOf(page).startsWith("Stories/") && !isStories(page)

const storiesOf = ({ allFiles, ctx }: QuartzComponentProps) => getStories(allFiles, ctx?.allSlugs as any)
const pictureOf = (s: StoryEntry) => s.about.find((a) => a.image && a.image === s.image)

const Card = ({ s, big }: { s: StoryEntry; big: boolean }) => (
  <a href={s.href} class={`${big ? "alr-story-top" : "alr-story-card"} internal`}>
    <span class="alr-story-pic">
      {s.image ? <img src={s.image} alt="" loading={big ? undefined : "lazy"} /> : <NoSignal big />}
      {pictureOf(s) ? <i>{pictureOf(s)!.id}</i> : null}
    </span>
    <span class="alr-story-text">
      {s.example ? <span class="alr-tag-ex">EXAMPLE, NOT A REAL STORY</span> : null}
      <strong>{s.title}</strong>
      <span class="alr-story-open">{s.opening}</span>
      <span class="alr-story-by"><b>{s.example ? "Written by " : ""}{s.author}</b><span>{s.minutes} min read</span></span>
    </span>
  </a>
)

const Stories: QuartzComponent = (props: QuartzComponentProps) => {
  const [first, ...rest] = storiesOf(props)
  return (
    <div class="alr-list-page">
      <PageHead title="Stories" sub="Short fiction set in the Archive. Every story starts from something on record." scene="stories" />
      {first ? <Card s={first} big /> : <p>No stories yet.</p>}
      {rest.length > 0 && <div class="alr-stories">{rest.map((s) => <Card s={s} big={false} />)}</div>}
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
