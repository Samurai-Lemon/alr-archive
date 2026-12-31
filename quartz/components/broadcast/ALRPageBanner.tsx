import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import { PageHead } from "../ALRIcon"

// Headings for About and the Submit pages. The Submit pages also get the type switcher.
const SUBMIT: Record<string, string> = {
  "Submit-Echo": "Echo",
  "Submit-Reality": "Reality",
  "Submit-Equipment": "Device",
  "Submit-Organization": "Organization",
  "Submit-Story": "Story",
}

export const hasPageBanner = (slug: string) => slug === "About" || slug in SUBMIT

const ALRPageBanner: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = String(fileData.slug ?? "")
  const story = slug === "Submit-Story"
  if (slug === "About")
    return (
      <div class="alr-echo-hero alr-read alr-read-plain">
        <PageHead title="About" sub="A worldbuilding project written as a real archive. Everything in it is fiction." scene="initiative" />
        <nav class="alr-read-aside" aria-label="Where to go next">
          <a class="alr-lcard internal" href="/Guide"><strong>Start with the guide</strong><span>Three short pages that explain the world</span></a>
          <a class="alr-lcard internal" href="/Index/ECHO-Registry"><strong>Browse echoes</strong><span>Everything on record</span></a>
          <a class="alr-lcard internal" href="/Foundations/ALR/ALR-Initiative"><strong>Meet the Initiative</strong><span>The people behind the record</span></a>
        </nav>
      </div>
    )
  if (!(slug in SUBMIT)) return null
  return (
    <div class="alr-echo-hero alr-read alr-read-plain">
      <PageHead title="Submit an entry" sub="Written something that belongs in the Archive? Send it in. Everything is reviewed before it is added." scene="submit" />
      <nav class="alr-seg alr-submit-types" aria-label="What are you submitting?">
        {Object.entries(SUBMIT).filter(([s]) => allFiles.some((f) => f.slug === s)).map(([s, name]) => (
          <a href={`/${s}`} class={`internal${s === slug ? " on" : ""}`} aria-current={s === slug ? "page" : undefined}>{name}</a>
        ))}
      </nav>
      <aside class="alr-read-aside alr-submit-aside">
        <h2>What happens next</h2>
        <p>Archive Operations reads it. It may come back with changes. If it's approved, {story ? "it goes on the Stories page under your name." : "it joins the record."}</p>
        <h2>{story ? "What makes a good one?" : "Not sure how to write it?"}</h2>
        {story ? <p>Keep to what the record says, then tell us something it leaves out.</p> : <p><a href="/Guide" class="internal">See the entry formats</a></p>}
        <h2>Follow your submission</h2>
        <p><a href="/Account" class="internal">Open your account</a></p>
      </aside>
    </div>
  )
}

ALRPageBanner.displayName = "ALRPageBanner"
export default (() => ALRPageBanner) satisfies QuartzComponentConstructor
