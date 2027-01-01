import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { PageHead } from "./ALRIcon"
import { getEchoes, getRealities, getStories } from "../util/alrEntries"
import { TOP_RATED, voteKey } from "../util/votes"
// @ts-ignore
import script from "./scripts/votes.inline"

// Reader votes. Nothing here is on the site until VOTES_OPEN is true in util/votes.ts.

export const isTopRated = (page: any) => page.fileData.slug === TOP_RATED

const Box: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>
  const slug = String(fileData.slug ?? "")
  const what = slug.startsWith("Stories/") ? "story" : slug.startsWith("Reality-Reports/") ? "report" : "echo"
  return (
    <div class="alr-vote-box">
      <div>
        <strong>Is this {what} one of your favorites?</strong>
        <span data-vote-note>One vote per file. <a href={`/${TOP_RATED}`} class="internal alr-plain">See the top rated</a></span>
      </div>
      <button type="button" class="alr-vote" data-vote={voteKey(slug, String(fm.title ?? ""))} aria-pressed="false"><span class="alr-votes">–</span><span>Vote</span></button>
    </div>
  )
}
Box.displayName = "ALRVoteBox"
Box.afterDOMLoaded = script

const TopRated: QuartzComponent = ({ allFiles, ctx }: QuartzComponentProps) => {
  const slugs = ctx?.allSlugs as any
  const echoes = getEchoes(allFiles, slugs)
  const files = [
    ...echoes.map((e) => ({ kind: "echo", key: e.id, name: e.name, sub: `${e.id}, ${e.className}`, href: e.href, img: e.image })),
    ...getStories(allFiles, slugs)
      .filter((s) => !s.example)
      .map((s) => ({ kind: "story", key: voteKey(s.slug), name: s.title, sub: `Story by ${s.author}`, href: s.href, img: s.image, no: s.about[0]?.id })),
    ...getRealities(allFiles, echoes).map((r) => ({ kind: "reality", key: r.id, name: r.id, sub: r.collapse, href: r.href })),
  ]
  const Choice = ({ id, label, options }: { id: string; label: string; options: [string, string][] }) => (
    <div class="alr-seg" role="group" aria-label={label} data-pick={id}>
      {options.map(([v, text], i) => <button type="button" data-v={v} class={i ? "" : "on"} aria-pressed={i ? "false" : "true"}>{text}</button>)}
    </div>
  )
  return (
    <div class="alr-list-page" id="alr-top-rated">
      <PageHead title="Top rated" sub="The files readers voted for. One vote per file, and you need an account." scene="votes" pics={echoes.filter((e) => e.image).slice(0, 5).map((e) => e.image!)} />
      <div class="alr-find-bar">
        <Choice id="kind" label="Show" options={[["echo", "Echoes"], ["story", "Stories"], ["reality", "Realities"], ["mine", "Your votes"]]} />
        <Choice id="when" label="When" options={[["month", "This month"], ["all", "All time"]]} />
        <label class="alr-find"><input type="search" placeholder="Find a file" aria-label="Find a file" autocomplete="off" /></label>
      </div>
      <div class="alr-find-count"><span aria-live="polite"></span></div>
      <div class="alr-top3"></div>
      <div class="alr-rank"></div>
      <p class="alr-find-none">Counting the votes…</p>
      <nav class="alr-pages" aria-label="Pages of files" hidden></nav>
      <script type="application/json" id="alr-vote-files" dangerouslySetInnerHTML={{ __html: JSON.stringify(files).replace(/</g, "\\u003c") }} />
    </div>
  )
}
TopRated.displayName = "ALRTopRated"
TopRated.afterDOMLoaded = script

export const ALRVoteBox = (() => Box) satisfies QuartzComponentConstructor
export default (() => TopRated) satisfies QuartzComponentConstructor
