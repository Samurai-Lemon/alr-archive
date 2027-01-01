// What the connection map looks like, shared by the map for a few dozen points (map.inline.ts) and
// the one for hundreds (mapbig.inline.ts).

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
export const FACE = ["..f....f..", ".ff....ff.", "fff....fff", "..........", "f..f..f..f", "ffffffffff", ".fff..fff."]
const BATS = [
  ["..#..........#..", ".##...#..#...##.", "####..####..####", "################", "################", "##.##.####.##.##", "#...#..##..#...#", ".......##......."],
  ["......#..#......", "......####......", ".....######.....", "..############..", ".##############.", "####..####..####", "###....##....###", "##............##"],
]

export type MapPoint = { id: string; name: string; kind: string; type: string; text: string; href?: string; img?: string; esc?: string; stability?: string }
export type MapJoin = { a: string; b: string; why: string; quiet: boolean }

// A filter covers more than one kind of point.
export const group = (k: string) => (k === "unfiled" ? "reality" : k === "hub" || k === "foe" ? "group" : k === "idea" ? "system" : k)

// "still" is for people who have asked for less movement.
export function mapLook(season: string, still: boolean) {
  const look: Look | undefined = LOOKS[season]
  const COLORS: Record<string, string> = { echo: "233,154,126", reality: "143,222,211", unfiled: "143,222,211", device: "120,176,190", group: "204,120,92", hub: "204,120,92", foe: "230,90,62", idea: "214,204,190", system: "150,142,132", story: "255,236,200" }
  Object.assign(COLORS, look?.colors)

  // Around the Initiative: dotted rings, a spider's web, strings of lights, or a clock at the real time.
  const rings = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number) => {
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
          g.fillStyle = look!.signals[i % 4]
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
  const sky = (g: CanvasRenderingContext2D, w: number, h: number, time: number) => {
    if (season === "newyear")
      for (let n = 0; n < 4; n++) {
        const age = still ? 0.45 : (time / 3.2 + n * 0.27) % 1
        const turn = still ? n : Math.floor(time / 3.2 + n * 0.27) * 5 + n
        const x = w * (0.08 + ((turn * 0.618034 + n * 0.21) % 1) * 0.84), y = h * (0.12 + ((turn * 0.754878) % 1) * 0.6)
        g.fillStyle = look!.signals[turn % 5]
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

  return { look, COLORS, rings, sky }
}
