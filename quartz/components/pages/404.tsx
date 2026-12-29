import { Logo } from "../ALRIcon"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

const NotFound: QuartzComponent = ({ cfg }: QuartzComponentProps) => {
  // If baseUrl contains a pathname after the domain, use this as the home link
  const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
  const baseDir = url.pathname

  return (
    <article class="popover-hint alr-lost">
      <span class="alr-lost-osd" aria-hidden="true"><span>NO SIGNAL</span><span>CH --</span></span>
      <Logo size={420} cls="alr-lost-logo" />
      <h1>This page is not<br />on record.</h1>
      <p>It may have moved, or it may never have existed. Try the search, or start from one of these.</p>
      <div class="alr-hero2-btns">
        <a class="alr-btn alr-btn-pri" href={baseDir}>Go home</a>
        <a class="alr-btn" href="/Index/ECHO-Registry">Browse echoes</a>
      </div>
    </article>
  )
}

export default (() => NotFound) satisfies QuartzComponentConstructor
