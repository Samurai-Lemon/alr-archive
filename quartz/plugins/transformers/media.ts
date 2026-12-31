import { Element, ElementContent, Root } from "hast"
import { toString } from "hast-util-to-string"
import { QuartzTransformerPlugin } from "../types"

// Recordings and captioned pictures in any note.
//   ![[corridor-walk.mp3|Corridor walk, second survey]]   a player with that title
//   > [!transcript]- What you hear                        straight after a recording: goes inside its box
//   ![[some-picture.webp|What it shows]]                  a picture with a caption that opens full size;
//                                                         several in a row sit side by side
// A picture without a caption is left as it is. Styles are in styles/stories.scss, and
// scripts/media.inline.ts makes the buttons work.

const el = (tagName: string, properties: Element["properties"], ...children: ElementContent[]): Element => ({ type: "element", tagName, properties, children })
const text = (value: string): ElementContent => ({ type: "text", value })
const isBlank = (n: { type: string; value?: string }) => n.type === "text" && !n.value!.trim()

// What a paragraph holds, if it is nothing but the given tag.
const only = (n: any, tag: string): Element[] | undefined => {
  if (n?.type !== "element" || n.tagName !== "p") return
  const inside = n.children.filter((c: any) => !isBlank(c) && c.tagName !== "br")
  return inside.length && inside.every((c: any) => c.tagName === tag) ? inside : undefined
}
const isTranscript = (n: any) => n?.tagName === "blockquote" && n.properties?.dataCallout === "transcript"
const part = (n: Element, name: string) => n.children.find((c): c is Element => c.type === "element" && String(c.properties?.className ?? "").split(/[ ,]/).includes(name))

function recording(audio: Element, words?: Element): Element {
  const src = String(audio.properties.src)
  const title = String(audio.properties.title ?? "") || decodeURIComponent(src.split("/").pop()!).replace(/\.\w+$/, "").replace(/[-_]+/g, " ")
  const box = el(
    "section",
    { className: ["alr-rec"], ariaLabel: `Recording: ${title}` },
    el(
      "div",
      { className: ["alr-rec-row"] },
      el("button", { type: "button", className: ["alr-rec-play"], ariaLabel: `Play: ${title}` }),
      el("div", { className: ["alr-rec-head"] }, el("strong", {}, text(title)), el("span", { className: ["alr-rec-time"] })),
      el("div", { className: ["alr-rec-wave"] }, el("span", { ariaHidden: "true" }), el("input", { type: "range", min: "0", max: "1", step: "any", value: "0", ariaLabel: "Position in the recording" })),
    ),
    el("audio", { src, controls: true, preload: "metadata" }),
  )
  if (words) {
    const head = part(words, "callout-title")
    const label = head ? toString(head).trim() : ""
    box.children.push(el("details", {}, el("summary", {}, text(!label || /^transcript$/i.test(label) ? "Read the words" : label)), ...(part(words, "callout-content")?.children ?? [])))
  }
  return box
}

const picture = (img: Element) =>
  el("button", { type: "button" }, { ...img, properties: { src: img.properties.src, alt: img.properties.alt, loading: "lazy" } }, el("span", {}, text(String(img.properties.alt))))

function upgrade(parent: Root | Element) {
  const out: any[] = []
  const list = parent.children as any[]
  for (let i = 0; i < list.length; i++) {
    const n = list[i]
    const next = () => {
      let j = i + 1
      while (list[j] && isBlank(list[j])) j++
      return j
    }
    const sounds = n.tagName === "audio" ? [n] : only(n, "audio")
    if (sounds) {
      sounds.forEach((a, k) => {
        const j = next()
        const words = k === sounds.length - 1 && isTranscript(list[j]) ? list[j] : undefined
        out.push(recording(a, words))
        if (words) i = j
      })
      continue
    }
    const captioned = (p: any) => {
      const found = only(p, "img")
      return found?.every((m) => String(m.properties.alt ?? "").trim()) ? found : undefined
    }
    const pics = captioned(n)
    if (pics) {
      for (let more; (more = captioned(list[next()])); ) {
        pics.push(...more)
        i = next()
      }
      out.push(el("div", { className: pics.length === 1 ? ["alr-pics", "is-one"] : ["alr-pics"] }, ...pics.map(picture)))
      continue
    }
    if (n.type === "element") upgrade(n)
    out.push(n)
  }
  parent.children = out
}

export const Media: QuartzTransformerPlugin = () => ({
  name: "Media",
  htmlPlugins: () => [() => (tree: Root) => upgrade(tree)],
})
