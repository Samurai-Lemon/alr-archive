import { QuartzComponent, QuartzComponentConstructor } from "./types"
import { Logo } from "./ALRIcon"
import { getMap, MapLine, MapNode } from "../util/alrMap"
import { MANY_POINTS } from "../util/growth"
// @ts-ignore
import script from "./scripts/map.inline"
// @ts-ignore
import bigScript from "./scripts/mapbig.inline"
import { ALR_LOGO_PATH } from "./broadcast/art"

// /Map: every echo, reality, device and division, and what joins them. The points come from
// util/alrMap.ts; scripts/map.inline.ts draws the lines and fills in the panel. With hundreds of
// points ManyPoints takes over, drawn by scripts/mapbig.inline.ts.

// Block symbols for the divisions, on the same 66 grid as the ones in ALRArt.
const EMBLEMS: Record<string, [number, number, number, number, number?][]> = {
  "Reality-Investigation-Division": [[0, 0, 20, 8], [0, 0, 8, 20], [46, 0, 20, 8], [58, 0, 8, 20], [0, 58, 20, 8], [0, 46, 8, 20], [46, 58, 20, 8], [58, 46, 8, 20], [24, 24, 18, 18]],
  "Echo-Research-Division": [[0, 26, 10, 14], [14, 14, 10, 38], [28, 0, 10, 66], [42, 18, 10, 30], [56, 26, 10, 14]],
  "Archive-Operations": [[0, 0, 66, 18], [0, 24, 66, 18, 0.65], [0, 48, 66, 18, 0.4]],
  "Device-Development-Bureau": [[14, 14, 38, 38], [20, 0, 8, 10], [38, 0, 8, 10], [20, 56, 8, 10], [38, 56, 8, 10], [0, 20, 10, 8], [0, 38, 10, 8], [56, 20, 10, 8], [56, 38, 10, 8]],
  "Ordo-Damnatio-Memoriae": [[0, 6, 66, 12], [0, 27, 42, 12], [48, 27, 18, 12, 0.4], [0, 48, 54, 12]],
  // Used by any page without its own.
  group: [[24, 0, 18, 18], [0, 44, 18, 18], [48, 44, 18, 18], [30, 18, 6, 18, 0.6], [9, 32, 48, 6, 0.6]],
  foe: [[0, 6, 66, 12], [0, 27, 42, 12], [0, 48, 54, 12]],
  device: [[12, 0, 42, 66, 0.4], [20, 10, 26, 22], [20, 42, 10, 10], [36, 42, 10, 10]],
  idea: [[27, 0, 12, 12], [27, 54, 12, 12], [0, 27, 12, 12], [54, 27, 12, 12], [21, 21, 24, 24]],
  system: [[0, 46, 12, 20], [18, 32, 12, 34], [36, 16, 12, 50], [54, 0, 12, 66]],
  story: [[0, 4, 30, 54], [36, 4, 30, 54], [30, 10, 6, 54, 0.5]],
}
const Face = ({ n }: { n: MapNode }) =>
  n.kind === "hub" ? <Logo size={46} />
  : !n.img && (EMBLEMS[n.id] ?? EMBLEMS[n.kind]) ? <svg viewBox="0 0 66 66" fill="currentColor" aria-hidden="true">{(EMBLEMS[n.id] ?? EMBLEMS[n.kind]).map(([x, y, w, h, o]) => <rect x={x} y={y} width={w} height={h} opacity={o} />)}</svg>
  : n.kind === "reality" ? <canvas class="alr-map-world" width="60" height="60" aria-hidden="true"></canvas>
  : n.kind === "unfiled" ? <b>?</b>
  : n.img ? <img src={n.img} alt="" /> : <b>{n.id.slice(-3)}</b>

const FILTERS = [["", "Everything"], ["echo", "Echoes"], ["reality", "Realities"], ["device", "Devices"], ["group", "Divisions"], ["system", "Systems"], ["story", "Stories"]]

const KEY = [["story", "Stories"], ["echo", "Echoes"], ["reality", "Realities"], ["unfiled", "Named, but no report"], ["device", "Devices"], ["group", "Divisions"], ["foe", "Opposition"], ["idea", "Ideas"], ["system", "Classification systems"]]

const Tools = () => (
  <div class="alr-map-tools">
    <div role="group" aria-label="Zoom">
      <button type="button" data-zoom="fit" aria-label="Show the whole map" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></svg>
      </button>
      <button type="button" data-zoom="out" aria-label="Zoom out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg></button>
      <button type="button" data-zoom="in" aria-label="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg></button>
    </div>
  </div>
)

const Filter = ({ count }: { count: (kind: string) => number }) => (
  <div class="alr-seg alr-map-filter" role="group" aria-label="Show">
    {FILTERS.filter(([k]) => !k || count(k)).map(([k, label], i) => <button type="button" data-kind={k} class={i ? "" : "on"} aria-pressed={i ? "false" : "true"}>{label}</button>)}
  </div>
)

const ManyPoints = ({ nodes, lines }: { nodes: MapNode[]; lines: MapLine[] }) => {
  const count = (k: string) => nodes.filter((n) => n.kind === k).length
  const points = nodes.map(({ wide: _, tall: __, ...n }) => ({ ...n, mark: n.img || /^(ECHO|R)-\d/.test(n.id) ? undefined : (EMBLEMS[n.id] ?? EMBLEMS[n.kind]) }))
  const data = JSON.stringify({ nodes: points, lines, logo: ALR_LOGO_PATH }).replace(/</g, "\\u003c")
  return (
    <div class="alr-list-page alr-map-page">
      <section class="alr-map alr-map-big" id="alr-map-big" aria-label="Connection map">
        <canvas class="alr-map-lines" aria-hidden="true"></canvas>
        <canvas class="alr-map-lines alr-map-front" aria-hidden="true"></canvas>
        <div class="alr-map-head">
          <div class="alr-map-osd" aria-hidden="true"><span>PLAY ▶</span><b>CH 14</b></div>
          <div class="alr-map-name" role="heading" aria-level={1}>Connection map</div>
        </div>
        <button type="button" class="alr-map-back" hidden>Back to the whole map</button>
        <Tools />
      </section>
      <aside class="alr-map-panel alr-map-side" id="alr-map-panel" aria-live="polite">
        <div class="alr-find">
          <input type="search" placeholder="Find a file" aria-label="Find a file" autocomplete="off" />
          <ul class="alr-map-hits" hidden></ul>
        </div>
        <div class="alr-map-scroll">
          <div class="alr-map-intro">
            <h2>{nodes.length} files, {lines.filter((l) => !l.quiet).length} connections</h2>
            <p>Bigger points are joined to more files. Pick one to see only what it’s joined to, or zoom in to read the names.</p>
            <ul class="alr-map-key">
              {KEY.filter(([k]) => count(k)).map(([k, label]) => <li><i data-kind={k}></i>{label}<b>{count(k)}</b></li>)}
            </ul>
          </div>
          <div class="alr-map-card" hidden></div>
        </div>
      </aside>
      <Filter count={count} />
      <script type="application/json" id="alr-map-big-data" dangerouslySetInnerHTML={{ __html: data }} />
    </div>
  )
}

const Map: QuartzComponent = ({ allFiles, ctx }) => {
  const map = getMap(allFiles, ctx?.allSlugs as any)
  if (map.nodes.length > MANY_POINTS) return <ManyPoints nodes={map.nodes} lines={map.lines} />
  const data = JSON.stringify(map).replace(/</g, "\\u003c")
  const count = (k: string) => map.nodes.filter((n) => n.kind === k).length
  return (
    <div class="alr-list-page alr-map-page" style={`--rows:${map.rows[0]};--t-rows:${map.rows[1]}`}>
      <section class="alr-map" id="alr-map" aria-label="Connection map">
        <canvas class="alr-map-lines" aria-hidden="true"></canvas>
        <div class="alr-map-head">
          <div class="alr-map-osd" aria-hidden="true"><span>PLAY ▶</span><b>CH 14</b></div>
          <div class="alr-map-name" role="heading" aria-level={1}>Connection map</div>
        </div>
        <div class="alr-map-field">
          {map.nodes.map((n) => (
            <a
              class={`alr-map-node k-${n.kind}${n.esc ? ` ${n.esc.toLowerCase()}` : ""}`}
              href={n.href ?? (n.id.startsWith("R") ? "/Submit-Reality" : "/Submit-Echo")}
              data-id={n.id}
              data-router-ignore
              draggable={false}
              style={`--x:${n.wide[0]}%;--y:${n.wide[1]}%;--tx:${n.tall[0]}%;--ty:${n.tall[1]}%`}
            >
              <span class="alr-map-face"><Face n={n} /></span>
              <span class="alr-map-label">{/^(ECHO|R)-\d/.test(n.id) ? <><i>{n.id}</i><span>{n.name}</span></> : <span class="only">{n.name}</span>}</span>
            </a>
          ))}
        </div>
        <Tools />
      </section>
      <aside class="alr-map-panel" id="alr-map-panel" aria-live="polite">
        <div class="alr-map-intro">
          <h2>Pick a point</h2>
          <p>See what it is joined to, and the line in the records that joins them. Scroll or pinch to zoom, and drag to move around.</p>
          <ul class="alr-map-key">
            {KEY.filter(([k]) => count(k)).map(([k, label]) => <li><i class={`k-${k}`}></i>{label}<b>{count(k)}</b></li>)}
          </ul>
        </div>
        <div class="alr-map-card" hidden></div>
      </aside>
      <Filter count={count} />
      <script type="application/json" id="alr-map-data" dangerouslySetInnerHTML={{ __html: data }} />
    </div>
  )
}

Map.afterDOMLoaded = [script, bigScript]
export default (() => Map) satisfies QuartzComponentConstructor
