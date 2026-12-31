import { QuartzComponent, QuartzComponentConstructor } from "./types"
import { PageHead } from "./ALRIcon"
import { Sym } from "./ALRArt"

// Two section front pages: /Guide and /Equipment/.
const S = "/Systems/"
const F = "/Archive-Documentation-Format/"

const Row = ({ href, title, sub, sym = "document" }: { href: string; title: string; sub: string; sym?: string }) => (
  <a class="alr-box-row internal" href={href}>
    <Sym name={sym} />
    <span class="alr-box-main"><strong>{title}</strong><span>{sub}</span></span>
  </a>
)

const Guide: QuartzComponent = () => (
  <div class="alr-list-page">
    <PageHead title="Guide" sub="How this world works, and how to read the records in it." scene="guide" />
    <section>
      <div class="alr-sec-head"><h2>Read these first</h2></div>
      <div class="alr-cards">
        {[
          ["The Unwritten", "The state a reality enters after it ceases to continue.", S + "The-Unwritten"],
          ["What is an Echo?", "The forms an echo can take, and what persists.", S + "Echo-Classification-(EC)"],
          ["Echo stability", "How to tell a harmless entry from a terminal one.", S + "Echo-Stability-Classification-(ESC)"],
        ].map(([t, d, h], i) => (
          <a class="alr-lcard internal" href={h}><span class="alr-osd-num alr-lcard-num">{i + 1}</span><strong>{t}</strong><span>{d}</span></a>
        ))}
      </div>
    </section>
    <div class="alr-pair">
      <section class="alr-box">
        <h2>Classification</h2>
        <Row sym="ENT" title="Echo class" sub="What form it takes" href={S + "Echo-Classification-(EC)"} />
        <Row sym="stability" title="Echo stability" sub="How dangerous it is" href={S + "Echo-Stability-Classification-(ESC)"} />
        <Row sym="tier" title="Reality tier" sub="How large and complex the reality was" href={S + "Reality-Tier-System-(RTS)"} />
        <Row sym="divergence" title="Divergence" sub="How different it was from ours" href={S + "Reality-Divergence-Scale-(RDS)"} />
        <Row sym="collapse" title="Collapse" sub="How it ended" href={S + "Reality-Collapse-Classification-(RCC)"} />
      </section>
      <section class="alr-box">
        <h2>Writing for the Archive</h2>
        <Row title="Echo entry" sub="Format and example" href={F + "Echo-Entry-Format"} />
        <Row title="Reality report" sub="Format and example" href={F + "Reality-Investigation-Report-Format"} />
        <Row title="Device entry" sub="Format and example" href={F + "Device-Entry-Format"} />
        <Row title="Organization entry" sub="Format and example" href={F + "Organization-Entry-Format"} />
        <Row title="Terms of submission" sub="Read before you send anything" href="/Protocols/Terms-of-Submission" />
      </section>
    </div>
    <section>
      <div class="alr-sec-head"><h2>Rules of some realities</h2></div>
      <div class="alr-cards alr-cards-2">
        <a class="alr-lcard internal" href={S + "Interactions/The-Weight-of-Words"}><strong>The Weight of Words</strong><span>In certain realities, spoken statements can bind the speaker to what they describe.</span></a>
        <a class="alr-lcard internal" href={S + "Interactions/Declarations"}><strong>Declarations</strong><span>Formal statements that intentionally bind the speaker to a condition.</span></a>
      </div>
    </section>
  </div>
)

const DEVICES = [
  ["Echo Scanner Unit", "Finds, analyzes and tracks echoes in the field.", "ECHO-Scanner-Unit.webp", /Echo-Scanner/],
  ["Lastlight Recorder", "Records the final observable state of a collapsing world.", "Lastlight.webp", /Lastlight/],
  ["A.L.I.C.E.", "The handheld that personnel use to share research and reach the records.", "A.L.I.C.E.webp", /A\.L\.I\.C\.E/],
] as const

const Equipment: QuartzComponent = ({ allFiles }) => (
  <div class="alr-list-page">
    <PageHead title="Equipment" sub="Instruments built by the Device Development Bureau for work inside collapsed realities." scene="equipment" action={{ label: "Submit a device", href: "/Submit-Equipment" }} />
    <div class="alr-cards">
      {DEVICES.map(([name, text, img, re]) => {
        const page = allFiles.find((f) => String(f.slug).startsWith("Equipment/") && re.test(String(f.slug)))
        return page ? (
          <a class="alr-lcard alr-lcard-pic internal" href={`/${page.slug}`}>
            <img src={`/Images/${img}`} alt="" loading="lazy" />
            <strong>{name}</strong><span>{text}</span>
          </a>
        ) : null
      })}
    </div>
  </div>
)

export const ALRGuide = (() => Guide) satisfies QuartzComponentConstructor
export const ALREquipment = (() => Equipment) satisfies QuartzComponentConstructor
