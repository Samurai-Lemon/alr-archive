// Recordings and pictures inside entries and stories (built by plugins/transformers/media.ts).

const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>'
const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.2"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.2"/></svg>'
const BARS = 72
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

// The loudness of a recording, as bar heights in percent. Very large files keep the flat line,
// because reading them whole would be too much for a phone.
async function loudness(src: string): Promise<number[] | undefined> {
  const res = await fetch(src)
  if (!res.ok || Number(res.headers.get("content-length") ?? 0) > 12e6) return
  const sound = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(await res.arrayBuffer())
  const wave = sound.getChannelData(0)
  const step = wave.length / BARS
  const bars = [...Array(BARS)].map((_, i) => {
    let sum = 0
    const from = Math.floor(i * step), to = Math.floor((i + 1) * step)
    for (let k = from; k < to; k++) sum += wave[k] * wave[k]
    return Math.sqrt(sum / Math.max(1, to - from))
  })
  const top = Math.max(...bars)
  return top ? bars.map((b) => Math.round(8 + 92 * (b / top))) : undefined
}

function wireRecording(box: HTMLElement, signal: AbortSignal) {
  const audio = box.querySelector("audio")!
  const button = box.querySelector<HTMLButtonElement>(".alr-rec-play")!
  const time = box.querySelector<HTMLElement>(".alr-rec-time")!
  const slider = box.querySelector("input")!
  const wave = box.querySelector<HTMLElement>(".alr-rec-wave > span")!
  const title = box.querySelector("strong")!.textContent ?? ""
  wave.innerHTML = "<i></i>".repeat(BARS)
  const bars = [...wave.children] as HTMLElement[]
  let drawn = false
  let failed = false

  const show = () => {
    if (failed) return
    const total = Number.isFinite(audio.duration) ? audio.duration : 0
    const at = audio.currentTime
    bars.forEach((b, i) => b.classList.toggle("on", at > 0 && total > 0 && i / BARS < at / total))
    time.textContent = total ? `${clock(at)} / ${clock(total)}` : clock(at)
    slider.max = String(total || 1)
    slider.value = String(at)
    slider.setAttribute("aria-valuetext", total ? `${clock(at)} of ${clock(total)}` : clock(at))
  }
  const label = () => {
    button.innerHTML = audio.paused ? PLAY : PAUSE
    button.setAttribute("aria-label", `${audio.paused ? "Play" : "Pause"}: ${title}`)
  }
  const fail = () => {
    failed = true
    time.textContent = "Can't play this one"
  }
  const on = (el: HTMLElement, names: string, run: () => void) => names.split(" ").forEach((n) => el.addEventListener(n, run, { signal }))

  on(button, "click", () => {
    if (!audio.paused) return audio.pause()
    failed = false
    audio.play().catch((e) => e.name !== "AbortError" && fail())
    if (drawn) return
    drawn = true
    loudness(audio.src)
      .then((l) => !signal.aborted && l?.forEach((h, i) => (bars[i].style.height = `${h}%`)))
      .catch(() => {}) // the line just stays flat
  })
  on(audio, "play", () => {
    // Only one at a time.
    document.querySelectorAll<HTMLAudioElement>(".alr-rec audio").forEach((a) => a !== audio && a.pause())
    label()
  })
  on(audio, "pause", label)
  on(audio, "timeupdate loadedmetadata durationchange", show)
  on(audio, "error", fail)
  on(audio, "ended", () => {
    audio.currentTime = 0
    show()
  })
  on(slider, "input", () => {
    audio.currentTime = Number(slider.value)
    show()
  })
  signal.addEventListener("abort", () => audio.pause())
  audio.controls = false
  box.classList.add("is-ready")
  label()
  if (audio.error) fail()
  else show()
}

function openPicture(list: HTMLElement[], at: number, signal: AbortSignal) {
  const box = document.createElement("dialog")
  box.className = "alr-look"
  box.setAttribute("aria-label", "Picture")
  box.innerHTML =
    '<img alt=""><div><p></p><button type="button" data-step="-1" aria-label="Previous picture">←</button><button type="button" data-step="1" aria-label="Next picture">→</button><button type="button" data-close>Close</button></div>'
  const show = (step: number) => {
    at = (at + step + list.length) % list.length
    const from = list[at].querySelector("img")!
    Object.assign(box.querySelector("img")!, { src: from.src, alt: from.alt })
    box.querySelector("p")!.textContent = list[at].querySelector("span")!.textContent
  }
  box.querySelectorAll<HTMLElement>("[data-step]").forEach((b) => {
    b.hidden = list.length < 2
    b.addEventListener("click", () => show(Number(b.dataset.step)))
  })
  box.addEventListener("keydown", (e) => {
    if (list.length < 2) return
    if (e.key === "ArrowLeft") show(-1)
    if (e.key === "ArrowRight") show(1)
  })
  box.addEventListener("click", (e) => {
    const t = e.target as HTMLElement
    if (t === box || t.closest("[data-close]")) box.close()
  })
  box.addEventListener("close", () => box.remove())
  signal.addEventListener("abort", () => box.remove())
  document.body.append(box)
  show(0)
  box.showModal()
}

document.addEventListener("nav", () => {
  const page = new AbortController()
  const { signal } = page
  document.querySelectorAll<HTMLElement>("article .alr-rec").forEach((box) => wireRecording(box, signal))
  document.querySelectorAll<HTMLElement>("article .alr-pics").forEach((row) => {
    const list = [...row.querySelectorAll("button")]
    list.forEach((b, i) => b.addEventListener("click", () => openPicture(list, i, signal), { signal }))
  })
  window.addCleanup(() => page.abort())
})
