// Holiday decorations. Does nothing unless ALRSeasons put data-season on <html>.
// Every piece is drawn from small square blocks, to match the site's symbols and banners.

import { midnightShow } from "./midnight"

const season = document.documentElement.dataset.season
if (season) start(season)

function start(season: string) {
  const xmas = season === "christmas"
  const newYear = season === "newyear"
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const root = document.documentElement
  const $ = <T extends HTMLElement>(q: string, from: Document | Element = document) => from.querySelector<T>(q)
  const isJanuary = () => new Date().getMonth() === 0
  const isLight = () => root.getAttribute("saved-theme") === "light"
  // The Ordo refuses the season: dead lights and falling ash, nothing on its cards.
  const isOrdo = () => document.body.dataset.slug === "Foundations/Opposition/Ordo-Damnatio-Memoriae"

  // ─── Pictures ───────────────────────────────────────────
  const canvas = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h })
  const draw = (rows: string[], colors: Record<string, string>) => {
    const c = canvas(rows[0].length, rows.length)
    const g = c.getContext("2d")!
    rows.forEach((row, y) =>
      [...row].forEach((k, x) => {
        if (!colors[k]) return
        g.fillStyle = colors[k]
        g.fillRect(x, y, 1, 1)
      }),
    )
    return c
  }
  const WINGS = [
    ["..#..........#..", ".##...#..#...##.", "####..####..####", "################", "################", "##.##.####.##.##", "#...#..##..#...#", ".......##......."],
    ["......#..#......", "......####......", ".....######.....", "..############..", ".##############.", "####..####..####", "###....##....###", "##............##"],
  ]
  const bats = WINGS.map((w) => draw(w, { "#": "#4a3560" }))
  const darkBats = WINGS.map((w) => draw(w, { "#": "#160c1f" }))
  const santaHat = draw(
    [".....rrrr.....", "...rrrrrrrr...", "..rrrrrrrrrr..", ".rrrrrrrr.rrr.", ".rrrrrrrr..ww.", "rrrrrrrrrr.ww.", "wwwwwwwwww....", "wwwwwwwwww...."],
    { r: "#d23a34", w: "#f6f3ea" },
  )
  const partyHat = draw(
    ["......ww......", "......ww......", ".....gggg.....", ".....pppp.....", "....gggggg....", "....pppppp....", "...gggggggg...", "...pppppppp...", "..wwwwwwwwww.."],
    { w: "#fff3cf", g: "#ffd76a", p: "#ff7a8a" },
  )
  const PARTY = ["#ffd76a", "#fff3cf", "#ff7a8a", "#7fd8e8", "#a99bff"]
  const FACE = ["..f....f..", ".ff....ff.", "fff....fff", "..........", "f..f..f..f", "ffffffffff", ".fff..fff."]
  const pumpkin = (() => {
    const w = 18, h = 13
    const c = canvas(w, h + 3)
    const g = c.getContext("2d")!
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const a = Math.abs((x + 0.5 - w / 2) / (w / 2))
        const b = Math.abs((y + 0.5 - h / 2) / (h / 2))
        if (a ** 2.6 + b ** 2.6 > 1) continue
        g.fillStyle = y > h - 3 ? "#a8480f" : [3, 7, 10, 14].includes(x) ? "#c65a12" : a < 0.45 && y < 4 ? "#ffa04a" : "#ee7d22"
        g.fillRect(x, y + 3, 1, 1)
      }
    g.fillStyle = "#5f7a34"
    g.fillRect(8, 1, 2, 3)
    g.fillRect(9, 0, 2, 2)
    g.drawImage(draw(FACE, { f: "#ffe27a" }), 4, 6)
    return c
  })()

  // A ridge of snow, one column of blocks at a time.
  const snowRidge = (width: number) => {
    const n = Math.max(4, Math.floor(width / 5))
    const c = canvas(n, 6)
    const g = c.getContext("2d")!
    let seed = n * 37
    const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
    for (let x = 0; x < n; x++) {
      const edge = Math.min(x, n - 1 - x)
      const up = edge < 1 ? 1 : edge < 4 ? 2 : 2 + (rand() < 0.45 ? 1 : 0)
      const down = rand() < 0.3 ? 1 + Math.floor(rand() * 2) : 0
      g.fillStyle = "#fbfdfd"
      g.fillRect(x, 3 - up, 1, up + down)
      g.fillStyle = "#b9d0da"
      g.fillRect(x, 3 + down, 1, 1)
    }
    return c
  }

  // A string of flags.
  const flags = (width: number) => {
    const step = 9
    const n = Math.floor(width / 3 / step)
    const c = canvas(n * step, 8)
    const g = c.getContext("2d")!
    g.fillStyle = isLight() ? "#8a7a4a" : "#fff3cf"
    g.fillRect(0, 0, c.width, 1)
    for (let i = 0; i < n; i++) {
      g.fillStyle = isLight() && i % 5 === 1 ? "#d9a93c" : PARTY[i % 5]
      for (let y = 0; y < 4; y++) g.fillRect(i * step + 1 + y, 1 + y, 7 - y * 2, 1)
    }
    return c
  }

  const cobweb = () => {
    const c = canvas(150, 150)
    const g = c.getContext("2d")!
    g.strokeStyle = isLight() ? "rgba(80,50,100,.42)" : "rgba(230,215,245,.36)"
    g.lineWidth = 2
    const at = (i: number, t: number) => {
      const a = ((i / 4) * Math.PI) / 2
      return [150 - Math.cos(a) * 146 * t, Math.sin(a) * 146 * t] as const
    }
    g.beginPath()
    for (let i = 0; i <= 4; i++) {
      g.moveTo(150, 0)
      g.lineTo(...at(i, 1))
    }
    for (const t of [0.28, 0.5, 0.74, 0.95])
      for (let i = 0; i < 4; i++) {
        const a = at(i, t), b = at(i + 1, t)
        g.moveTo(...a)
        g.quadraticCurveTo(((a[0] + b[0]) / 2) * 0.84 + 24, ((a[1] + b[1]) / 2) * 0.84, ...b)
      }
    g.stroke()
    return c
  }

  // ─── Cards ──────────────────────────────────────────────
  const CARDS = ".alr-ecard, .alr-box, .alr-log, .alr-lcard, .alr-rcard, .alr-elist, .alr-steps, .alr-mod-card, .alr-echo-hero-card, .alr-shop-card"
  // Placed beside the card, not inside it, because most cards cut off what goes past their edge.
  const place = (card: HTMLElement, pic: HTMLCanvasElement, scale: number, x: number, y: number, glow = false) => {
    const box = card.parentElement!
    if (getComputedStyle(box).position === "static") box.style.position = "relative"
    pic.className = glow ? "alr-deco alr-deco-glow" : "alr-deco"
    pic.setAttribute("aria-hidden", "true")
    pic.style.cssText = `width:${pic.width * scale}px!important;height:${pic.height * scale}px!important;left:${card.offsetLeft + x}px;top:${card.offsetTop + y}px`
    box.appendChild(pic)
  }
  const copy = (c: HTMLCanvasElement) => {
    const n = canvas(c.width, c.height)
    n.getContext("2d")!.drawImage(c, 0, 0)
    return n
  }

  const decorate = () => {
    document.querySelectorAll(".alr-deco").forEach((e) => e.remove())
    const mon = $("#alr-mon")
    if (mon?.offsetWidth) {
      const w = mon.offsetWidth
      if (xmas) {
        place(mon, snowRidge(w - 70), 5, 8, -13)
        place(mon, copy(santaHat), 3, w - 54, -19)
      } else if (newYear) place(mon, copy(partyHat), 3, w - 56, -24)
      else place(mon, copy(pumpkin), 2.1, w - 52, -30, true)
    }
    if (isOrdo()) return
    const cards = [...document.querySelectorAll<HTMLElement>(CARDS)].filter((e) => e.offsetWidth > 90 && !e.parentElement!.closest(CARDS))
    const phone = window.innerWidth <= 800
    cards.forEach((card, i) => {
      const w = card.offsetWidth
      if (xmas) return place(card, snowRidge(w - 14), 5, 7, -13)
      if (newYear) {
        const line = flags(w - 24)
        return place(card, line, 3, (w - line.width * 3) / 2, -3)
      }
      if (i % 3 === 1 || cards.length === 1) place(card, copy(pumpkin), phone ? 1.7 : 2.1, w * (card.matches(".alr-ecard") ? 0.5 : 0.72) - 19, phone ? -23 : -29, true)
      if (w > 200 && card.matches(".alr-box, .alr-log, .alr-lcard, .alr-steps")) place(card, cobweb(), 0.5, w - 76, 1)
    })
  }

  // Cards move when the window, the theme or the page's own content changes.
  let timer = 0
  const redecorate = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(decorate, 120)
  }
  window.addEventListener("resize", redecorate)
  document.addEventListener("themechange", redecorate)
  document.addEventListener("click", redecorate)
  const resized = new ResizeObserver(redecorate)

  // ─── Lights under the top bar ───────────────────────────
  const hangLights = () => {
    const header = $("#quartz-header")
    if (!header || $(".alr-lights", header)) return
    const dead = isOrdo()
    const colors = dead ? ["#3a2a22"] : xmas ? ["#ff5a4a", "#ffd36a", "#4fc87c", "#7cc4f0"] : newYear ? ["#ffd76a", "#fff3cf", "#ffc23d", "#fff3cf"] : ["#ff9430", "#b478e8", "#9bdc5a", "#ff9430"]
    const wire = dead ? "#3a2a22" : xmas ? "#2f5a45" : newYear ? "#4a5390" : "#5b4772"
    const bulbs = [...Array(8)].map((_, i) => {
      const x = (i + 0.5) * 37.5
      const t = (x % 150) / 150
      return { x, y: 3 + 44 * t * (1 - t), color: colors[i % colors.length] }
    })
    const rect = (x: number, y: number, w: number, h: number, more: string) => `<rect x='${x}' y='${y}' width='${w}' height='${h}' ${more}/>`
    const off = bulbs.map((b) => rect(b.x - 3, b.y - 1, 6, 4, "fill='#2b4238'") + rect(b.x - 4, b.y + 3, 8, 10, `fill='${b.color}' opacity='${dead ? 1 : 0.45}'`)).join("")
    const lit = (from: number) =>
      bulbs.filter((_, i) => i % 2 === from).map((b) => rect(b.x - 7, b.y, 14, 16, `rx='6' fill='${b.color}' opacity='.28'`) + rect(b.x - 4, b.y + 3, 8, 10, `fill='${b.color}'`) + rect(b.x - 2, b.y + 5, 2, 4, "fill='#fff' opacity='.7'")).join("")
    const layers = [`<path d='M0 3Q75 25 150 3Q225 25 300 3' fill='none' stroke='${wire}' stroke-width='2'/>${off}`]
    if (!dead) layers.push(lit(0), lit(1))
    const string = document.createElement("div")
    string.className = "alr-lights"
    string.setAttribute("aria-hidden", "true")
    for (const layer of layers) {
      const i = document.createElement("i")
      i.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='30'>${layer}</svg>`)}")`
      string.append(i)
    }
    header.append(string)
  }
  // Out of the way once reading starts.
  window.addEventListener("scroll", () => root.classList.toggle("alr-scrolled", window.scrollY > 24), { passive: true })

  // ─── Sidebar TV ─────────────────────────────────────────
  // A yule log, a jack-o'-lantern or the countdown to midnight, in place of the echoes all season.
  const channel = xmas ? "CH 25" : newYear ? "CH 00" : "CH 13"
  let tv: HTMLCanvasElement | undefined
  const heat = new Uint8Array(64 * 44)
  const tuneIn = () => {
    const mon = $<HTMLAnchorElement>("#alr-mon")
    if (!mon) return
    mon.setAttribute("data-special", "")
    if (!$(".alr-mon-show", mon)) {
      tv = canvas(64, 40)
      tv.className = "alr-mon-show"
      $(".alr-mon-tube", mon)!.insertBefore(tv, $(".alr-mon-tube i", mon))
    }
    $(".alr-mon-tube i", mon)!.textContent = channel
    $(".alr-mon-name", mon)!.textContent = xmas ? "The Yule Log" : newYear ? (isJanuary() ? "Happy New Year" : "The Countdown") : "Midnight Movie"
    $(".alr-mon-stab > :last-child", mon)!.textContent = xmas ? "On until December 30" : newYear ? (isJanuary() ? "On until January 7" : "Until midnight tonight") : "On until October 31"
    mon.setAttribute("href", xmas ? "/Shop" : "/Index/ECHO-Registry")
  }
  // Keeps the words right as midnight passes. With motion turned off, this also moves the clock.
  window.setInterval(() => {
    labelHome()
    tuneIn()
    if (still && newYear) drawTv()
  }, 1000)

  const FIRE = ["", "#2a0a0a", "#4a120c", "#74200e", "#a33612", "#cc5318", "#e87a22", "#f7a236", "#ffc858", "#ffe79a", "#fffbe0"]
  const yuleLog = (g: CanvasRenderingContext2D) => {
    const box = (color: string, x: number, y: number, w: number, h: number) => {
      g.fillStyle = color
      g.fillRect(x, y, w, h)
    }
    box("#1c0d0b", 0, 0, 64, 40)
    for (let y = 0; y < 34; y += 4) for (let x = ((y / 4) % 2) * 4 - 4; x < 64; x += 8) box("#34170f", x, y, 7, 3)
    for (let pass = 0; pass < 2; pass++) {
      for (let x = 0; x < 64; x++) heat[42 * 64 + x] = x > 11 && x < 53 ? 10 : 0
      for (let y = 0; y < 42; y++)
        for (let x = 0; x < 64; x++) {
          const from = Math.min(63, Math.max(0, x + Math.floor(Math.random() * 3) - 1))
          heat[y * 64 + x] = Math.max(0, heat[(y + 1) * 64 + from] - (Math.random() < 0.29 ? 1 : 0))
        }
    }
    for (let y = 6; y < 40; y++)
      for (let x = 0; x < 64; x++) {
        const v = heat[(y + 3) * 64 + x]
        if (v) box(FIRE[v], x, y, 1, 1)
      }
    box("#5a2c18", 10, 33, 44, 4)
    box("#3a1a10", 10, 36, 44, 1)
    box("#d69a62", 8, 33, 3, 4)
    box("#d69a62", 53, 33, 3, 4)
    box("#2a1610", 4, 38, 56, 2)
  }
  let frame = 0
  const lantern = (g: CanvasRenderingContext2D) => {
    frame++
    const glow = 0.72 + 0.28 * Math.abs(Math.sin(frame * 0.7) + Math.random() * 0.5 - 0.2)
    g.fillStyle = "#150b1e"
    g.fillRect(0, 0, 64, 40)
    const light = g.createRadialGradient(32, 22, 2, 32, 22, 34)
    light.addColorStop(0, `rgba(255,140,40,${Math.min(1, 0.55 * glow)})`)
    light.addColorStop(1, "rgba(255,120,30,0)")
    g.fillStyle = light
    g.fillRect(0, 0, 64, 40)
    g.imageSmoothingEnabled = false
    g.drawImage(pumpkin, 14, 4, 36, 32)
    g.globalAlpha = Math.max(0, 0.75 - glow * 0.7)
    g.drawImage(draw(FACE, { f: "#8a3a08" }), 22, 16, 20, 14)
    g.globalAlpha = 1
    for (let i = 0; i < 2; i++) g.drawImage(bats[(frame >> 1) % 2], ((frame * 1.1 + i * 41) % 90) - 14, 6 + i * 5 + Math.sin(frame * 0.3 + i) * 2, 11, 6)
  }
  // Fireworks. Each one bursts, spreads and falls over about two seconds, then goes off elsewhere.
  type Shell = { x: number; y: number; size: number; color: string; age: number }
  const shell = (age = -Math.random() * 2): Shell => ({ x: Math.random(), y: Math.random(), size: 0.6 + Math.random() * 0.6, color: PARTY[Math.floor(Math.random() * 5)], age })
  const firework = (g: CanvasRenderingContext2D, x: number, y: number, r: number, block: number, s: Shell) => {
    const t = s.age / 2
    if (t <= 0 || t >= 1) return
    const alpha = g.globalAlpha
    g.globalAlpha = alpha * Math.min(1, (1 - t) * 1.6)
    for (let i = 0; i < 16; i++)
      for (let k = 0; k < 4; k++) {
        const far = r * (1 - (1 - t) ** 3) * (i % 2 ? 1 : 0.72) * (1 - k * 0.17)
        const a = (i * Math.PI) / 8
        g.fillStyle = k === 3 ? "#fffbe8" : s.color
        const size = Math.max(1, block * (1 - k * 0.16))
        g.fillRect(Math.round(x + Math.cos(a) * far), Math.round(y + Math.sin(a) * far + t * t * r * 0.35), size, size)
      }
    g.globalAlpha = alpha
  }
  const NUMBERS: Record<string, string> = {
    "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001",
    "5": "111100111001111", "6": "111100111101111", "7": "111001001001001", "8": "111101111101111", "9": "111101111001111", ":": "000010000010000",
  }
  const digits = (g: CanvasRenderingContext2D, text: string, y: number, size: number, color: string) => {
    const widths = [...text].map((k) => (k === ":" ? 2 : 4) * size)
    let x = Math.round((64 - widths.reduce((a, b) => a + b, 0) + size) / 2)
    g.fillStyle = color
    ;[...text].forEach((k, n) => {
      ;[...NUMBERS[k]].forEach((on, i) => {
        if (on === "1") g.fillRect(x + (k === ":" ? (i % 3) - 1 : i % 3) * size, y + Math.floor(i / 3) * size, size, size)
      })
      x += widths[n]
    })
  }
  const tvShells = [shell(0.3), shell(-0.6), shell(-1.3)]
  const countdown = (g: CanvasRenderingContext2D) => {
    const now = new Date()
    // January shows the year that has just begun.
    const begun = isJanuary()
    const year = begun ? now.getFullYear() : now.getFullYear() + 1
    const left = Math.max(0, Math.ceil((new Date(year, 0, 1).getTime() - now.getTime()) / 1000))
    g.fillStyle = "#0b0d1f"
    g.fillRect(0, 0, 64, 40)
    if (!still) tvShells.forEach((s, i) => {
      s.age += 0.13
      if (s.age > 2) tvShells[i] = shell()
      g.globalAlpha = begun ? 1 : 0.5
      firework(g, 6 + s.x * 52, 5 + s.y * 22, 13 * s.size, 1, s)
    })
    g.globalAlpha = 1
    if (begun) return digits(g, String(year), 10, 3, "#ffd76a")
    const two = (n: number) => String(n).padStart(2, "0")
    const hours = Math.floor(left / 3600)
    digits(g, `${two(hours)}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`, 9, 2, "#ffd76a")
  }
  const drawTv = () => {
    if (!tv?.offsetParent || !tv.closest("[data-special]")) return
    ;(xmas ? yuleLog : newYear ? countdown : lantern)(tv.getContext("2d")!)
  }

  // ─── Snow, bats or confetti ──────────────────────────────────
  // One layer behind the whole page, and one over the home picture.
  type Bit = { x: number; y: number; z: number; turn: number }
  const bits = (n: number): Bit[] => [...Array(n)].map(() => ({ x: Math.random(), y: Math.random(), z: Math.random(), turn: Math.random() * 7 }))
  const behind = bits(xmas ? 90 : newYear ? 46 : 7)
  const ash = xmas ? behind : bits(40)
  const over = bits(xmas ? 70 : newYear ? 46 : 6)
  const shells = [shell(0.4), shell(-0.5), shell(-1.4)]
  let time = 0

  const paint = (c: HTMLCanvasElement | null, list: Bit[], home: boolean) => {
    if (!c) return
    const w = c.clientWidth, h = c.clientHeight
    if (!w || !h) return
    if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h })
    const g = c.getContext("2d")!
    g.clearRect(0, 0, w, h)
    g.imageSmoothingEnabled = false
    const ordo = isOrdo()
    // On wide screens the home picture's left half is text, so nothing crosses it.
    const fade = (x: number) => (home && w > 800 ? Math.max(0, Math.min(1, (x - w * 0.48) / 140)) : 1)
    if (newYear && home && !ordo)
      shells.forEach((s, i) => {
        s.age += 0.065
        if (s.age > 2) shells[i] = shell()
        const x = (w > 800 ? 0.56 + s.x * 0.4 : 0.35 + s.x * 0.6) * w
        firework(g, x, (0.1 + s.y * 0.26) * h, Math.min(80, h * 0.24) * s.size, w > 800 ? 5 : 3, s)
      })
    for (const b of list) {
      if (xmas || ordo) {
        const size = (home ? 2 : 3) + Math.floor(b.z * 4)
        const y = ((b.y * h + time * (14 + b.z * 26)) % (h + 20)) - 10
        const x = (b.x * w + Math.sin(time * 0.5 + b.turn) * 14 + w) % w
        g.globalAlpha = home ? fade(x) * (0.4 + b.z * 0.5) : isLight() ? 0.2 + b.z * 0.2 : 0.1 + b.z * 0.2
        g.fillStyle = ordo ? "#8a7666" : home ? "#f6fafc" : isLight() ? "#78a0af" : "#c8e1e8"
        g.fillRect(Math.round(x), Math.round(y), size, size)
      } else if (newYear) {
        // Confetti turns over as it falls.
        const size = (home ? 3 : 4) + Math.floor(b.z * 4)
        const y = ((b.y * h + time * (16 + b.z * 24)) % (h + 20)) - 10
        const x = (b.x * w + Math.sin(time * 0.8 + b.turn) * 18 + w) % w
        g.globalAlpha = home ? fade(x) * 0.9 : isLight() ? 0.4 : 0.26
        g.fillStyle = !home && isLight() && b.turn < 2.8 ? "#d9a93c" : PARTY[Math.floor(b.turn) % 5]
        g.fillRect(Math.round(x), Math.round(y), size, Math.max(1, Math.round(size * Math.abs(Math.sin(time * 2 + b.turn)))))
      } else {
        const q = 1.1 + b.z * 1.3
        const x = ((b.x * w + time * (16 + b.z * 30)) % (w + 80)) - 50
        const y = (home ? 0.04 + b.y * 0.42 : 0.1 + b.y * 0.8) * h + Math.sin(time * 1.3 + b.turn) * 14
        g.globalAlpha = home ? fade(x) : isLight() ? 0.22 : 0.5
        g.drawImage((home ? darkBats : bats)[Math.floor(time * 5 + b.turn) % 2], Math.round(x), Math.round(y), 16 * q, 8 * q)
      }
    }
    g.globalAlpha = 1
  }
  const addLayers = () => {
    const layer = () => {
      const c = canvas(1, 1)
      c.setAttribute("aria-hidden", "true")
      return c
    }
    if (!$("#alr-sky")) document.body.append(Object.assign(layer(), { id: "alr-sky" }))
    const hero = $(".alr-hero2")
    if (hero && !$(".alr-hero2-sky", hero)) $(".alr-hero2-glow", hero)!.after(Object.assign(layer(), { className: "alr-hero2-sky" }))
  }
  const paintAll = () => {
    paint($<HTMLCanvasElement>("#alr-sky"), isOrdo() ? ash : behind, false)
    paint($<HTMLCanvasElement>(".alr-hero2-sky"), over, true)
  }

  let last = 0
  let odd = false
  const tick = (now: number) => {
    if (now - last > 60) {
      time += Math.min(0.1, (now - last) / 1000)
      last = now
      paintAll()
      if ((odd = !odd)) drawTv()
    }
    requestAnimationFrame(tick)
  }
  if (!still) requestAnimationFrame(tick)

  // The words on the home picture. Also run while the page is open, so they change at midnight.
  const labelHome = () => {
    const label = $("#alr-osd-season")
    if (label) {
      const now = new Date()
      const months = xmas ? [11] : newYear ? [0, 11] : [9]
      label.textContent = xmas ? "HOLIDAY SPECIAL" : newYear ? (isJanuary() ? "HAPPY NEW YEAR" : "THE COUNTDOWN") : "MIDNIGHT MOVIE"
      $("#alr-osd-ch")!.textContent = channel
      const inSeason = months.includes(now.getMonth())
      $("#alr-osd-date")!.textContent = inSeason ? ` · ${["JAN", "OCT", "", "DEC"][Math.max(0, now.getMonth() - 8)]} ${now.getDate()}` : xmas ? " · DEC 25" : newYear ? " · DEC 31" : " · OCT 31"
    }
  }

  // ─── Midnight on New Year's Eve ─────────────────────────
  // Plays as the clock runs out. Anyone who misses it sees the fireworks once, on their first visit
  // on January 1. Add ?newyear=1&midnight=1 to an address to preview it.
  const SHOWN = "alr-newyear-shown"
  let playing = false
  const watchClock = () => {
    if (playing || document.hidden || root.classList.contains("alr-app")) return
    const now = new Date()
    const firstDay = now.getMonth() === 0 && now.getDate() === 1
    const year = isJanuary() ? now.getFullYear() : now.getFullYear() + 1
    const wait = firstDay ? 0 : new Date(year, 0, 1).getTime() - now.getTime()
    if (wait > 10_000 || (!firstDay && isJanuary())) return
    try {
      if (localStorage.getItem(SHOWN) === String(year)) return
    } catch {
      // Without storage it can't remember, so only play it live.
      if (firstDay) return
    }
    playing = true
    midnightShow(year, wait, () => {
      try {
        localStorage.setItem(SHOWN, String(year))
      } catch {}
    })
  }
  if (newYear) {
    if (/[?&]midnight=1\b/.test(location.search)) {
      playing = true
      midnightShow(isJanuary() ? new Date().getFullYear() : new Date().getFullYear() + 1, 10_000, () => {})
    } else window.setInterval(watchClock, 500)
  }

  // ─── Every page ─────────────────────────────────────────
  // Moving between pages replaces the markup, so everything is put back each time.
  document.addEventListener("nav", () => {
    $(".alr-lights")?.remove()
    hangLights()
    addLayers()
    tuneIn()
    decorate()
    const center = $("#quartz-body .center")
    resized.disconnect()
    if (center) resized.observe(center)

    labelHome()
    if (still) {
      paintAll()
      for (let i = 0; i < 40; i++) drawTv()
    }
  })
}
