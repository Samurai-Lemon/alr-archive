import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { PageHead } from "./ALRIcon"
import { Trace } from "./ALRArt"
import { getEchoes, getRealities } from "../util/alrEntries"

const RCC = "/Systems/Reality-Collapse-Classification-(RCC)"

const ENDINGS = [
  ["Silent", "No crisis and no recoverable cause. The record simply stops."],
  ["Systemic", "The systems that sustained the reality broke down, and left a record of it."],
  ["Catastrophic", "Sudden and severe. The disruption may still be there."],
]

const ALRRealityRegistry: QuartzComponent = ({ allFiles, ctx }: QuartzComponentProps) => {
  const realities = getRealities(allFiles, getEchoes(allFiles, ctx?.allSlugs as any))
  return (
    <div class="alr-list-page">
      <PageHead
        title="Reality reports"
        sub="Realities the Initiative has entered after they ended, and what was still there."
        scene="realities"
        action={{ label: "Submit a report", href: "/Submit-Reality" }}
      />
      <div class="alr-cards alr-cards-2">
        {realities.map((r) => (
          <a class="alr-rcard internal" href={r.href}>
            <span class="alr-rcard-screen" aria-hidden="true">{r.id}</span>
            <span class="alr-rcard-body">
              <strong>{r.id}</strong>
              {r.description ? <span class="alr-rcard-desc">{r.description}</span> : null}
              <span class="alr-rcard-meta">
                <span>{r.collapse}</span>
                {r.echo ? <span>{r.echo.name}</span> : null}
              </span>
            </span>
          </a>
        ))}
      </div>
      <section>
        <div class="alr-sec-head"><h2>How realities end</h2></div>
        <div class="alr-cards">
          {ENDINGS.map(([name, text]) => (
            <a class="alr-lcard internal" href={RCC}><Trace name={name} /><strong>{name}</strong><span>{text}</span></a>
          ))}
        </div>
      </section>
    </div>
  )
}

ALRRealityRegistry.displayName = "ALRRealityRegistry"
export default (() => ALRRealityRegistry) satisfies QuartzComponentConstructor
