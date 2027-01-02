import { ALR_LOGO_PATH } from "./broadcast/art"
import { BandArt, Scene } from "./ALRArt"

// Line icons used by the menus and buttons. All 24px, drawn in the current text color.
const PATHS: Record<string, any> = {
  home: <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  echoes: <path d="M2 12h3l2-6 4 12 3-9 2 3h6" />,
  realities: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  stories: <><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><circle cx="8" cy="11" r="1.9" /><circle cx="16" cy="11" r="1.9" /><path d="M9.9 11h4.2M7 19l1.4-3h7.2L17 19" /></>,
  initiative: <path d="M3 10l9-6 9 6M6 10v8M10 10v8M14 10v8M18 10v8M3 20h18" />,
  guide: <path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12" />,
  equipment: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M9 17h6" /></>,
  map: <><circle cx="12" cy="12" r="3" /><circle cx="5" cy="5" r="2" /><circle cx="19" cy="6" r="2" /><circle cx="6" cy="19" r="2" /><path d="M6.5 6.5l3.3 3.3M17.4 7.4l-3.1 2.6M7.3 17.5l2.6-3.2" /></>,
  votes: <path d="M12 4l7 8h-4v8H9v-8H5z" />,
  newsletter: <path d="M3 6h18v13H3zM3 7l9 7 9-7" />,
  apps: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  mods: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />,
  grading: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 10l3 2.5L7 15M12.5 15H17" /></>,
  shop: <path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.4-4.4" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></>,
  chevron: <path d="M9 6l6 6-6 6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  download: <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
  check: <path d="M5 12l5 5L20 7" />,
}

export const Icon = ({ name, size = 18 }: { name: string; size?: number }) => (
  <svg class="alr-ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {PATHS[name]}
  </svg>
)

export const Logo = ({ size = 24, cls = "" }: { size?: number; cls?: string }) => (
  <svg class={`alr-logo ${cls}`} width={size} height={size} viewBox="0 0 560 480" aria-hidden="true">
    <path d={ALR_LOGO_PATH} fill-rule="evenodd" fill="currentColor" />
  </svg>
)

// Page heading: title, one line underneath, and an optional button on the right. With a scene it
// sits on that section's banner; without one it is plain.
export const PageHead = ({ title, sub, action, crumbs, scene, pics }: { title: string; sub?: string; action?: { label: string; href: string }; crumbs?: { label: string; href: string }[]; scene?: Scene; pics?: string[] }) => (
  <div class={`alr-ph${scene ? " alr-band" : ""}`}>
    {scene ? <BandArt scene={scene} pics={pics} /> : null}
    {crumbs ? <Crumbs items={crumbs} /> : null}
    <div class="alr-ph-row">
      <div class="alr-ph-text">
        <h1 class="alr-ph-title">{title}</h1>
        {sub ? <p class="alr-ph-sub">{sub}</p> : null}
      </div>
      {action ? <a href={action.href} class="internal alr-btn">{action.label}</a> : null}
    </div>
  </div>
)

export const Crumbs = ({ items }: { items: { label: string; href?: string }[] }) => (
  <nav class="alr-crumbs" aria-label="Breadcrumb">
    {items.map((c, i) => (
      <>
        {i > 0 ? <span aria-hidden="true">/</span> : null}
        {c.href ? <a href={c.href} class="internal">{c.label}</a> : <span>{c.label}</span>}
      </>
    ))}
  </nav>
)

// "Terminal" with its signal bars.
export const Stability = ({ esc, label }: { esc: string; label: string }) =>
  esc ? (
    <span class="alr-stab">
      <span class={`alr-sig alr-sig-${esc.toLowerCase()}`} aria-hidden="true"></span>
      {label}
    </span>
  ) : null
