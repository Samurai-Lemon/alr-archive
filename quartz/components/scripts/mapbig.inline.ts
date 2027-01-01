// The connection map (/Map) once there are too many points to lay out one by one (see ManyPoints in
// ALRMap.tsx). Files sit in clusters by type, drawn on a canvas. Picking one brings it to the middle
// with what it is joined to around it.
import { choices, make } from "./findbar"
import { group, mapLook, MapJoin, MapPoint } from "./maplook"

type Spot = [number, number]
type Point = MapPoint & { mark?: number[][]; x: number; y: number; joins: { to: Point; line: MapJoin }[]; weight: number }
type Cluster = { name: string; x: number; y: number; r: number; points: Point[] }

const GAP = 17.5 // between two points, in the map's own units
const CLOSEST = 11
const INK = "#ede8de"
const TAPE = '"VT323", monospace'

// Where each cluster goes, seen from the Initiative in the middle.
const PLACES: [string, (n: Point) => boolean, number, number][] = [
  ["Stories", (n) => n.kind === "story", -290, -215],
  ["Entities", (n) => n.kind === "echo" && n.type === "Entity", 20, -310],
  ["Locations", (n) => n.kind === "echo" && n.type === "Location", 300, -225],
  ["Phenomena", (n) => n.kind === "echo" && n.type === "Phenomenon", 345, 65],
  ["Realities", (n) => n.kind === "reality", 160, 295],
  ["Objects", (n) => n.kind === "echo" && n.type === "Object", -110, 305],
  ["Devices", (n) => n.kind === "device", -335, 130],
  ["Events", (n) => n.kind === "echo", 420, 320],
  ["No report", (n) => n.kind === "unfiled", -420, 330],
]

// Gives every point its place, and returns the clusters and the size of the whole map.
function arrange(points: Point[]) {
  const left = new Set(points.filter((n) => n.kind !== "hub"))
  const clusters: Cluster[] = PLACES.flatMap(([name, test, x, y]) => {
    const mine = [...left].filter(test).sort((a, b) => b.weight - a.weight || Number(!!b.img) - Number(!!a.img))
    mine.forEach((n) => left.delete(n))
    return mine.length ? [{ name, x, y, points: mine, r: GAP * 0.57 * Math.sqrt(mine.length) + 10 }] : []
  })
  // Divisions, ideas and systems stand in a ring around the Initiative.
  const ring = [...left]
  const wide = Math.max(92, (ring.length * GAP * 1.2) / (Math.PI * 2))
  ring.forEach((n, i) => {
    const a = (i / ring.length) * Math.PI * 2 - Math.PI / 2
    n.x = Math.cos(a) * wide
    n.y = Math.sin(a) * wide * 0.9
  })
  const middle = { x: 0, y: 0, r: wide + 8 }
  // Room for the name under each cluster, which for a small one is wider than the cluster.
  const touching = (a: { x: number; y: number; r: number }, b: typeof a) => {
    const far = Math.hypot(a.x - b.x, a.y - b.y) || 1
    return far < Math.max(a.r, 62) + Math.max(b.r, 62) + 12 + (44 * Math.abs(a.y - b.y)) / far
  }
  const clear = (c: Cluster) => !touching(c, middle) && clusters.every((o) => o === c || !touching(c, o))
  // Spread out until nothing touches, then pull each one back in as far as it goes.
  for (let i = 0; i < 60 && !clusters.every(clear); i++) clusters.forEach((c) => ((c.x *= 1.08), (c.y *= 1.08)))
  for (let i = 0; i < 160; i++)
    for (const c of clusters) {
      const { x, y } = c
      c.x *= 0.985
      c.y *= 0.985
      if (!clear(c)) Object.assign(c, { x, y })
    }
  // Each cluster fills from the middle out, like the seeds of a sunflower, best connected first.
  for (const c of clusters)
    c.points.forEach((n, i) => {
      const r = GAP * 0.57 * Math.sqrt(i + 0.35)
      n.x = c.x + Math.cos(i * 2.39996) * r
      n.y = c.y + Math.sin(i * 2.39996) * r
    })
  const all = [...clusters, middle]
  const x0 = Math.min(...all.map((c) => c.x - Math.max(c.r, 62))) - 14
  const x1 = Math.max(...all.map((c) => c.x + Math.max(c.r, 62))) + 14
  const y0 = Math.min(...all.map((c) => c.y - c.r)) - 62 // the title is up here
  const y1 = Math.max(...all.map((c) => c.y + c.r)) + 58
  for (const p of [...points, ...clusters]) {
    p.x -= x0
    p.y -= y0
  }
  return { clusters, W: x1 - x0, H: y1 - y0 }
}

document.addEventListener("nav", () => {
  const map = document.getElementById("alr-map-big")
  const source = document.getElementById("alr-map-big-data")
  if (!map || !source) return
  const data = JSON.parse(source.textContent!) as { nodes: MapPoint[]; lines: MapJoin[]; logo: string }
  const points = data.nodes.map((n) => ({ ...n, x: 0, y: 0, joins: [], weight: 0 }) as Point)
  const byId = new Map(points.map((n) => [n.id, n]))
  for (const line of data.lines) {
    const a = byId.get(line.a)!, b = byId.get(line.b)!
    a.joins.push({ to: b, line })
    b.joins.push({ to: a, line })
    if (!line.quiet) (a.weight++, b.weight++)
  }
  for (const n of points) n.joins.sort((a, b) => Number(a.line.quiet) - Number(b.line.quiet) || b.to.weight - a.to.weight)
  const { clusters, W, H } = arrange(points)
  const hub = points.find((n) => n.kind === "hub")
  const byWeight = [...points].sort((a, b) => a.weight - b.weight) // the best connected are drawn on top
  const logo = new Path2D(data.logo)

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const season = document.documentElement.dataset.season ?? ""
  const { look, COLORS, rings, sky } = mapLook(season, still)
  const stop = new AbortController()
  const on = (el: EventTarget, type: string, fn: (e: any) => void, more = {}) => el.addEventListener(type, fn, { signal: stop.signal, ...more })

  const [back, front] = map.querySelectorAll<HTMLCanvasElement>("canvas")
  const name = map.querySelector<HTMLElement>(".alr-map-name")!
  const leave = map.querySelector<HTMLButtonElement>(".alr-map-back")!
  const fitButton = map.querySelector<HTMLButtonElement>('[data-zoom="fit"]')!
  const panel = document.getElementById("alr-map-panel")!
  const scroller = panel.querySelector<HTMLElement>(".alr-map-scroll")!
  const intro = panel.querySelector<HTMLElement>(".alr-map-intro")!
  const card = panel.querySelector<HTMLElement>(".alr-map-card")!
  map.querySelector(".alr-map-osd b")!.textContent = look?.channel ?? "CH 14"
  const tint = (n: { kind: string }, a = 1) => `rgba(${COLORS[n.kind] ?? COLORS.system},${a})`
  panel.querySelectorAll<HTMLElement>(".alr-map-key i").forEach((i) => (i.style.background = tint({ kind: i.dataset.kind! })))

  // ─── Where things are ───────────────────────────────────
  let w = 1, h = 1, dpr = 1, fit = 1
  let view = { z: 1, x: 0, y: 0 }
  let picked: Point | undefined
  let hover: Point | undefined
  let kind = ""
  let circle = new Map<Point, Spot>() // the picked point and the ones around it
  let from = new Map<Point, Spot>() // where everything was before the last pick
  let began = -1e9
  const small = () => w < 560

  const home = (n: Point): Spot => [view.x + n.x * fit * view.z, view.y + n.y * fit * view.z]
  const eased = () => 1 - (1 - Math.min(1, (performance.now() - began) / (still ? 1 : 520))) ** 3
  const at = (n: Point, e = eased()): Spot => {
    const to = circle.get(n) ?? home(n)
    const was = from.get(n)
    return was ? [was[0] + (to[0] - was[0]) * e, was[1] + (to[1] - was[1]) * e] : to
  }
  // Keeps the map in its frame; zoomed in, the edge can come a little way in.
  const hold = () => {
    const s = fit * view.z
    const spare = view.z > 1 ? w * 0.35 : 0
    const keep = (v: number, size: number, full: number) => (full <= size ? (size - full) / 2 : Math.min(spare, Math.max(size - full - spare, v)))
    view.x = keep(view.x, w, W * s)
    view.y = keep(view.y, h, H * s)
  }
  const surround = () => {
    circle = new Map()
    if (!picked) return
    // On phones the panel covers the bottom of the screen.
    const tall = small() ? Math.min(h, window.innerHeight * 0.56 - 136) : h
    const cx = w / 2, cy = tall / 2 + (small() ? 16 : 4)
    const near = picked.joins.slice(0, small() ? 6 : 18).map((j) => j.to)
    const two = near.length > 10 // in two rings
    const inner = two ? Math.round(near.length * 0.34) : 0
    const rx = w / 2 - (small() ? 44 : 72), ry = tall / 2 - (small() ? 52 : 104)
    circle.set(picked, [cx, cy])
    near.forEach((n, i) => {
      const inside = i < inner
      const part = inside ? i / inner : (i - inner) / (near.length - inner)
      const far = inside ? 0.52 : two || small() ? 1 : 0.72
      const a = part * Math.PI * 2 - Math.PI / 2 + (inside ? 0.3 : 0)
      circle.set(n, [cx + Math.cos(a) * rx * far, cy + Math.sin(a) * ry * far])
    })
  }

  // ─── Drawing ────────────────────────────────────────────
  // Pictures load the first time they are close enough to see.
  const pictures = new Map<string, HTMLImageElement>()
  const picture = (src: string) => {
    let img = pictures.get(src)
    if (!img) {
      img = new Image()
      img.onload = () => draw()
      img.src = src
      pictures.set(src, img)
    }
    return img.complete && img.naturalWidth ? img : undefined
  }
  const number = (n: Point) => n.id.match(/^(?:ECHO|R)-(\d+)/)?.[1]
  const code = (n: Point) => (number(n) ? n.id : "")

  const face = (g: CanvasRenderingContext2D, n: Point, x: number, y: number, size: number, bright = false) => {
    const filled = n.kind === "hub" || n.kind === "story"
    const box = () => {
      g.beginPath()
      g.roundRect(x - size / 2, y - size / 2, size, size, size * 0.24)
    }
    g.save()
    box()
    g.fillStyle = filled ? tint(n) : "#161211"
    g.fill()
    g.clip()
    const img = n.img && n.kind !== "hub" ? picture(n.img) : undefined
    g.fillStyle = filled ? "#1a1210" : tint(n)
    if (img) {
      const k = Math.max(size / img.naturalWidth, size / img.naturalHeight)
      g.drawImage(img, x - (img.naturalWidth * k) / 2, y - (img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k)
    } else if (n.kind === "hub") {
      const k = (size * 0.62) / 560
      g.translate(x - 280 * k, y - 240 * k)
      g.scale(k, k)
      g.fill(logo, "evenodd")
    } else if (number(n)) {
      g.font = `400 ${size * 0.56}px ${TAPE}`
      g.textAlign = "center"
      g.textBaseline = "middle"
      g.fillText(number(n)!, x, y + size * 0.03)
    } else if (n.mark) {
      const k = (size * 0.5) / 66
      const alpha = g.globalAlpha
      for (const [mx, my, mw, mh, o] of n.mark) {
        g.globalAlpha = alpha * (o ?? 1)
        g.fillRect(x + (mx - 33) * k, y + (my - 33) * k, mw * k, mh * k)
      }
    }
    g.restore()
    box()
    g.lineWidth = bright ? 3 : 2
    g.strokeStyle = bright ? INK : tint(n)
    g.stroke()
  }

  // A name on two lines at most.
  const split = (text: string, most = 17) => {
    const rows = [""]
    for (const word of text.split(" ")) {
      const longer = `${rows[rows.length - 1]} ${word}`.trim()
      if (longer.length > most && rows[rows.length - 1]) rows.push(word)
      else rows[rows.length - 1] = longer
    }
    return rows.length > 2 ? [rows[0], rows[1].slice(0, most - 1) + "…"] : rows
  }

  let time = 0
  const dust = [...Array(90)].map((_, i) => ({ x: (i * 0.618034) % 1, y: (i * 0.754878) % 1, s: 1 + (i % 3), a: 0.08 + ((i * 7) % 10) / 45 }))
  const paintBack = () => {
    const g = back.getContext("2d")!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    for (const d of dust) {
      g.fillStyle = `rgba(255,232,214,${d.a})`
      g.fillRect(Math.round(d.x * w), Math.round(d.y * h), d.s, d.s)
    }
    if (!look) return
    const [x, y] = hub && !picked ? home(hub) : [w / 2, h / 2]
    const z = picked ? 1 : view.z
    rings(g, x, y, w * z, h * z, time)
    sky(g, w, h, time)
  }

  const paint = () => {
    const g = front.getContext("2d")!
    const e = eased()
    const scale = fit * view.z
    const places = new Map(points.map((n) => [n, at(n, e)]))
    const hot = picked ? undefined : hover
    const near = new Set(hot ? [hot, ...hot.joins.filter((j) => !j.line.quiet).map((j) => j.to)] : [])
    const faded = (n: Point) => (picked ? !circle.has(n) : hot ? !near.has(n) : !!kind && group(n.kind) !== kind)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)

    const join = (a: Spot, b: Spot, color: string, width: number, broken = false) => {
      g.setLineDash(broken ? [4, 6] : [])
      g.strokeStyle = color
      g.lineWidth = width
      g.beginPath()
      g.moveTo(...a)
      g.lineTo(...b)
      g.stroke()
    }
    if (picked) {
      for (const { to, line } of picked.joins)
        if (circle.has(to)) join(places.get(picked)!, places.get(to)!, tint(to, line.quiet ? 0.45 : 0.9), line.quiet ? 1.2 : 2, line.quiet)
    } else {
      for (const line of data.lines) {
        if (line.quiet) continue
        const a = byId.get(line.a)!, b = byId.get(line.b)!
        const mine = hot === a || hot === b
        if (hot && !mine) continue
        const end = [a, b].find((n) => n.kind === "story") ?? [a, b].find((n) => n.kind === "reality") ?? b
        join(places.get(a)!, places.get(b)!, tint(end, mine ? 0.85 : kind && faded(a) && faded(b) ? 0.02 : 0.085), mine ? 1.6 : 1)
      }
    }
    g.setLineDash([])

    // Names never cover each other or a picture.
    const taken: number[][] = []
    const free = (x: number, y: number, bw: number, bh: number) => !taken.some((t) => x < t[0] + t[2] && x + bw > t[0] && y < t[1] + t[3] && y + bh > t[1])
    const titles = picked || view.z >= 2.4 ? [] : clusters.map((c) => {
      const size = Math.max(w < 560 ? 16 : 18, Math.min(26, 31 * fit))
      const text = `${c.name.toUpperCase()} ${c.points.length}`
      g.font = `400 ${size}px ${TAPE}`
      const wide = g.measureText(text).width + 12
      const x = view.x + c.x * scale, y = view.y + (c.y + c.r) * scale + 12
      taken.push([x - wide / 2, y - 4, wide, size + 4])
      return { text, x, y, wide, size }
    })

    // Far off a point is a small block; closer in it is the file's picture.
    const between = GAP * scale
    const close = between > 30 ? Math.min(46, between * 0.56) : 0
    const names: [Point, number, number][] = []
    for (const n of byWeight) {
      const [x, y] = places.get(n)!
      if (x < -60 || y < -60 || x > w + 60 || y > h + 60) continue
      const dim = faded(n)
      g.globalAlpha = dim ? 0.15 : 1
      if (picked && circle.has(n)) {
        const full = n === picked ? (small() ? 56 : 84) : small() ? 38 : 46
        const start = close || 10
        face(g, n, x, y, start + (full - start) * e, n === picked)
        names.push([n, x, y + full / 2])
      } else if (n === hub && !picked) {
        const size = Math.max(30, 54 * fit) * Math.min(2, Math.sqrt(view.z))
        face(g, n, x, y, size, n === hot)
        if (!dim) names.push([n, x, y + size / 2])
      } else if ((close && !dim) || n === hot) {
        const size = Math.max(close, n === hot ? 30 : 0)
        face(g, n, x, y, size, n === hot)
        taken.push([x - size / 2, y - size / 2, size, size])
        names.push([n, x, y + size / 2])
      } else {
        const size = Math.round(Math.min(15, 5 + Math.sqrt(n.weight) * 1.5) * Math.max(0.75, Math.min(1.6, scale)))
        g.fillStyle = tint(n)
        g.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size)
        if (near.has(n) && near.size < 14) names.push([n, x, y + size / 2])
      }
    }
    g.globalAlpha = 1
    g.textAlign = "center"
    g.textBaseline = "top"
    for (const { text, x, y, wide, size } of titles) {
      g.fillStyle = "rgba(13,15,15,.84)"
      g.fillRect(x - wide / 2, y - 4, wide, size + 4)
      g.font = `400 ${size}px ${TAPE}`
      g.fillStyle = hot ? "rgba(237,232,222,.4)" : INK
      g.fillText(text, x, y)
    }

    if (picked && !small() && picked.joins.length > circle.size - 1) {
      g.font = `400 20px ${TAPE}`
      g.textAlign = "center"
      g.textBaseline = "bottom"
      g.fillStyle = "#c9c2b6"
      g.fillText(`SHOWING ${circle.size - 1} OF ${picked.joins.length}. THE REST ARE IN THE LIST.`, w / 2, h - 10)
    }

    const first = (n: Point) => Number(n === hot || n === picked)
    names.sort((a, b) => first(b[0]) - first(a[0]) || b[0].weight - a[0].weight)
    g.textAlign = "center"
    g.textBaseline = "top"
    for (const [n, x, under] of names) {
      const id = code(n)
      const rows = split(n.kind === "unfiled" ? "No report" : n.name)
      const font = `${id ? 400 : 600} 12.5px Inter, sans-serif`
      g.font = font
      const wide = Math.max(id ? 52 : 0, ...rows.map((t) => g.measureText(t).width))
      const tall = (id ? 15 : 0) + rows.length * 15
      const y = under + 6
      const always = !!picked || n === hot
      if (!always && !free(x - wide / 2 - 3, y - 2, wide + 6, tall + 4)) continue
      taken.push([x - wide / 2 - 3, y - 2, wide + 6, tall + 4])
      if (always) {
        g.fillStyle = "rgba(13,15,15,.78)"
        g.fillRect(x - wide / 2 - 4, y - 2, wide + 8, tall + 4)
      }
      g.shadowColor = "#0d0f0f"
      g.shadowBlur = 6
      if (id) {
        g.font = `400 17px ${TAPE}`
        g.fillStyle = INK
        g.fillText(id, x, y)
        g.font = font
      }
      g.fillStyle = id ? "#c9c2b6" : INK
      rows.forEach((t, i) => g.fillText(t, x, y + (id ? 15 : 0) + i * 15 + 1))
      g.shadowBlur = 0
    }
  }

  let waiting = 0
  const draw = () => {
    waiting ||= requestAnimationFrame(() => {
      waiting = 0
      paintBack()
      paint()
      if (eased() < 1) draw()
    })
  }

  // ─── Picking ────────────────────────────────────────────
  const pick = (n?: Point) => {
    const was = new Map(points.map((p) => [p, at(p)]))
    picked = n
    hover = undefined
    surround()
    from = was
    began = performance.now()
    leave.hidden = !n
    name.style.opacity = n || view.z > 1.05 ? "0" : ""
    front.style.touchAction = !n && view.z > 1.02 ? "none" : "pan-y"
    history.replaceState(history.state, "", n ? `#${n.id}` : location.pathname + location.search)
    show()
    if (n && window.innerWidth <= 800) window.scrollTo({ top: map.getBoundingClientRect().top + window.scrollY - 64, behavior: still ? "auto" : "smooth" })
    draw()
  }

  const SHORT = 8
  const show = () => {
    const n = picked
    intro.hidden = !!n
    card.hidden = !n
    panel.classList.toggle("is-open", !!n)
    scroller.scrollTop = 0
    card.replaceChildren()
    if (!n) return
    if (n.img) {
      const pic = make("div", "alr-map-pic")
      pic.append(Object.assign(make("img"), { src: n.img, alt: "" }))
      card.append(pic)
    }
    const close = make("button", "alr-map-close", "×")
    close.type = "button"
    close.setAttribute("aria-label", "Close")
    close.onclick = () => pick()
    const title = make("div", "alr-map-title")
    if (code(n)) title.append(make("i", "", n.id))
    title.append(make("h2", "", n.kind === "unfiled" ? "No report on file" : n.name))
    const meta = make("p", "alr-map-meta", n.type)
    if (n.esc) meta.append(make("span", `alr-sig alr-sig-${n.esc.toLowerCase()}`), n.stability!)
    title.append(meta)
    const go = make("a", "alr-btn alr-btn-pri internal", n.href ? "Open file" : "Submit a report")
    go.href = n.href ?? (n.id.startsWith("R") ? "/Submit-Reality" : "/Submit-Echo")
    card.append(close, title, make("p", "alr-map-text", n.text), go)
    if (!n.joins.length) card.append(make("p", "alr-map-alone", "Nothing else in the records is joined to this yet."))

    const list = (heading: string, joins: Point["joins"]) => {
      if (!joins.length) return
      const ul = make("ul", "alr-map-joined")
      const add = ({ to, line }: Point["joins"][number]) => {
        const row = make("button")
        row.type = "button"
        const dot = make("i", "alr-map-dot")
        dot.style.background = tint(to)
        const words = make("span")
        words.append(make("strong", "", [code(to), to.name].filter(Boolean).join(" ")), make("q", "", line.why))
        row.append(dot, words)
        row.onclick = () => pick(to)
        const li = make("li")
        li.append(row)
        ul.append(li)
      }
      joins.slice(0, SHORT).forEach(add)
      card.append(make("h3", "", `${heading} ${joins.length}`), ul)
      if (joins.length <= SHORT) return
      const more = make("button", "alr-map-more", `Show all ${joins.length}`)
      more.type = "button"
      more.onclick = () => {
        more.remove()
        joins.slice(SHORT).forEach(add)
        ul.querySelectorAll<HTMLButtonElement>("button")[SHORT].focus({ preventScroll: true })
      }
      card.append(more)
    }
    list("Joined to", n.joins.filter((j) => !j.line.quiet))
    list(n.kind === "group" || n.kind === "hub" ? "Mentioned in" : "Also mentions", n.joins.filter((j) => j.line.quiet))
  }
  leave.onclick = () => pick()

  // ─── Zoom, drag and touch ───────────────────────────────
  const zoom = (by: number, x = w / 2, y = h / 2) => {
    if (picked) return
    const z = Math.max(1, Math.min(CLOSEST, view.z * by))
    const k = z / view.z
    view = { z, x: x - (x - view.x) * k, y: y - (y - view.y) * k }
    hold()
    fitButton.hidden = z < 1.02
    map.querySelector<HTMLButtonElement>('[data-zoom="out"]')!.disabled = z <= 1
    map.querySelector<HTMLButtonElement>('[data-zoom="in"]')!.disabled = z >= CLOSEST
    front.style.touchAction = z > 1.02 ? "none" : "pan-y"
    name.style.opacity = z > 1.05 ? "0" : ""
    draw()
  }
  const press = (way: string) => {
    if (picked) pick()
    zoom(way === "fit" ? 1 / view.z : way === "in" ? 1.6 : 1 / 1.6)
  }
  map.querySelectorAll<HTMLElement>("[data-zoom]").forEach((b) => on(b, "click", () => press(b.dataset.zoom!)))

  const spot = (e: { clientX: number; clientY: number }): Spot => {
    const box = front.getBoundingClientRect()
    return [e.clientX - box.left, e.clientY - box.top]
  }
  const under = (e: PointerEvent) => {
    const [x, y] = spot(e)
    let best: Point | undefined
    let reach = picked ? 34 : Math.max(13, Math.min(28, GAP * fit * view.z * 0.6))
    for (const n of points) {
      if (picked && !circle.has(n)) continue
      const [px, py] = at(n)
      const far = Math.hypot(px - x, py - y) - (n === hub && !picked ? 14 : 0)
      if (far < reach) ((reach = far), (best = n))
    }
    return best
  }
  const held = new Map<number, Spot>()
  let moved = 0
  let apart = 0
  on(front, "pointerdown", (e: PointerEvent) => {
    if (e.button) return
    front.setPointerCapture(e.pointerId)
    held.set(e.pointerId, [e.clientX, e.clientY])
    if (held.size === 1) moved = 0
    apart = 0
  })
  on(front, "pointermove", (e: PointerEvent) => {
    const was = held.get(e.pointerId)
    if (!was) {
      const n = under(e)
      front.classList.toggle("is-over", !!n)
      if (n !== hover) ((hover = n), draw())
      return
    }
    const dx = e.clientX - was[0], dy = e.clientY - was[1]
    moved += Math.abs(dx) + Math.abs(dy)
    held.set(e.pointerId, [e.clientX, e.clientY])
    // With one finger and the whole map in view, the page scrolls instead.
    if (picked || moved < 5 || (e.pointerType === "touch" && held.size < 2 && view.z <= 1.02)) return
    if (held.size === 2) {
      const [a, b] = [...held.values()]
      const now = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (apart) zoom(now / apart, ...spot({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }))
      apart = now
      return
    }
    front.classList.add("is-moving")
    hover = undefined
    view.x += dx
    view.y += dy
    hold()
    draw()
  })
  const release = (e: PointerEvent) => {
    const mine = held.delete(e.pointerId)
    front.classList.remove("is-moving")
    if (!mine || moved >= 5 || held.size || e.type !== "pointerup") return
    const n = under(e)
    if (n && n !== picked) pick(n)
    else if (!n && picked) pick()
  }
  on(front, "pointerup", release)
  on(front, "pointercancel", release)
  on(front, "pointerleave", () => hover && ((hover = undefined), draw()))
  on(front, "wheel", (e: WheelEvent) => {
    const by = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
    // Zoomed all the way out, or on the way back up the page: scroll the page as usual.
    if (picked || !by || (!e.ctrlKey && view.z <= 1 && (by > 0 || window.scrollY > 0))) return
    e.preventDefault()
    zoom(Math.exp(-Math.max(-120, Math.min(120, by)) * (e.ctrlKey ? 0.01 : 0.0035)), ...spot(e))
  }, { passive: false })

  // ─── Search, filter and keys ────────────────────────────
  const find = panel.querySelector<HTMLInputElement>(".alr-find input")!
  const hits = panel.querySelector<HTMLElement>(".alr-map-hits")!
  const search = () => {
    const words = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    hits.hidden = !words.length
    hits.replaceChildren()
    if (!words.length) return
    const found = points.filter((n) => words.every((t) => `${n.id} ${n.name}`.toLowerCase().includes(t))).sort((a, b) => b.weight - a.weight).slice(0, 7)
    for (const n of found) {
      const b = make("button", "", [code(n), n.name].filter(Boolean).join(" "))
      b.type = "button"
      b.append(make("small", "", `${n.type}, joined to ${n.weight}`))
      b.onclick = () => {
        find.value = ""
        search()
        pick(n)
      }
      const li = make("li")
      li.append(b)
      hits.append(li)
    }
    if (!found.length) hits.append(make("li", "alr-map-nohit", "Nothing matches that."))
  }
  on(find, "input", search)
  on(find, "keydown", (e: KeyboardEvent) => e.key === "Enter" && hits.querySelector<HTMLButtonElement>("button")?.click())
  choices(document.querySelector(".alr-map-filter"), (value) => {
    kind = value
    if (picked) pick()
    draw()
  })
  on(document as unknown as EventTarget, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      if (find.value) ((find.value = ""), search())
      else if (picked) pick()
    }
    if (e.metaKey || e.ctrlKey || e.altKey || !(e.target as Element).closest?.("#alr-map-big")) return
    const way = ({ "+": "in", "=": "in", "-": "out", "0": "fit" } as Record<string, string>)[e.key]
    if (way) press(way)
  })

  // ─── Start ──────────────────────────────────────────────
  const measure = () => {
    w = map.clientWidth
    h = map.clientHeight
    dpr = Math.min(2, window.devicePixelRatio || 1)
    for (const c of [back, front]) {
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
    }
    const was = fit
    fit = Math.min(w / W, h / H)
    view.x *= fit / was
    view.y *= fit / was
    hold()
    surround()
    draw()
  }
  const sized = new ResizeObserver(measure)
  sized.observe(map)
  measure()
  Promise.all([document.fonts.load(`20px ${TAPE}`), document.fonts.load("600 12px Inter")]).then(draw, () => {})
  const wanted = byId.get(decodeURIComponent(location.hash.slice(1)))
  if (wanted) pick(wanted)

  // Only the holiday looks move by themselves, and only behind the points.
  let last = 0
  let frame = 0
  const tick = (now: number) => {
    if (now - last > 33) {
      time += Math.min(0.1, (now - last) / 1000)
      last = now
      if (!document.hidden) paintBack()
    }
    frame = requestAnimationFrame(tick)
  }
  if (look && !still) frame = requestAnimationFrame(tick)
  window.addCleanup(() => {
    cancelAnimationFrame(frame)
    cancelAnimationFrame(waiting)
    sized.disconnect()
    stop.abort()
  })
})
