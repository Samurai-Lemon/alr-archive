// The New Year's midnight show: the last ten seconds, then fireworks over the whole page and a card
// with the new year. season.inline.ts decides when to play it. Styles are at the end of seasons.scss.
// Nothing here blocks the page: the sky ignores the mouse, and the card never takes over the keyboard.
const COLORS = ["#ffd76a", "#fff3cf", "#ff7a8a", "#7fd8e8", "#a99bff"]
const DIGITS: Record<string, string> = {
  0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001",
  5: "111100111001111", 6: "111100111101111", 7: "111001001001001", 8: "111101111101111", 9: "111101111001111",
}

// Numbers built from square blocks, as on the sidebar TV.
function blockNumber(text: string) {
  const c = document.createElement("canvas")
  c.width = text.length * 4 - 1
  c.height = 5
  const g = c.getContext("2d")!
  g.fillStyle = "#ffd76a"
  ;[...text].forEach((k, n) => [...DIGITS[k]].forEach((on, i) => on === "1" && g.fillRect(n * 4 + (i % 3), Math.floor(i / 3), 1, 1)))
  return c
}

type Rocket = { x: number; y: number; from: number; to: number; t: number; size: number; color: string; kind: string }
type Spark = { x: number; y: number; vx: number; vy: number; color: string; age: number; life: number; fall: number }

// "wait" is how long until midnight, in milliseconds. onMidnight runs as the card appears.
export function midnightShow(year: number, wait: number, onMidnight: () => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const box = document.createElement("div")
  box.className = "alr-ny"
  const sky = document.createElement("canvas")
  sky.className = "alr-ny-sky"
  sky.setAttribute("aria-hidden", "true")
  const count = document.createElement("div")
  count.className = "alr-ny-count"
  count.setAttribute("aria-hidden", "true")
  box.append(sky, count)
  document.body.append(box)

  const g = sky.getContext("2d")!
  let w = 0, h = 0, frame = 0, last = 0, begun = false
  let rockets: Rocket[] = []
  let sparks: Spark[] = []
  const timers: number[] = []
  const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms))
  const any = (list: string[]) => list[Math.floor(Math.random() * list.length)]
  // The sky is drawn small and scaled up, so every spark is a square block.
  const fit = () => {
    const block = innerWidth > 800 ? 4 : 3
    w = sky.width = Math.ceil(innerWidth / block)
    h = sky.height = Math.ceil(innerHeight / block)
  }
  fit()
  addEventListener("resize", fit)

  const launch = (x = Math.random(), y = 0.1 + Math.random() * 0.32, size = 0.7 + Math.random() * 0.5) => {
    // Nothing moves in a tab nobody is looking at, so rockets would pile up there.
    if (!document.hidden) rockets.push({ x: (0.06 + x * 0.88) * w, y: h, from: h, to: y * h, t: 0, size, color: any(COLORS), kind: any(["ball", "ball", "ring", "double", "willow"]) })
  }

  const burst = (r: Rocket) => {
    const R = Math.min(Math.max(w, h) * 0.2, Math.min(w, h) * 0.4) * r.size
    const spark = (a: number, far: number, color: string, life: number, fall: number) => sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * far * 2.4, vy: Math.sin(a) * far * 2.4, color, age: 0, life, fall })
    const n = r.kind === "ring" ? 56 : 120
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      if (r.kind === "ring") spark(a, R * (i % 2 ? 1 : 0.93), r.color, 1.5, 0.3)
      else if (r.kind === "willow") spark(a, R * (0.25 + Math.random() * 0.75), i % 4 ? "#ffd76a" : "#fff3cf", 2 + Math.random() * 0.9, 0.8)
      else if (r.kind === "double") spark(a, i % 3 ? R * (0.9 + Math.random() * 0.12) : R * 0.45, i % 3 ? r.color : "#fffbe8", 1.7, 0.35)
      else spark(a + Math.random(), R * Math.sqrt(Math.random()), i % 6 ? r.color : "#fffbe8", 1.2 + Math.random() * 0.8, 0.4)
    }
  }

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    // Fade what is there instead of wiping it, which leaves the trails.
    g.globalCompositeOperation = "destination-out"
    g.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 9)})`
    g.fillRect(0, 0, w, h)
    g.globalCompositeOperation = "source-over"
    rockets = rockets.filter((r) => {
      r.t += dt / 0.9
      r.y = r.from + (r.to - r.from) * (1 - (1 - Math.min(1, r.t)) ** 2)
      g.fillStyle = "#ffe9b0"
      g.fillRect(Math.round(r.x), Math.round(r.y), 1, 3)
      if (r.t < 1) return true
      burst(r)
      return false
    })
    sparks = sparks.filter((s) => {
      s.age += dt
      if (s.age > s.life) return false
      const drag = Math.exp(-2.4 * dt)
      s.vx *= drag
      s.vy = s.vy * drag + h * s.fall * dt * 0.35
      s.x += s.vx * dt
      s.y += s.vy * dt
      const left = 1 - s.age / s.life
      // Twinkle near the end.
      if (left < 0.35 && Math.random() < 0.4) return true
      g.globalAlpha = Math.min(1, left * 1.8)
      g.fillStyle = s.color
      const size = left > 0.6 ? 2 : 1
      g.fillRect(Math.round(s.x), Math.round(s.y), size, size)
      return true
    })
    g.globalAlpha = 1
    frame = requestAnimationFrame(draw)
  }

  const stop = () => {
    timers.forEach(clearTimeout)
    cancelAnimationFrame(frame)
    removeEventListener("resize", fit)
    removeEventListener("keydown", onKey)
    document.removeEventListener("visibilitychange", midnight)
    document.removeEventListener("nav", keep)
    box.remove()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && begun) stop()
  }
  addEventListener("keydown", onKey)
  // Moving to another page replaces the markup, which would take the show with it.
  const keep = () => {
    if (!box.isConnected) document.body.append(box)
  }
  document.addEventListener("nav", keep)

  const midnight = () => {
    count.remove()
    // Someone in another tab gets the show when they come back to this one.
    if (begun || document.hidden) return
    begun = true
    onMidnight()
    if (!still) box.classList.add("is-on")
    const card = document.createElement("section")
    card.className = "alr-ny-card"
    card.setAttribute("role", "status")
    const number = blockNumber(String(year))
    number.setAttribute("role", "img")
    number.setAttribute("aria-label", String(year))
    const title = Object.assign(document.createElement("strong"), { textContent: "Happy New Year" })
    const line = Object.assign(document.createElement("p"), { textContent: "The Archive made it through another year. Thank you for being part of it." })
    const close = Object.assign(document.createElement("button"), { type: "button", textContent: "Close" })
    close.addEventListener("click", stop)
    card.append(number, title, line, close)
    box.append(card)
    if (still) return
    // An opening volley, a steady show, and a finale. About twenty seconds in all.
    ;[0.5, 0.18, 0.82, 0.02, 0.98].forEach((x, i) => later(i * 170, () => launch(x, 0.14 + (i % 2) * 0.1, 1.25)))
    for (let t = 1700; t < 14500; t += 380 + Math.random() * 420) later(t, () => launch())
    for (let i = 0; i < 14; i++) later(15500 + i * 130, () => launch((i * 0.37) % 1, 0.08 + Math.random() * 0.3, 1.15))
    later(20500, () => {
      box.classList.remove("is-on")
      cancelAnimationFrame(frame)
      sky.remove()
    })
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }

  for (let n = Math.ceil(wait / 1000); n > 0; n--) later(wait - n * 1000, () => count.replaceChildren(blockNumber(String(n))))
  later(wait, () => {
    document.addEventListener("visibilitychange", midnight)
    midnight()
  })
}
