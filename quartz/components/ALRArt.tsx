import { ALR_LOGO_PATH } from "./broadcast/art"

// Drawn pieces shared across the site: the picture behind page headings, and the block symbols
// used in the menu, filters and lists. Styles are in styles/art.scss.

// ─── Banners ──────────────────────────────────────────────
// Each section has a picture (static/site/banner-*.jpg), a channel number and the part of the
// picture to keep in view. Echo photos are only used where the page is about echoes, so "echoes"
// takes its pictures from the page. "plain" shows the logo.
const SCENES = {
  echoes: { ch: "01" },
  realities: { ch: "02", img: "realities", at: "50% 50%" },
  initiative: { ch: "03", img: "initiative", at: "50% 60%" },
  guide: { ch: "04", img: "guide", at: "50% 45%" },
  equipment: { ch: "05", img: "equipment", at: "50% 60%" },
  apps: { ch: "06", img: "apps", at: "50% 45%" },
  stories: { ch: "07", img: "stories", at: "50% 50%" },
  mods: { ch: "08", img: "mods", at: "50% 62%" },
  submit: { ch: "09", img: "submit", at: "50% 30%" },
  shop: { ch: "10", img: "shop", at: "50% 70%" },
  plain: { ch: "11" },
  grading: { ch: "12", img: "grading", at: "50% 50%" },
  votes: { ch: "15" },
  newsletter: { ch: "16", img: "newsletter", at: "50% 55%" },
} as const
export type Scene = keyof typeof SCENES

// The scene for a reading page, from its folder.
export const sceneFor = (slug: string): Scene =>
  (({
    Foundations: "initiative",
    Systems: "guide",
    "Archive-Documentation-Format": "submit",
    Equipment: "equipment",
    "Reality-Reports": "realities",
  }) as Record<string, Scene>)[slug.split("/")[0]] ?? "plain"

// Goes first inside an element with the class "alr-band".
export const BandArt = ({ scene, pics }: { scene: Scene; pics?: string[] }) => {
  const s: { ch: string; img?: string; at?: string } = SCENES[scene]
  return (
    <div class="alr-band-pic" aria-hidden="true">
      {pics?.length ? (
        <span class="alr-band-strip">{pics.map((src) => <img src={src} alt="" />)}</span>
      ) : s.img ? (
        <img src={`/static/site/banner-${s.img}.jpg`} alt="" style={`object-position: ${s.at}`} />
      ) : (
        <Seal />
      )}
      <i>PLAY ▶</i>
      <b>CH {s.ch}</b>
    </div>
  )
}

export const Seal = ({ cls }: { cls?: string }) => (
  <svg class={cls} viewBox="0 0 560 480" aria-hidden="true">
    <path d={ALR_LOGO_PATH} fill-rule="evenodd" fill="currentColor" />
  </svg>
)

// Shown where an echo has no photo.
export const NoSignal = ({ big = false }: { big?: boolean }) => (
  <span class={`alr-nosig${big ? " alr-nosig-big" : ""}`}>{big ? "NO SIGNAL" : <>NO<br />SIGNAL</>}</span>
)

// ─── Block symbols ────────────────────────────────────────
// Small versions of the drawings on the classification pages. A block is [x, y, width, height, opacity].
type Block = [number, number, number, number, number?]
const blocks = (...list: Block[]) => list.map(([x, y, w, h, o]) => <rect x={x} y={y} width={w} height={h} rx="4" opacity={o} />)
const SYMBOLS: Record<string, any> = {
  ENT: blocks([21, 0, 24, 24], [7, 31, 52, 35]),
  OBJ: <>{blocks([0, 0, 66, 17])}<path fill-rule="evenodd" d="M8 24h50v38a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4zM24 32a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h18a3 3 0 0 0 3-3v-2a3 3 0 0 0-3-3z" /></>,
  LOC: blocks([0, 0, 66, 16], [0, 23, 16, 43], [50, 23, 16, 43], [23, 23, 20, 43, 0.2]),
  EVT: blocks([24, 0, 18, 66], [0, 52, 18, 14, 0.25], [48, 52, 18, 14, 0.25]),
  PHN: <>{blocks([24, 24, 18, 18])}<path fill="none" stroke="currentColor" stroke-width="6" opacity=".5" d="M15 15h36v36H15z" /><path fill="none" stroke="currentColor" stroke-width="6" opacity=".22" d="M3 3h60v60H3z" /></>,
  stability: blocks([0, 46, 13, 20], [18, 31, 13, 35], [36, 16, 13, 50, 0.25], [54, 0, 13, 66, 0.25]),
  tier: blocks([25, 2, 16, 16], [13, 26, 40, 16], [0, 50, 66, 16]),
  divergence: blocks([0, 4, 28, 24, 0.25], [38, 4, 28, 24, 0.25], [0, 38, 28, 24], [34, 30, 28, 24]),
  collapse: blocks([0, 0, 28, 28], [38, 8, 28, 28, 0.55], [8, 44, 24, 22, 0.3], [46, 50, 18, 16, 0.18]),
  document: <path fill-rule="evenodd" d="M10 0h32l16 16v46a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V4a4 4 0 0 1 2-4zM20 28v6h26v-6zM20 44v6h18v-6z" />,
}
export const Sym = ({ name }: { name: string }) =>
  SYMBOLS[name] ? <svg class="alr-sym" viewBox="0 0 66 66" fill="currentColor" aria-hidden="true">{SYMBOLS[name]}</svg> : null

// How each kind of collapse looks on a monitor: stops, runs down, or spikes.
const TRACES: Record<string, string> = {
  Silent: "M0 30h16l5-14 6 26 6-19 5 7h22l4-9 5 15 4-6h207",
  Systemic: "M0 30h12l5-22 7 42 7-30 6 10h16l5-17 7 32 6-24 5 9h20l5-12 6 22 5-10h26l4-7 5 13 4-6h30l3-3 3 6 3-3h100",
  Catastrophic: "M0 30h80l6-6 5 10 5-4h10l7-28 10 56 9-50 9 42 7-28 6 14 5-6h121",
}
export const Trace = ({ name }: { name: string }) => (
  <svg class="alr-trace" viewBox="0 0 280 60" preserveAspectRatio="none" aria-hidden="true"><path d={TRACES[name]} /></svg>
)
