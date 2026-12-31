// The connection map (/Map). The points are links in the page; this draws the lines between them on
// a canvas and fills the panel when one is picked.
type MapPoint = { id: string; name: string; kind: string; type: string; text: string; href?: string; img?: string; esc?: string; stability?: string }
type MapJoin = { a: string; b: string; why: string; quiet: boolean }

// Holiday looks. ALRSeasons.tsx sets data-season; the colors of the page around the map come from seasons.scss.
type Look = { channel: string; colors: Record<string, string>; signals: string[]; worlds: [string, string][] }
const LOOKS: Record<string, Look> = {
  halloween: {
    channel: "CH 13",
    colors: { echo: "247,165,90", group: "240,135,42", hub: "240,135,42", device: "176,140,226", reality: "155,220,90", unfiled: "155,220,90", idea: "205,190,214" },
    signals: ["#ff9430", "#b478e8", "#9bdc5a"],
    worlds: [["#ffb04a", "#d9560f"], ["#b9f08a", "#4d9a34"]],
  },
  christmas: {
    channel: "CH 25",
    colors: { echo: "240,141,130", group: "226,84,76", hub: "226,84,76", device: "111,196,150", reality: "255,211,106", unfiled: "255,211,106", idea: "214,226,220" },
    signals: ["#ff5a4a", "#ffd36a", "#4fc87c", "#7cc4f0"],
    worlds: [["#ef5a50", "#8c1a1c"], ["#ffe9a8", "#c78a2c"]],
  },
  newyear: {
    channel: "CH 00",
    colors: { echo: "245,210,124", group: "227,183,79", hub: "227,183,79", device: "150,160,240", reality: "127,216,232", unfiled: "127,216,232", idea: "222,220,235" },
    signals: ["#ffd76a", "#fff3cf", "#ff7a8a", "#7fd8e8", "#a99bff"],
    worlds: [["#d8d2f0", "#5a4f8c"], ["#ffe9b0", "#8f6a3a"]],
  },
}
const FACE = ["..f....f..", ".ff....ff.", "fff....fff", "..........", "f..f..f..f", "ffffffffff", ".fff..fff."]
const BATS = [
  ["..#..........#..", ".##...#..#...##.", "####..####..####", "################", "################", "##.##.####.##.##", "#...#..##..#...#", ".......##......."],
  ["......#..#......", "......####......", ".....######.....", "..############..", ".##############.", "####..####..####", "###....##....###", "##............##"],
]

document.addEventListener("nav", () => {
  const map = document.getElementById("alr-map")
  const source = document.getElementById("alr-map-data")
  if (!map || !source) return
  const { nodes, lines } = JSON.parse(source.textContent!) as { nodes: MapPoint[]; lines: MapJoin[] }
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const els = new Map([...map.querySelectorAll<HTMLAnchorElement>(".alr-map-node")].map((e) => [e.dataset.id!, e]))
  const canvas = map.querySelector<HTMLCanvasElement>(".alr-map-lines")!
  const panel = document.getElementById("alr-map-panel")!
  const intro = panel.querySelector<HTMLElement>(".alr-map-intro")!
  const card = panel.querySelector<HTMLElement>(".alr-map-card")!
  const buttons = [...document.querySelectorAll<HTMLButtonElement>(".alr-map-filter button")]
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const stop = new AbortController()
  const on = (el: EventTarget, type: string, fn: (e: any) => void) => el.addEventListener(type, fn, { signal: stop.signal })

  const season = document.documentElement.dataset.season ?? ""
  const look = LOOKS[season]
  map.querySelector(".alr-map-osd b")!.textContent = look?.channel ?? "CH 14"

  let picked = ""
  let hover = ""
  let kind = ""
  const group = (k: string) => (k === "unfiled" ? "reality" : k === "hub" || k === "foe" ? "group" : k === "idea" ? "system" : k)
  const joined = (id: string) => lines.filter((l) => l.a === id || l.b === id)
  const other = (l: MapJoin, id: string) => (l.a === id ? l.b : l.a)

  // ─── Worlds ─────────────────────────────────────────────
  // Collapsed realities are half round, half coming apart into blocks, like the Realities banner.
  map.querySelectorAll<HTMLCanvasElement>(".alr-map-world").forEach((c, n) => {
    const g = c.getContext("2d")!
    g.clearRect(0, 0, 60, 60)
    let seed = 71 + n * 37
    const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
    for (let y = 0; y < 60; y += 4)
      for (let x = 0; x < 60; x += 4) {
        if (Math.hypot(x + 2 - 26, y + 2 - 30) > 24) continue
        const lost = Math.max(0, (x - 24) / 30)
        const t = y / 60
        g.fillStyle = n % 2 ? `rgb(${255 - 60 * t},${206 - 120 * t},${160 - 110 * t})` : `rgb(${190 - 130 * t},${238 - 100 * t},${231 - 100 * t})`
        if (look) {
          // A lantern, an ornament or a mirror ball, still coming apart.
          const [from, to] = look.worlds[n % 2].map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)))
          g.fillStyle = `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * t))})`
          const mouth = FACE[(y - 20) / 4]?.[(x - 8) / 4]
          if (season === "halloween" && mouth === "f") g.fillStyle = "#fff0a0"
          if (season === "christmas" && (y === 24 || y === 36)) g.fillStyle = n % 2 ? "#b3322c" : "#f6f0e2"
          if (season === "newyear" && rand() < 0.3) g.fillStyle = look.signals[Math.floor(rand() * 5)]
        }
        if (rand() > lost) g.fillRect(x, y, 4, 4)
        else if (rand() < 0.5) g.fillRect(x + 4 + rand() * 9, y - rand() * 7, 3, 3)
      }
    if (season === "christmas") {
      g.fillStyle = "#e9c46a"
      g.fillRect(20, 1, 12, 7)
    }
  })

  // ─── Lines ──────────────────────────────────────────────
  const COLORS: Record<string, string> = { echo: "233,154,126", reality: "143,222,211", unfiled: "143,222,211", device: "120,176,190", group: "204,120,92", hub: "204,120,92", foe: "230,90,62", idea: "214,204,190", system: "150,142,132", story: "255,236,200" }
  Object.assign(COLORS, look?.colors)
  // Where the map is looking: how close, and how far it has been moved. Everything is drawn in the
  // map's own coordinates; this turns them into places on the screen.
  const FAR = 0.6
  const CLOSE = 3
  const field = map.querySelector<HTMLElement>(".alr-map-field")!
  const fit = map.querySelector<HTMLElement>('[data-zoom="fit"]')!
  const view = { z: 1, x: 0, y: 0 }
  let places = new Map<string, { x: number; y: number }>()
  const measure = () => {
    const box = map.getBoundingClientRect()
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(box.width * dpr)
    canvas.height = Math.round(box.height * dpr)
    places = new Map([...els].map(([id, el]) => {
      const r = el.querySelector(".alr-map-face")!.getBoundingClientRect()
      return [id, { x: (r.left - box.left + r.width / 2 - view.x) / view.z, y: (r.top - box.top + r.height / 2 - view.y) / view.z }]
    }))
    moveTo(view.z, view.x, view.y)
  }
  // A few loose blocks of dust behind everything.
  const dust = [...Array(90)].map((_, i) => ({ x: (i * 0.618034) % 1, y: (i * 0.754878) % 1, s: 1 + (i % 3), a: 0.08 + ((i * 7) % 10) / 45 }))
  let time = 0

  // Around the Initiative: dotted rings, a spider's web, strings of lights, or a clock at the real time.
  const rings = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    const sizes = [0.2, 0.36, 0.54]
    const at = (r: number, a: number) => [x + Math.cos(a) * w * r, y + Math.sin(a) * h * r * 0.92] as const
    if (season === "halloween") {
      g.strokeStyle = "rgba(214,190,236,.17)"
      g.lineWidth = 1
      g.beginPath()
      const arms = 12
      for (let i = 0; i < arms; i++) {
        const a = (i / arms) * Math.PI * 2 + 0.13, b = ((i + 1) / arms) * Math.PI * 2 + 0.13
        g.moveTo(x, y)
        g.lineTo(...at(0.8, a))
        for (const r of [0.13, 0.22, 0.32, 0.43, 0.55, 0.68]) {
          g.moveTo(...at(r, a))
          g.quadraticCurveTo(...at(r * 0.86, (a + b) / 2), ...at(r, b))
        }
      }
      g.stroke()
      return
    }
    if (season === "christmas") {
      sizes.forEach((r, k) => {
        g.strokeStyle = "rgba(120,180,150,.22)"
        g.lineWidth = 1
        g.beginPath()
        g.ellipse(x, y, w * r, h * r * 0.92, 0, 0, 7)
        g.stroke()
        const bulbs = 14 + k * 10
        for (let i = 0; i < bulbs; i++) {
          const [bx, by] = at(r, (i / bulbs) * Math.PI * 2 + k)
          const on = still ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(time * 1.1 + i * 1.7 + k))
          g.fillStyle = look.signals[i % 4]
          g.globalAlpha = on * 0.2
          g.fillRect(Math.round(bx) - 6, Math.round(by) - 6, 12, 12)
          g.globalAlpha = on * 0.8
          g.fillRect(Math.round(bx) - 2, Math.round(by) - 3, 4, 6)
        }
        g.globalAlpha = 1
      })
      return
    }
    g.setLineDash([2, 9])
    g.lineWidth = 1
    g.strokeStyle = season === "newyear" ? "rgba(227,183,79,.3)" : "rgba(204,120,92,.24)"
    for (const r of sizes) {
      g.beginPath()
      g.ellipse(x, y, w * r, h * r * 0.92, 0, 0, 7)
      g.stroke()
    }
    g.setLineDash([])
    if (season !== "newyear") return
    const now = new Date()
    const minutes = now.getMinutes() + now.getSeconds() / 60
    const turn = (part: number) => part * Math.PI * 2 - Math.PI / 2
    g.strokeStyle = "rgba(255,215,106,.4)"
    for (let i = 0; i < 12; i++) {
      g.lineWidth = i % 3 ? 2 : 5
      g.beginPath()
      g.moveTo(...at(0.36, turn(i / 12)))
      g.lineTo(...at(i % 3 ? 0.342 : 0.33, turn(i / 12)))
      g.stroke()
    }
    for (const [r, part, wide] of [[0.2, ((now.getHours() % 12) + minutes / 60) / 12, 7], [0.31, minutes / 60, 4]]) {
      g.strokeStyle = "rgba(255,215,106,.22)"
      g.lineWidth = wide
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(...at(r, turn(part)))
      g.stroke()
    }
  }

  // Bats, falling snow, or fireworks and confetti, behind the lines.
  const bits = [...Array(season === "halloween" ? 9 : 70)].map((_, i) => ({ x: (i * 0.618034 + 0.2) % 1, y: (i * 0.754878 + 0.1) % 1, z: ((i * 7) % 10) / 10, turn: i * 1.3 }))
  const sky = (g: CanvasRenderingContext2D, w: number, h: number) => {
    if (season === "newyear")
      for (let n = 0; n < 4; n++) {
        const age = still ? 0.45 : (time / 3.2 + n * 0.27) % 1
        const turn = still ? n : Math.floor(time / 3.2 + n * 0.27) * 5 + n
        const x = w * (0.08 + ((turn * 0.618034 + n * 0.21) % 1) * 0.84), y = h * (0.12 + ((turn * 0.754878) % 1) * 0.6)
        g.fillStyle = look.signals[turn % 5]
        g.globalAlpha = Math.min(1, (1 - age) * 1.6) * 0.5
        for (let i = 0; i < 16; i++)
          for (let k = 0; k < 4; k++) {
            const far = Math.min(90, w * 0.14) * (1 - (1 - age) ** 3) * (i % 2 ? 1 : 0.72) * (1 - k * 0.17)
            g.fillRect(Math.round(x + Math.cos((i * Math.PI) / 8) * far), Math.round(y + Math.sin((i * Math.PI) / 8) * far + age * age * 26), 4, 4)
          }
      }
    for (const b of bits) {
      if (season === "halloween") {
        const q = b.z > 0.5 ? 3 : 2
        const x = ((b.x * w + time * (12 + b.z * 22)) % (w + 90)) - 60
        const y = b.y * h * 0.92 + Math.sin(time * 1.2 + b.turn) * 12
        g.globalAlpha = 0.8
        g.fillStyle = "#4a3266"
        BATS[Math.floor(time * 5 + b.turn) % 2].forEach((row, j) => [...row].forEach((k, i) => k === "#" && g.fillRect(Math.round(x) + i * q, Math.round(y) + j * q, q, q)))
        continue
      }
      const snow = season === "christmas"
      const s = 2 + Math.floor(b.z * 3)
      const y = ((b.y * h + time * (12 + b.z * 24)) % (h + 12)) - 6
      const x = (b.x * w + Math.sin(time * 0.6 + b.turn) * 12 + w) % w
      g.globalAlpha = snow ? 0.25 + b.z * 0.45 : 0.4
      g.fillStyle = snow ? "#f2f8f8" : look.signals[Math.floor(b.turn) % 5]
      g.fillRect(Math.round(x), Math.round(y), s, snow ? s : Math.max(1, Math.round(s * Math.abs(Math.sin(time * 2 + b.turn)))))
    }
    g.globalAlpha = 1
    // Snow settled along the bottom.
    if (season === "christmas")
      for (let i = 0; i < w / 6; i++) {
        const tall = Math.round(3 + Math.sin(i * 0.21) + Math.sin(i * 0.067 + 1)) * 3
        g.fillStyle = "#dbe8ea"
        g.fillRect(i * 6, h - tall, 6, tall)
        g.fillStyle = "#a9c2c9"
        g.fillRect(i * 6, h - Math.max(0, tall - 6), 6, tall)
      }
  }

  const paint = () => {
    const g = canvas.getContext("2d")!
    const dpr = canvas.width / (map.clientWidth || 1)
    const w = map.clientWidth, h = map.clientHeight
    const onScreen = () => g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const onMap = () => g.setTransform(dpr * view.z, 0, 0, dpr * view.z, dpr * view.x, dpr * view.y)
    onScreen()
    g.clearRect(0, 0, w, h)
    for (const d of dust) {
      g.fillStyle = `rgba(255,232,214,${d.a})`
      g.fillRect(Math.round(d.x * w), Math.round(d.y * h), d.s, d.s)
    }
    const hub = places.get(nodes.find((n) => n.kind === "hub")?.id ?? "")
    onMap()
    if (hub) rings(g, hub.x, hub.y, w, h)
    onScreen()
    if (look) sky(g, w, h)
    onMap()
    const focus = hover || picked
    lines.forEach((l, i) => {
      const a = places.get(l.a)!, b = places.get(l.b)!
      const mine = focus && (l.a === focus || l.b === focus)
      if (l.quiet && !mine) return
      const A = byId.get(l.a)!, B = byId.get(l.b)!
      const muted = (focus && !mine) || (!focus && kind && group(A.kind) !== kind && group(B.kind) !== kind)
      const end = [A, B].find((n) => n.kind === "story") ?? [A, B].find((n) => n.kind === "foe") ?? [A, B].find((n) => n.kind === "reality" || n.kind === "unfiled") ?? B
      const color = COLORS[end.kind]
      const broken = end.kind === "unfiled" || end.kind === "foe" || l.quiet
      g.setLineDash(broken ? [4, 6] : [])
      g.lineWidth = mine ? 2.5 : 1.5
      g.strokeStyle = `rgba(${color},${muted ? 0.09 : mine ? (l.quiet ? 0.6 : 1) : 0.46})`
      g.beginPath()
      g.moveTo(a.x, a.y)
      g.lineTo(b.x, b.y)
      g.stroke()
      g.setLineDash([])
      // A signal: one bright block travelling along the line.
      if (muted || still) return
      const from = mine ? places.get(focus)! : a
      const to = from === a ? b : a
      const far = Math.hypot(to.x - from.x, to.y - from.y) || 1
      const t = ((time * (mine ? 90 : 34)) / far + i * 0.37) % 1
      g.fillStyle = look ? look.signals[i % look.signals.length] : `rgba(${color},${mine ? 1 : 0.8})`
      const s = mine ? 6 : 4
      g.fillRect(Math.round(from.x + (to.x - from.x) * t) - s / 2, Math.round(from.y + (to.y - from.y) * t) - s / 2, s, s)
    })
  }

  // ─── Zoom ───────────────────────────────────────────────
  function moveTo(z: number, x: number, y: number) {
    const w = map!.clientWidth, h = map!.clientHeight
    view.z = Math.min(CLOSE, Math.max(FAR, z))
    // Close up, the edge can come a little way in, so points at the side can be brought to the middle.
    const hold = (at: number, size: number) => {
      if (view.z <= 1) return (size * (1 - view.z)) / 2
      const spare = Math.min(1, view.z - 1) * size * 0.25
      return Math.min(spare, Math.max(size * (1 - view.z) - spare, at))
    }
    view.x = hold(x, w)
    view.y = hold(y, h)
    field.style.transform = view.z === 1 ? "" : `translate(${view.x}px, ${view.y}px) scale(${view.z})`
    map!.classList.toggle("is-zoomed", view.z > 1.02)
    map!.classList.toggle("is-near", view.z > 1.5)
    fit.hidden = Math.abs(view.z - 1) < 0.02
    map!.querySelector<HTMLButtonElement>('[data-zoom="in"]')!.disabled = view.z >= CLOSE
    map!.querySelector<HTMLButtonElement>('[data-zoom="out"]')!.disabled = view.z <= FAR
    paint()
  }
  // Zooms while keeping the spot under (px, py) where it is.
  const zoomAt = (z: number, px: number, py: number) => {
    z = Math.min(CLOSE, Math.max(FAR, z))
    const k = z / view.z
    moveTo(z, px - (px - view.x) * k, py - (py - view.y) * k)
  }
  let glide = 0
  const glideTo = (z: number, x: number, y: number) => {
    cancelAnimationFrame(glide)
    if (still) return moveTo(z, x, y)
    const from = { ...view }
    const began = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - began) / 240))
      const e = 1 - (1 - t) ** 3
      moveTo(from.z + (z - from.z) * e, from.x + (x - from.x) * e, from.y + (y - from.y) * e)
      if (t < 1) glide = requestAnimationFrame(step)
    }
    glide = requestAnimationFrame(step)
  }
  const press = (way: string) => {
    const w = map.clientWidth, h = map.clientHeight
    if (way === "fit") return glideTo(1, 0, 0)
    // Stops at the whole map on the way past.
    let z = Math.min(CLOSE, Math.max(FAR, view.z * (way === "in" ? 1.5 : 1 / 1.5)))
    if ((view.z - 1) * (z - 1) < -0.001) z = 1
    // Towards the picked point, or else the middle.
    const spot = way === "in" ? places.get(picked) : undefined
    if (spot) return glideTo(z, w / 2 - spot.x * z, h / 2 - spot.y * z)
    const k = z / view.z
    glideTo(z, w / 2 - (w / 2 - view.x) * k, h / 2 - (h / 2 - view.y) * k)
  }
  map.querySelectorAll<HTMLElement>("[data-zoom]").forEach((b) => on(b, "click", () => press(b.dataset.zoom!)))
  // Brings a point into sight when zoomed in past it.
  const reveal = (id: string) => {
    const at = places.get(id)
    if (!at || view.z <= 1) return
    const w = map.clientWidth, h = map.clientHeight
    const x = at.x * view.z + view.x, y = at.y * view.z + view.y
    // On phones the panel covers the lower half of the screen.
    if (id === picked && window.innerWidth <= 800) {
      const top = map.getBoundingClientRect().top
      return glideTo(view.z, w / 2 - at.x * view.z, Math.max(120, window.innerHeight * 0.3) - top - at.y * view.z)
    }
    if (x < 70 || x > w - 70 || y < 70 || y > h - 110) glideTo(view.z, w / 2 - at.x * view.z, h / 2 - at.y * view.z)
  }

  map.addEventListener("wheel", (e: WheelEvent) => {
    const by = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
    // Zoomed all the way out, or on the way back up the page: scroll the page as usual.
    if (!e.ctrlKey && ((by > 0 && view.z <= 1) || (by < 0 && view.z <= 1 && window.scrollY > 0) || !by)) return
    e.preventDefault()
    cancelAnimationFrame(glide)
    const box = map.getBoundingClientRect()
    let z = view.z * Math.exp(-Math.max(-120, Math.min(120, by)) * (e.ctrlKey ? 0.01 : 0.0022))
    if (!e.ctrlKey && by > 0) z = Math.max(1, z)
    zoomAt(z, e.clientX - box.left, e.clientY - box.top)
  }, { passive: false, signal: stop.signal })

  // Mouse: drag to move.
  let drag: { x: number; y: number; far: boolean } | undefined
  let dragged = false
  on(map, "pointerdown", (e: PointerEvent) => {
    dragged = false
    if (e.pointerType === "touch" || e.button || (e.target as Element).closest(".alr-map-tools")) return
    drag = { x: e.clientX, y: e.clientY, far: false }
  })
  on(window, "pointermove", (e: PointerEvent) => {
    if (!drag) return
    if (!(e.buttons & 1)) return void ((drag = undefined), map.classList.remove("is-moving"))
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.far && Math.hypot(dx, dy) < 5) return
    if (view.z <= 1) return
    drag = { x: e.clientX, y: e.clientY, far: true }
    dragged = true
    hover = ""
    cancelAnimationFrame(glide)
    map.classList.add("is-moving")
    moveTo(view.z, view.x + dx, view.y + dy)
  })
  on(window, "pointerup", () => {
    if (drag?.far) refresh()
    drag = undefined
    map.classList.remove("is-moving")
  })
  // Letting go after a drag isn't a click.
  map.addEventListener("click", (e) => {
    if (!dragged) return
    dragged = false
    e.preventDefault()
    e.stopImmediatePropagation()
  }, { capture: true, signal: stop.signal })
  on(map, "dragstart", (e: DragEvent) => e.preventDefault())

  // Touch: two fingers zoom. One finger moves the map when zoomed in, and scrolls the page when not.
  let touch: { x: number; y: number; gap: number } | undefined
  const fingers = (e: TouchEvent) => {
    const [a, b] = [e.touches[0], e.touches[1] ?? e.touches[0]]
    return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) }
  }
  const settle = (e: TouchEvent) => {
    touch = e.touches.length && !(e.target as Element).closest(".alr-map-tools") ? fingers(e) : undefined
  }
  for (const type of ["touchstart", "touchend", "touchcancel"]) map.addEventListener(type as "touchstart", settle, { passive: true, signal: stop.signal })
  map.addEventListener("touchmove", (e: TouchEvent) => {
    if (!touch || (e.touches.length < 2 && view.z <= 1)) return
    const now = fingers(e)
    // A tap that wobbles is still a tap.
    if (e.touches.length < 2 && Math.hypot(now.x - touch.x, now.y - touch.y) < 4) return
    if (e.cancelable) e.preventDefault()
    cancelAnimationFrame(glide)
    const box = map.getBoundingClientRect()
    if (touch.gap && now.gap) zoomAt(view.z * (now.gap / touch.gap), touch.x - box.left, touch.y - box.top)
    moveTo(view.z, view.x + now.x - touch.x, view.y + now.y - touch.y)
    touch = now
  }, { passive: false, signal: stop.signal })

  // ─── Panel ──────────────────────────────────────────────
  const make = (tag: string, cls = "", text = "") => {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text) e.textContent = text
    return e
  }
  const label = (n: MapPoint) => (/^(ECHO|R)-\d/.test(n.id) ? n.id : "")
  const face = (id: string) => {
    const f = els.get(id)!.querySelector(".alr-map-face")!
    const c = f.cloneNode(true) as HTMLElement
    const world = f.querySelector("canvas")
    if (world) c.querySelector("canvas")!.getContext("2d")!.drawImage(world, 0, 0)
    c.classList.add(...[...els.get(id)!.classList].filter((k) => k.startsWith("k-")))
    return c
  }
  const show = () => {
    const n = byId.get(picked)
    intro.hidden = !!n
    card.hidden = !n
    panel.classList.toggle("is-open", !!n)
    card.replaceChildren()
    if (!n) return
    const close = make("button", "alr-map-close", "×") as HTMLButtonElement
    close.type = "button"
    close.setAttribute("aria-label", "Close")
    on(close, "click", () => pick(""))
    if (n.img) {
      const pic = make("div", "alr-map-pic")
      const img = make("img") as HTMLImageElement
      img.src = n.img
      img.alt = ""
      pic.append(img)
      card.append(pic)
    }
    card.append(close)
    const head = make("div", "alr-map-title")
    if (label(n)) head.append(make("i", "", n.id))
    head.append(make("h2", "", n.kind === "unfiled" ? "No report on file" : n.name))
    const meta = make("p", "alr-map-meta", n.type)
    if (n.esc) {
      const s = make("span", `alr-sig alr-sig-${n.esc.toLowerCase()}`)
      meta.append(s, n.stability!)
    }
    head.append(meta)
    card.append(head, make("p", "alr-map-text", n.text))
    const go = make("a", "alr-btn alr-btn-pri internal", n.href ? "Open file" : "Submit a report") as HTMLAnchorElement
    go.href = n.href ?? (n.id.startsWith("R") ? "/Submit-Reality" : "/Submit-Echo")
    card.append(go)

    const mine = joined(n.id)
    const strong = mine.filter((l) => !l.quiet)
    const weak = mine.filter((l) => l.quiet)
    const list = (title: string, from: MapJoin[]) => {
      if (!from.length) return
      card.append(make("h3", "", title))
      const ul = make("ul", "alr-map-joined")
      for (const l of from) {
        const o = byId.get(other(l, n.id))!
        const row = make("button") as HTMLButtonElement
        row.type = "button"
        const words = make("span")
        words.append(make("strong", "", [label(o), o.name].filter(Boolean).join(" ")), make("q", "", l.why))
        row.append(face(o.id), words)
        on(row, "click", () => pick(o.id))
        on(row, "mouseenter", () => els.get(o.id)!.classList.add("is-hot"))
        on(row, "mouseleave", () => els.get(o.id)!.classList.remove("is-hot"))
        const li = make("li")
        li.append(row)
        ul.append(li)
      }
      card.append(ul)
    }
    if (n.kind === "echo" && !strong.length) card.append(make("p", "alr-map-alone", "Nothing else in the records is joined to this echo yet."))
    list("Joined to", strong)
    list(n.kind === "group" ? "Mentioned in" : "Also mentions", weak)
    panel.scrollTop = 0
  }

  const refresh = () => {
    const focus = hover || picked
    const near = new Set(focus ? [focus, ...joined(focus).map((l) => other(l, focus))] : [])
    els.forEach((el, id) => {
      el.classList.toggle("is-picked", id === picked)
      el.classList.toggle("is-dim", focus ? !near.has(id) : !!kind && group(byId.get(id)!.kind) !== kind)
      el.toggleAttribute("aria-current", id === picked)
    })
    paint()
  }
  const pick = (id: string) => {
    picked = id
    hover = ""
    history.replaceState(history.state, "", id ? `#${id}` : location.pathname + location.search)
    show()
    refresh()
    if (id) reveal(id)
    // On phones the panel covers the lower half of the screen, so bring the point above it.
    if (id && window.innerWidth <= 800 && view.z <= 1) {
      const top = els.get(id)!.getBoundingClientRect().top
      if (top < 80 || top > window.innerHeight * 0.32) window.scrollBy({ top: top - window.innerHeight * 0.22, behavior: still ? "auto" : "smooth" })
    }
  }

  els.forEach((el, id) => {
    on(el, "click", (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      e.stopPropagation()
      pick(picked === id ? "" : id)
    })
    on(el, "pointerenter", (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || drag?.far) return
      hover = id
      refresh()
    })
    on(el, "focus", () => el.matches(":focus-visible") && reveal(id))
    on(el, "pointerleave", () => {
      if (!hover) return
      hover = ""
      refresh()
    })
  })
  on(map, "click", (e: MouseEvent) => {
    if (!(e.target as Element).closest(".alr-map-node, .alr-map-tools") && picked) pick("")
  })
  on(document as any, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape" && picked) pick("")
    if (e.metaKey || e.ctrlKey || e.altKey || !(e.target as Element).closest?.(".alr-map")) return
    const way = ({ "+": "in", "=": "in", "-": "out", "0": "fit" } as Record<string, string>)[e.key]
    if (way) press(way)
  })
  buttons.forEach((b) =>
    on(b, "click", () => {
      kind = b.dataset.kind!
      buttons.forEach((x) => {
        x.classList.toggle("on", x === b)
        x.setAttribute("aria-pressed", String(x === b))
      })
      if (picked) pick("")
      refresh()
    }),
  )

  const sized = new ResizeObserver(measure)
  sized.observe(map)
  measure()
  const wanted = decodeURIComponent(location.hash.slice(1))
  if (byId.has(wanted)) pick(wanted)

  let last = 0
  let frame = 0
  const tick = (now: number) => {
    if (now - last > 33) {
      time += Math.min(0.1, (now - last) / 1000)
      last = now
      if (!document.hidden) paint()
    }
    frame = requestAnimationFrame(tick)
  }
  if (!still) frame = requestAnimationFrame(tick)
  window.addCleanup(() => {
    cancelAnimationFrame(frame)
    cancelAnimationFrame(glide)
    field.style.transform = ""
    sized.disconnect()
    stop.abort()
  })
})
