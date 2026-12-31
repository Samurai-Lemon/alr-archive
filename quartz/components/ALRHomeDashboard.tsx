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
        <div class="alr-hallow-stripe"></div>
            <div class="alr-osd" aria-hidden="true">
              <span class="alr-osd-tl">PLAY ▶<span class="alr-xmas-only alr-osd-holiday">HOLIDAY SPECIAL</span><span class="alr-hallow-only alr-osd-holiday">MIDNIGHT MOVIE</span></span>
              <span class="alr-osd-tr"><span class="alr-osd-rec"><span class="alr-osd-blink">●</span> REC</span><span class="alr-xmas-hide alr-hallow-hide">CH {activeCycle.padStart(2, "0")}</span><span class="alr-xmas-only">CH 25</span><span class="alr-hallow-only">CH 13</span></span>
              <span class="alr-osd-br">SP <span id="alr-osd-counter">00:00:00</span><span id="alr-osd-date"></span> · CYCLE {activeCycle}</span>
            </div>
        {/* Seasonal art (holiday star, Hallow bats): hidden except on its dates. */}
            <svg
              class="alr-home-hero-svg"
              viewBox="0 0 680 220"
              preserveAspectRatio="xMaxYMid slice"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <g class="alr-hallow-glow" transform="translate(335,27)">
                <ellipse cx="80" cy="160" rx="62" ry="16" class="alr-hallow-glow-fill" opacity="0.12" />
                <use href="#alr-hallow-pumpkin" class="alr-hallow-glow-fill" transform="scale(0.13)" />
              </g>
              <g transform="translate(222,82)"><g class="alr-hallow-bat alr-hallow-bat-b"><use href="#alr-hallow-bat" class="alr-hallow-bat-fill" transform="scale(0.0075)" opacity="0.4" /></g></g>
              <g transform="translate(552,40)"><g class="alr-hallow-bat alr-hallow-bat-c"><use href="#alr-hallow-bat" class="alr-hallow-bat-fill" transform="scale(0.0095)" opacity="0.45" /></g></g>
              <g transform="translate(592,102)"><g class="alr-hallow-bat alr-hallow-bat-e"><use href="#alr-hallow-bat" class="alr-hallow-bat-fill" transform="scale(0.0068)" opacity="0.4" /></g></g>
              <g transform="translate(630,50)"><g class="alr-hallow-bat alr-hallow-bat-d"><use href="#alr-hallow-bat" class="alr-hallow-bat-fill" transform="scale(0.0105)" opacity="0.45" /></g></g>

              <g class="alr-xmas-tree" transform="translate(470, 40) scale(0.36)">
                <path class="alr-xmas-star" opacity="0.6" transform="translate(249,-52) scale(2.6)" d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" />
              </g>
              <g class="alr-home-hero-logo-wrap" transform="translate(470, 40) scale(0.36)" opacity="0.07">
                <path
                  class="alr-home-hero-logo"
                  d="M 531.0 468.5 L 384.0 467.5 L 283.0 400.5 L 271.0 403.5 L 184.0 463.5 L 172.0 468.5 L 26.0 468.5 L 14.5 461.0 L 11.5 454.0 L 14.5 439.0 L 250.5 39.0 L 269.0 13.5 L 285.0 11.5 L 298.5 24.0 L 542.5 438.0 L 545.5 446.0 L 544.5 458.0 L 531.0 468.5 Z M 448.5 429.0 L 480.0 428.5 L 484.5 425.0 L 484.5 419.0 L 287.5 85.0 L 282.0 78.5 L 276.0 78.5 L 77.5 411.0 L 73.5 425.0 L 78.0 428.5 L 96.0 429.5 L 159.0 428.5 L 237.5 376.0 L 237.5 371.0 L 232.0 365.5 L 175.0 328.5 L 170.5 324.0 L 169.5 317.0 L 262.5 155.0 L 271.0 145.5 L 283.0 143.5 L 293.5 151.0 L 389.5 316.0 L 388.5 323.0 L 382.0 329.5 L 325.0 366.5 L 321.5 370.0 L 322.5 377.0 L 395.0 426.5 L 409.0 429.5 L 448.5 429.0 Z M 283.5 345.0 L 332.0 311.5 L 335.5 303.0 L 284.5 217.0 L 276.0 215.5 L 222.5 308.0 L 274.0 344.5 L 283.5 345.0 Z"
                  fill="#cc785c"
                  fill-rule="evenodd"
                />
              </g>
            </svg>
        <div class="alr-hero2-in">
          <h1 class="alr-home-hero-title alr-glitch">What's Unwritten<br />is not empty.</h1>
          <p>Fragments persist when a reality collapses. The Archive documents what remains.</p>
          <div class="alr-hero2-btns">
            <a href="/Index/ECHO-Registry" class="alr-btn alr-btn-pri">Browse echoes</a>
            <a href="/Guide" class="alr-btn">New here? Start with the guide</a>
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