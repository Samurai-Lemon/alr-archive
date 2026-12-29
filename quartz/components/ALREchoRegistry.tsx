import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Logo, PageHead, Stability } from "./ALRIcon"
import { CLASS_PLURALS, getEchoes } from "../util/alrEntries"

// Every echo as one list. The class buttons filter it (ALRRegistryScript), and
// /Index/ECHO-Registry?class=ENT opens it already filtered, which is how the sidebar links work.
const ALREchoRegistry: QuartzComponent = ({ allFiles, ctx }: QuartzComponentProps) => {
  const echoes = getEchoes(allFiles, ctx?.allSlugs as any)
  const classes = CLASS_PLURALS.filter(([ec]) => echoes.some((e) => e.ec === ec))
  return (
    <div class="alr-list-page" id="alr-echo-registry-root">
      <PageHead title="Echo registry" sub="Every echo on record, with its class and stability." />
      <div class="alr-seg" role="group" aria-label="Filter by class">
        <button type="button" class="on" aria-pressed="true" data-class="all">All</button>
        {classes.map(([ec, name]) => (
          <button type="button" aria-pressed="false" data-class={ec}>{name}</button>
        ))}
      </div>
      <div class="alr-elist">
        {echoes.map((e) => (
          <a class="alr-erow internal" href={e.href} data-class={e.ec}>
            <span class="alr-erow-img">
              {e.image ? <img src={e.image} alt="" loading="lazy" /> : <Logo size={26} />}
            </span>
            <span class="alr-erow-main">
              <strong>{e.name}</strong>
              <span>{e.description}</span>
            </span>
            <span class="alr-erow-class">{e.className}</span>
            <Stability esc={e.esc} label={e.stability} />
            <span class="alr-erow-num">{e.num}</span>
          </a>
        ))}
      </div>
    </div>
  )
}

ALREchoRegistry.displayName = "ALREchoRegistry"
export default (() => ALREchoRegistry) satisfies QuartzComponentConstructor
