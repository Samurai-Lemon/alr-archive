import { ADS_APPROVED } from "../util/ads"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Icon, Stability } from "./ALRIcon"
import { NoSignal, Seal, Sym } from "./ALRArt"
import { CLASS_PLURALS, EchoEntry, getEchoes, getRealities } from "../util/alrEntries"

// Echoes shown on the home page, in this order. Change the IDs to feature different ones.
const FEATURED = ["ECHO-003", "ECHO-002", "ECHO-006", "ECHO-005"]

const EchoCard = ({ e }: { e: EchoEntry }) => (
  <a class="alr-ecard internal" href={e.href}>
    <span class="alr-ecard-img">
      {e.image ? <img src={e.image} alt="" loading="lazy" /> : <NoSignal big />}
      <span class="alr-fileno">{e.id}</span>
    </span>
    <span class="alr-ecard-body">
      <strong>{e.name}</strong>
      <span class="alr-story">{e.description}</span>
      <span class="alr-ecard-meta">
        {e.className}
        <Stability esc={e.esc} label={e.stability} />
      </span>
    </span>
  </a>
)

const ALRHomeDashboard: QuartzComponent = ({ allFiles, ctx }: QuartzComponentProps) => {
  const activeCycle = "7"
  const echoes = getEchoes(allFiles, ctx?.allSlugs as any)
  const realities = getRealities(allFiles, echoes)
  const byId = (id: string) => echoes.find((e) => e.id === id)
  const featured = FEATURED.map(byId).filter((e): e is EchoEntry => !!e)

  const classes = CLASS_PLURALS.map(([ec, name]) => ({ ec, name, count: echoes.filter((e) => e.ec === ec).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)

  const notices = [
    { echo: byId("ECHO-003"), sev: "s4", text: "Nightmare Stalker is due for review", sub: "Terminal, Archive Operations" },
    { echo: byId("ECHO-031"), sev: "s3", text: "Those Who Sleep may be reclassified", sub: "Fractured, Echo Research Division" },
  ]

  // Field notes from Archive personnel — some drawn from existing entry documentation,
  // some newly logged for echoes that didn't have a note yet. Rotates client-side, same
  // pattern as the featured-echo rotation below.
  const dispatchQuotes = [
    { text: "The oldest entry in the catalog. Classification framework formally flagged as potentially inapplicable.", attr: "M. Voss, Archive Operations" },
    { text: "I have worked inside this structure longer than anywhere else. It feels like it has been waiting.", attr: "E. Maren, Reality Investigation" },
    { text: "The composition changes between manifestations, but the character of suffering it depicts never does.", attr: "N. Ossic, Echo Research" },
    { text: "Reclassification under review — manifestation pattern shows increased frequency this cycle.", attr: "J. Calloway, Reality Investigation" },
    { text: "They arrange themselves around whoever is filing, not whoever asked them to. I still don't know how they decide.", attr: "L. Dray, Archive Operations" },
    { text: "You feel it before you see it in the dream. That's the part nobody warns new investigators about.", attr: "V. Arend, Echo Research" },
    { text: "The file insists 'comfortable' is the correct word for the first phase. The recording equipment has failed on every attempt to document what comes after.", attr: "K. Albrecht, Device Development" },
    { text: "The receptionist's desk is always empty. I have started to find that worse than if someone were sitting at it.", attr: "J. Calloway, Reality Investigation" },
    { text: "R-031's collapse field keeps producing them. We stopped counting after the fourth recovery site.", attr: "E. Maren, Reality Investigation" },
  ]

  return (
    <div class="alr-home">
      {/* ── HERO ── */}
      <section class="alr-home-hero-wrap alr-hero2">
        <img class="alr-hero2-img" src="/static/site/banner-home.jpg" alt="" width={2160} height={840} />
        <div class="alr-hero2-shade" aria-hidden="true"></div>
        <div class="alr-hero2-glow" aria-hidden="true"></div>
            <div class="alr-osd" aria-hidden="true">
              <span class="alr-osd-tl">PLAY ▶<span id="alr-osd-season"></span></span>
              <span class="alr-osd-tr"><span class="alr-osd-rec"><span class="alr-osd-blink">●</span> REC</span><span id="alr-osd-ch">CH {activeCycle.padStart(2, "0")}</span></span>
              <span class="alr-osd-br">SP <span id="alr-osd-counter">00:00:00</span><span id="alr-osd-date"></span> · CYCLE {activeCycle}</span>
            </div>
        <div class="alr-hero2-in">
          <h1 class="alr-home-hero-title alr-glitch">What's Unwritten<br />is not empty.</h1>
          <p>Fragments persist when a reality collapses. The Archive documents what remains.</p>
          <div class="alr-hero2-btns">
            <a href="/Index/ECHO-Registry" class="alr-btn alr-btn-pri">Browse echoes</a>
            <a href="/Map" class="alr-btn"><Icon name="map" size={18} />Connection map</a>
            <a href="/Guide" class="alr-btn" aria-label="New here? Start with the guide">New here?</a>
          </div>
        </div>
      </section>

      {/* ── CLASSES ── */}
      <nav class="alr-shelf" aria-label="Echoes by class">
        {classes.map((c) => (
          <a href={`/Index/ECHO-Registry?class=${c.ec}`}><Sym name={c.ec} />{c.name}<b>{c.count}</b></a>
        ))}
      </nav>

      {/* ── ECHOES ── */}
      <section>
        <div class="alr-sec-head">
          <h2>Echoes</h2>
          <a href="/Index/ECHO-Registry" class="internal">View all {echoes.length}</a>
        </div>
        <div class="alr-ecards">{featured.map((e) => <EchoCard e={e} />)}</div>
      </section>

      {/* ── REALITIES + NOTICES ── */}
      <div class="alr-pair">
        <section class="alr-box">
          <h2>Reality investigations</h2>
          {realities.slice(0, 3).map((r) => (
            <a class="alr-box-row internal" href={r.href}>
              <span class="alr-osd-num">{r.id}</span>
              <span class="alr-box-main">
                <strong>{r.collapse}</strong>
                <span>{r.echo ? `Source of ${r.echo.name}` : "Investigation report"}</span>
              </span>
              <Icon name="arrow" size={16} />
            </a>
          ))}
        </section>
        <section class="alr-box">
          <h2>Archive notices</h2>
          {notices.map((n) => (
            <a class="alr-box-row internal" href={n.echo?.href ?? "/Index/ECHO-Registry"}>
              <span class={`alr-sig alr-sig-lg alr-sig-${n.sev}`} aria-hidden="true"></span>
              <span class="alr-box-main">
                <strong>{n.text}</strong>
                <span>{n.sub}</span>
              </span>
              <Icon name="arrow" size={16} />
            </a>
          ))}
        </section>
      </div>

      {/* ── DIRECTOR'S LOG + FIELD NOTE ── */}
      <div class="alr-pair alr-pair-wide">
        <section class="alr-log">
          <Seal cls="alr-log-seal" />
          <h2>From the Office of the Director, Cycle {activeCycle}</h2>
          <p class="alr-log-lead">
            Confirmation is slow work. Every entry in this catalog survived a process built specifically to reject
            anything that could be explained another way.
          </p>
          <details>
            <summary>Read the full log</summary>
            <p>
              Seven cycles into sustained operation, the Archive holds {echoes.length} confirmed Echoes and {realities.length} fully
              investigated realities: modest totals against the scale of what the Unwritten has produced, and a number I
              do not expect to grow quickly.
            </p>
                <p>
                  This cycle's correspondence has been dominated by ECHO-003. The entity has held a stable classification since its
                  filing, paired from the beginning with ECHO-002 as a linked entry, and its scheduled S4 review is now the
                  most-discussed item on the Directorate's desk. Reviews of this kind are not procedural formalities. An S4
                  reclassification changes who is permitted near an anomaly, how it is documented, and in several cases, whether
                  documentation continues at all. I have read every field note submitted on ECHO-003 this cycle. I do not have
                  anything reassuring to add to them.
                </p>
                <p>
                  R-031's collapse field continues to produce recoverable material well past the point Reality Investigation
                  projected it would go quiet. The Still Ones are the fourth class of remnant catalogued from that site alone.
                  Whatever the reality was before it ended, it does not appear to be finished ending.
                </p>
                <p>
                  Elsewhere, R-019's field documentation closed out clean and was transferred to Archive Operations without
                  incident — the kind of entry that does not generate discussion, and is exactly as valuable to this catalog as
                  the ones that do.
                </p>
                <p>
                  None of this is offered as reassurance. The Archive does not exist to reassure anyone, including the people
                  who staff it. It exists so that what has been observed is not lost twice — once to whatever ended it, and
                  again to the absence of a record. That is the whole of the mandate, and it has not changed since Cycle 1.
                </p>
                <div class="alr-directorlog-sig">— Office of the Director</div>
          </details>
        </section>
        <figure class="alr-note">
          <blockquote id="alr-home-dispatch-quote">{dispatchQuotes[0].text}</blockquote>
          <figcaption id="alr-home-dispatch-attr">{dispatchQuotes[0].attr}</figcaption>
            <script dangerouslySetInnerHTML={{ __html: `
(function() {
  var quotes = ${JSON.stringify(dispatchQuotes)};
  var current = -1;

  function showQuote(idx) {
    var q = quotes[idx];
    var quoteEl = document.getElementById('alr-home-dispatch-quote');
    var attrEl = document.getElementById('alr-home-dispatch-attr');
    if (!q || !quoteEl || !attrEl) return;
    quoteEl.textContent = q.text;
    attrEl.textContent = q.attr;
  }

  function next() {
    current = (current + 1) % quotes.length;
    showQuote(current);
  }

  function init() {
    current = Math.floor(Math.random() * quotes.length);
    showQuote(current);
    if (!window.__alrNoteTimer) window.__alrNoteTimer = setInterval(next, 20000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  document.addEventListener('nav', function() {
    if (window.location.pathname === '/' || window.location.pathname === '') {
      current = Math.floor(Math.random() * quotes.length);
      showQuote(current);
    }
  });
})();
            ` }} />
        </figure>
      </div>

      {/* ── SPONSORED (filled by ALRSponsorSlot's script) ── */}
      {ADS_APPROVED && (
          <div class="alr-home-ad-wrap alr-home-ad2">
            <div class="alr-home-ad-head">
              <span class="alr-home-ad-label">Sponsored • External Signal</span>
            </div>
            <div class="alr-home-ad-box">
              <ins
                class="adsbygoogle"
                style="display:inline-block;width:300px;height:250px"
                data-ad-client="ca-pub-1009528022941792"
                data-ad-slot="6380168218"
              ></ins>
            </div>
      </div>
      )}

      {/* Tape counter and date in the hero: the visitor's own clock. */}
      <script dangerouslySetInnerHTML={{ __html: `
(function() {
  if (window.__alrHeroClock) return;
  window.__alrHeroClock = true;
  function p(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var el = document.getElementById('alr-osd-counter');
    if (!el) return;
    var d = new Date();
    el.textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  setInterval(tick, 1000);
  document.addEventListener('nav', tick);
  tick();
})();
      ` }} />
    </div>
  )
}

ALRHomeDashboard.displayName = "ALRHomeDashboard"
export default (() => ALRHomeDashboard) satisfies QuartzComponentConstructor