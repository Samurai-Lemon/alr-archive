import { QuartzComponent, QuartzComponentConstructor } from "./types"
import { Icon, PageHead } from "./ALRIcon"

// The Apps page. To add an app or a new version, edit APPS. `downloads` left empty shows the
// `soon` label instead of buttons.
// A.L.I.C.E. isn't public, so it isn't listed. G.R.A.C.E. is also offered on the Label Creator page.
type App = {
  id: string
  name: string
  long: string
  text: string
  points: string[]
  shot: string
  shotAlt: string
  downloads: { label: string; href: string }[]
  soon?: string
  note: string
}

const GRACE = "https://github.com/Samurai-Lemon/alr-grading-app/releases/latest/download/"

const APPS: App[] = [
  {
    id: "mira",
    name: "M.I.R.A.",
    long: "Mirrored Image Relay for Archivists",
    text: "A blocky avatar that copies your face through the webcam, and shows up in Discord or OBS as its own camera.",
    points: ["Wear any skin or cape: drop in the PNG", "Follows your head, blinks and mouth, and your arms if you want", "Everything runs on your computer. No account."],
    shot: "/static/apps/mira.jpg",
    shotAlt: "The M.I.R.A. window with a blocky avatar in a rust jacket",
    // "latest" always points at the newest release, so this link never needs changing.
    downloads: [{ label: "Download for Windows", href: "https://github.com/Samurai-Lemon/alr-echo-releases/releases/latest/download/MIRA-windows-setup.exe" }],
    note: "For Windows, about 23 MB. Updates itself.",
  },
  {
    id: "grace",
    name: "G.R.A.C.E.",
    long: "Grading Registry for Archived Card Evaluation",
    text: "Pre-grade your cards from a photo, and make print-ready ALR labels for the ones you slab.",
    points: ["Estimates what PSA, TAG, Beckett and CGC would likely give", "Makes labels at exact slab size, ready for Cricut", "Works offline and saves into a folder you choose"],
    shot: "/static/apps/grace.jpg",
    shotAlt: "The G.R.A.C.E. window with a grading label in the Label Creator",
    downloads: [
      { label: "Windows", href: GRACE + "GRACE-windows-setup.exe" },
      { label: "Mac (Apple silicon)", href: GRACE + "GRACE-mac-apple-silicon.dmg" },
      { label: "Mac (Intel)", href: GRACE + "GRACE-mac-intel.dmg" },
    ],
    note: "For Windows and Mac, about 13 MB. Estimates only: not affiliated with PSA, TAG, Beckett or CGC.",
  },
  {
    id: "tessa",
    name: "T.E.S.S.A.",
    long: "Tabletop Encounter, Story and Session Assistant",
    text: "D&D tools for the whole table, whether you run the game or play in it.",
    points: ["Character builder, sheets and 3D dice", "Combat tracker, bestiary, maps with fog, and music", "Players join from their phones"],
    shot: "/static/apps/tessa.jpg",
    shotAlt: "The T.E.S.S.A. start screen asking who is at the table",
    // Its releases are in a private repo, so visitors can't download them yet. Once there is a
    // public one, add Windows / Mac Apple silicon / Mac Intel links here.
    downloads: [],
    soon: "Download coming soon",
    note: "For Windows and Mac.",
  },
  {
    id: "studio",
    name: "ALR Studio",
    long: "Scenes, streaming and recording",
    text: "Set up scenes, mix your sound, then stream or record. Works with M.I.R.A. and T.E.S.S.A.",
    points: ["Streams to several places at once", "Horizontal and vertical layouts for every scene", "Records to MP4 or WebM"],
    shot: "/static/apps/studio.jpg",
    shotAlt: "The ALR Studio window with an empty scene",
    downloads: [],
    soon: "In development",
    note: "No download yet.",
  },
]

const ALRApps: QuartzComponent = () => (
  <div class="alr-list-page alr-apps">
    <PageHead title="Apps" sub="Desktop tools from the ALR Initiative. Free to download." />
    <div class="alr-apps-list">
      {APPS.map((a) => (
        <article class="alr-app" id={a.id}>
          <div class="alr-app-shot"><img src={a.shot} alt={a.shotAlt} width={1280} height={800} loading="lazy" /></div>
          <div class="alr-app-body">
            <div class="alr-app-name">
              <img src={`/static/apps/${a.id}-icon.png`} alt="" width={60} height={60} />
              <div><h2>{a.name}</h2><span>{a.long}</span></div>
            </div>
            <p>{a.text}</p>
            <ul>{a.points.map((p) => <li><Icon name="check" size={16} />{p}</li>)}</ul>
            <div class="alr-app-btns">
              {a.downloads.length ? a.downloads.map((d, i) => (
                <a class={`alr-btn${i ? "" : " alr-btn-pri"}`} href={d.href} rel="noopener"><Icon name="download" size={17} />{d.label}</a>
              )) : <span class="alr-app-soon">{a.soon}</span>}
            </div>
            <small>{a.note}</small>
          </div>
        </article>
      ))}
    </div>

    <section>
      <div class="alr-sec-head"><h2>The first time you open one</h2></div>
      <p class="alr-apps-lead">The apps aren't code-signed yet, so your computer asks once before it opens them.</p>
      <div class="alr-cards alr-cards-2">
        <div class="alr-steps">
          <h3>Windows</h3>
          <ol><li>Open the installer.</li><li>Choose <strong>More info</strong>.</li><li>Choose <strong>Run anyway</strong>.</li></ol>
        </div>
        <div class="alr-steps">
          <h3>Mac</h3>
          <ol><li>Drag the app into Applications and open it.</li><li>Choose <strong>Done</strong> on the warning.</li><li>Go to System Settings, then Privacy &amp; Security, and choose <strong>Open Anyway</strong>.</li></ol>
        </div>
      </div>
    </section>

    <p class="alr-small">
      M.I.R.A. is not an official Minecraft product and is not approved by or associated with Mojang or Microsoft.
      T.E.S.S.A. includes material from the System Reference Document 5.2, licensed under CC BY 4.0.
    </p>
  </div>
)

ALRApps.displayName = "ALRApps"
export default (() => ALRApps) satisfies QuartzComponentConstructor
