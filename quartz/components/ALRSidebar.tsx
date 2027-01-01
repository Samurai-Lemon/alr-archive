import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Icon } from "./ALRIcon"
import { Sym } from "./ALRArt"
import { CLASS_PLURALS, EchoEntry, getEchoes, getRealities, getStories } from "../util/alrEntries"
import { MANY_IN_MENU, MENU_SHOWS } from "../util/growth"
import { TOP_RATED, VOTES_OPEN } from "../util/votes"

// The main menu. One plain list: the lore sections open in place to show their pages, then the
// tools and downloads. The section holding the current page starts open. On phones the same list
// is the full-screen Menu (opened from ALRMobileNav).
//
// Contracts other components rely on:
//   • every link is an `.alr-sb-item` (ALRTopNav closes the phone menu on click)
//   • the shop price slider keeps #alr-price-slider / -min / -max / -fill / labels (ALRShopScript)

type Item = { name: string; href: string; count?: number; more?: boolean }
type Section = { icon: string; title: string; items: Item[] }

const slugOf = (f: any) => String(f.slug ?? "")
const titleOf = (f: any) => String(f.frontmatter?.title ?? f.slug ?? "")

// "Reality Tier System (RTS)" → "Reality Tier System"
const plain = (t: string) => t.replace(/\s*\([A-Z]+\)\s*$/, "")

// The small screen under the menu. It steps through the echoes that have a photo, and links to the
// one showing. The script is on every page but wires up once; "nav" puts the current echo back
// after a link swaps the page's markup.
const Monitor = ({ echoes }: { echoes: EchoEntry[] }) => {
  const feed = echoes.map((e) => ({ id: e.id, name: e.name, href: e.href, img: e.image, esc: e.esc.toLowerCase(), stability: e.stability }))
  const first = feed.find((e) => e.id === "ECHO-003") ?? feed[0]
  if (!first) return null
  return (
    <>
      <a class="alr-mon" id="alr-mon" href={first.href} data-feed={JSON.stringify(feed)}>
        <span class="alr-mon-tube"><img src={first.img} alt="" loading="lazy" /><i>{first.id}</i></span>
        <span class="alr-mon-name">{first.name}</span>
        <span class="alr-mon-stab"><span class={`alr-sig alr-sig-${first.esc}`} aria-hidden="true"></span><span>{first.stability}</span></span>
      </a>
      <script dangerouslySetInnerHTML={{ __html: `
(function() {
  if (window.__alrMonitorWired) return;
  window.__alrMonitorWired = true;
  var at = -1;
  function show(step) {
    var m = document.getElementById('alr-mon');
    if (!m || m.hasAttribute('data-special')) return; // a holiday broadcast is on (season.inline.ts)
    var feed = JSON.parse(m.dataset.feed);
    if (at < 0) at = feed.findIndex(function(e) { return m.getAttribute('href') === e.href; });
    at = (at + step) % feed.length;
    var e = feed[at];
    function draw() {
      m.setAttribute('href', e.href);
      m.querySelector('img').src = e.img;
      m.querySelector('i').textContent = e.id;
      m.querySelector('.alr-mon-name').textContent = e.name;
      m.querySelector('.alr-sig').className = 'alr-sig alr-sig-' + e.esc;
      m.querySelector('.alr-mon-stab > :last-child').textContent = e.stability;
      m.classList.remove('is-tuning');
      if (step) { void m.offsetWidth; m.classList.add('is-tuning'); }
    }
    if (!step) return draw();
    // Swap once the next photo has arrived, so the screen never goes blank.
    var next = new Image();
    next.onload = draw;
    next.src = e.img;
  }
  document.addEventListener('nav', function() { show(0); });
  setInterval(function() {
    var m = document.getElementById('alr-mon');
    if (!m || !m.offsetParent || document.hidden || m.matches(':hover, :focus')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    show(1);
  }, 7000);
})();
      ` }} />
    </>
  )
}

const ALRSidebar: QuartzComponent = ({ allFiles, fileData, ctx }: QuartzComponentProps) => {
  const here = String(fileData.slug ?? "").replace(/\/index$/, "")
  const files = allFiles ?? []
  const echoes = getEchoes(files, ctx?.allSlugs as any)
  const realities = getRealities(files, echoes)
  const stories = getStories(files, ctx?.allSlugs as any)
  const currentEcho = echoes.find((e) => e.slug === here)

  // Pages under a folder, in the given order first and then A–Z.
  const pages = (prefix: string, order: string[] = [], skip = ""): Item[] => {
    const rank = (f: any) => {
      const i = order.findIndex((o) => slugOf(f) === prefix + o)
      return i === -1 ? 99 : i
    }
    return files
      .filter((f) => slugOf(f).startsWith(prefix) && slugOf(f) !== prefix + "index" && !(skip && slugOf(f).startsWith(skip)))
      .sort((a, b) => rank(a) - rank(b) || titleOf(a).localeCompare(titleOf(b)))
      .map((f) => ({ name: plain(titleOf(f)), href: `/${slugOf(f)}` }))
  }

  // A long list is cut to its newest few, plus the page being read, with a link to the rest.
  const trim = (items: Item[], all: string, newestLast = false): Item[] => {
    if (items.length <= MANY_IN_MENU) return items
    const newest = newestLast ? [...items].reverse() : items
    return [...newest.filter((i, n) => n < MENU_SHOWS || isHere(i.href)), { name: "See all", href: all, more: true }]
  }
  const isHere = (href: string) => href.replace(/\/$/, "") === `/${here}`

  const sections: Section[] = [
    {
      icon: "echoes",
      title: "Echoes",
      items: [
        { name: "All echoes", href: "/Index/ECHO-Registry", count: echoes.length },
        ...CLASS_PLURALS.map(([ec, name]) => ({
          name,
          href: `/Index/ECHO-Registry?class=${ec}`,
          count: echoes.filter((e) => e.ec === ec).length,
        })).filter((i) => i.count > 0),
      ],
    },
    {
      icon: "realities",
      title: "Realities",
      items: [
        { name: "All reports", href: "/Index/Reality-Registry" },
        ...trim(realities.map((r) => ({ name: r.id, href: r.href })), "/Index/Reality-Registry", true),
      ],
    },
    {
      icon: "stories",
      title: "Stories",
      items: [
        { name: "All stories", href: "/Stories/", count: stories.length },
        ...trim(stories.map((s) => ({ name: s.title, href: s.href })), "/Stories/"),
      ],
    },
    {
      icon: "initiative",
      title: "The Initiative",
      items: [
        { name: "Overview", href: "/Foundations/ALR/ALR-Initiative" },
        ...pages("Foundations/ALR/", [], "Foundations/ALR/Active-Personnel/").filter((i) => i.href !== "/Foundations/ALR/ALR-Initiative"),
        ...pages("Foundations/ALR/Active-Personnel/", ["Reality-Investigation-Division", "Echo-Research-Division", "Archive-Operations", "Device-Development-Bureau"]),
        ...pages("Foundations/Opposition/"),
      ],
    },
    {
      icon: "guide",
      title: "Guide",
      items: [
        { name: "Start here", href: "/Guide" },
        ...pages(
          "Systems/",
          ["The-Unwritten", "Echo-Classification-(EC)", "Echo-Stability-Classification-(ESC)", "Reality-Tier-System-(RTS)", "Reality-Divergence-Scale-(RDS)", "Reality-Collapse-Classification-(RCC)"],
          "Systems/Interactions/",
        ),
        ...pages("Systems/Interactions/", ["The-Weight-of-Words"]),
        ...pages("Archive-Documentation-Format/", ["Echo-Entry-Format", "Reality-Investigation-Report-Format"]),
      ],
    },
    {
      icon: "equipment",
      title: "Equipment",
      items: [{ name: "All equipment", href: "/Equipment/" }, ...trim(pages("Equipment/", ["Echo-Scanner-Unit", "Lastlight-Recorder"]), "/Equipment/")],
    },
  ]

  const tools = [
    { icon: "map", name: "Connection map", href: "/Map", on: here === "Map" },
    ...(VOTES_OPEN ? [{ icon: "votes", name: "Top rated", href: `/${TOP_RATED}`, on: here === TOP_RATED }] : []),
    { icon: "apps", name: "Apps", href: "/Apps", on: here === "Apps" },
    { icon: "mods", name: "Mods", href: "/Mods/", on: here === "Mods" || here.startsWith("Mods/") },
    { icon: "grading", name: "Card grading", href: "/label-creator", on: here === "label-creator" || here === "cert" },
    { icon: "shop", name: "Shop", href: "/Shop", on: here === "Shop" },
  ]

  const isOpen = (s: Section) => s.items.some((i) => isHere(i.href)) || (s.title === "Echoes" && !!currentEcho)
  // An echo entry has no line of its own here, so its class is marked instead.
  const isActive = (i: Item) => (isHere(i.href) && !i.more) || (!!currentEcho && i.href.endsWith(`?class=${currentEcho.ec}`))

  const Top = ({ icon, name, href, on }: { icon: string; name: string; href: string; on: boolean }) => (
    <a href={href} class={`alr-sb-item alr-sb-top${on ? " active" : ""}`} aria-current={on ? "page" : undefined}>
      <Icon name={icon} />
      <span class="alr-sb-text">{name}</span>
    </a>
  )

  return (
    <nav class="alr-sidebar-wrapper alr-tree" id="alr-sidebar-wrapper" aria-label="Main menu">
      <Top icon="home" name="Home" href="/" on={here === "index" || here === ""} />

      {sections.map((s) => (
        <details class="alr-tree-group" open={isOpen(s) || undefined}>
          <summary class="alr-sb-top">
            <Icon name={s.icon} />
            <span class="alr-sb-text">{s.title}</span>
            <span class="alr-tree-chev"><Icon name="chevron" size={14} /></span>
          </summary>
          <div class="alr-tree-kids">
            {s.items.map((i) => (
              <a
                href={i.href}
                class={`alr-sb-item${isActive(i) ? " active" : ""}${/^R-\d+$/.test(i.name) ? " alr-sb-screen" : ""}`}
                aria-current={isHere(i.href) && !i.more ? "page" : undefined}
                data-class={i.href.includes("?class=") ? i.href.split("=")[1] : i.href === "/Index/ECHO-Registry" ? "all" : undefined}
              >
                {i.href.includes("?class=") ? <Sym name={i.href.split("=")[1]} /> : null}
                <span class="alr-sb-text">{i.name}</span>
                {i.count !== undefined ? <span class="alr-sb-tag">{i.count}</span> : null}
              </a>
            ))}
          </div>
        </details>
      ))}

      <hr class="alr-tree-rule" />
      {tools.map((t) => <Top {...t} />)}

      {here === "Shop" ? (
        <div class="alr-sb-price">
          <div class="alr-sb-price-title">Price</div>
          <div class="alr-sb-price-slider" id="alr-price-slider" data-max="100">
            <div class="alr-sb-price-values">
              <span id="alr-price-min-label">$0</span>
              <span id="alr-price-max-label">$100+</span>
            </div>
            <div class="alr-sb-price-track-wrap">
              <div class="alr-sb-price-track"></div>
              <div class="alr-sb-price-fill" id="alr-price-fill"></div>
              <input type="range" class="alr-sb-price-input" id="alr-price-min" min="0" max="100" step="5" value="0" aria-label="Minimum price" />
              <input type="range" class="alr-sb-price-input" id="alr-price-max" min="0" max="100" step="5" value="100" aria-label="Maximum price" />
            </div>
          </div>
        </div>
      ) : null}

      <Monitor echoes={echoes.filter((e) => e.image)} />

      {/* Phones only: the top bar's two buttons live here instead. */}
      <div class="alr-tree-phone">
        <a href="/Account" class="alr-sb-item alr-btn">Account</a>
        <a href="/Submit-Echo" class="alr-sb-item alr-btn alr-btn-pri">Submit an entry</a>
      </div>
    </nav>
  )
}

ALRSidebar.displayName = "ALRSidebar"
export default (() => ALRSidebar) satisfies QuartzComponentConstructor
