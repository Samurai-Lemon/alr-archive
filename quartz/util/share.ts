import { getEchoes, getRealities, getStories } from "./alrEntries"
import { isUnlisted } from "./ads"
import { unescapeHTML } from "./escape"

// What a page says about itself in Google results, browser tabs and shared links. The pages
// themselves don't change. plugins/emitters/shareCards.ts draws the picture from the same answer.
//
// An entry's own "description" property always wins. Otherwise echoes use their one-line summary,
// and other records the first full sentence of their text.
export type Share = {
  title: string // "Nightmare Stalker (ECHO-003)"
  description: string
  tag: string // small line on the picture: "ECHO-003"
  name: string // large line on the picture: "Nightmare Stalker"
  art: string // the picture behind them, from content/ or quartz/static/
  card: string // where the finished picture is served
}

export const SITE = "ALR Initiative"
const FROM = "the ALR Initiative, a fictional archive of collapsed realities"
const HOME = {
  title: "ALR Initiative: Archive of Lost Realities",
  description: "A fictional archive of collapsed realities. Read about the echoes they left behind, see how they connect, vote for your favorites and submit your own.",
}

// Pages that are tools or lists, with no text of their own to describe them.
const PAGES: Record<string, [title: string, description: string, banner: string]> = {
  About: ["About the archive", "What the ALR Initiative is, how the archive works, and how to take part. A good place to start if you're new.", "home"],
  Guide: ["Guide to the archive", "New here? How echoes are classified, how realities are rated, and what all the codes mean.", "guide"],
  Map: ["Connection map", "See how every echo, reality, device and division in the archive is joined together. Pick a point to follow its connections.", "home"],
  Shop: ["Shop", "Official merch from the Archive of Lost Realities.", "shop"],
  Newsletter: ["Newsletter", "The Late Signal: new files, a story and a note from inside the Archive, sent to your inbox. Free, and one email a month at most.", "newsletter"],
  Apps: ["Apps", "Free apps from the ALR Initiative.", "apps"],
  "Top-Rated": ["Top rated", "The echoes, stories and reality reports that readers voted for. Vote for your own favorites.", "home"],
  "label-creator": ["Free card grading label maker", "Make a print-ready grading label for any trading card, free, in your browser. Works with Cricut.", "grading"],
  "Index/ECHO-Registry": ["All echoes", "Every echo on file: the entities, objects, places and phenomena left behind when a reality collapses.", "home"],
  "Index/Reality-Registry": ["All reality reports", "Investigations of worlds that ended, and what was found in them afterward.", "realities"],
  "Stories/index": ["Stories", "Short fiction set in the Archive. Every story starts from something on record.", "stories"],
  "Equipment/index": ["Equipment", "The field equipment used to find echoes and record the last moments of a collapsing world.", "equipment"],
  "Mods/index": ["Minecraft mods", "Free Minecraft mods from the ALR Initiative.", "mods"],
  "Submit-Echo": ["Submit an echo", "Invented something that outlived its world? Send it in and it could join the archive.", "submit"],
  "Submit-Reality": ["Submit a reality report", "Describe a world that ended and what was left in it. Send your report in and it could join the archive.", "submit"],
  "Submit-Equipment": ["Submit a device", "Design a piece of field equipment for the archive and send it in.", "submit"],
  "Submit-Organization": ["Submit an organization", "Invent a group that belongs in the world of the archive and send it in.", "submit"],
  "Submit-Story": ["Submit a story", "Write short fiction set in the Archive, starting from anything on record.", "submit"],
  "Protocols/License": ["License", "How the archive's content may be used and shared.", "initiative"],
  "Protocols/Privacy": ["Privacy", "What the site collects, and why.", "initiative"],
  "Protocols/Terms-of-Submission": ["Terms of submission", "What to know before sending something to the archive.", "initiative"],
}

// Records whose first sentence reads badly out of context.
const ABOUT: Record<string, [title: string, description: string]> = {
  "Foundations/ALR/ALR-Initiative": ["Who we are", "The ALR Initiative documents what is left when a reality collapses. How it began, how it works and what it is looking for."],
  "Foundations/Opposition/Ordo-Damnatio-Memoriae": ["Ordo Damnatio Memoriae", "They work to erase what the Archive keeps. Everything the ALR Initiative has on the order that opposes it."],
  "Echoes/ECHOES": ["What is an echo?", "When a reality collapses, something is left behind. What echoes are, and how the archive records them."],
  "Equipment/A.L.I.C.E": ["A.L.I.C.E.", "The handheld that personnel use to share research and reach the records."],
  "Equipment/Echo-Scanner-Unit": ["Echo Scanner Unit", "Finds, analyzes and tracks echoes in the field."],
  "Equipment/Lastlight-Recorder": ["Lastlight Recorder", "Records the final observable state of a collapsing world."],
  "Systems/Echo-Classification-(EC)": ["Echo Classification (EC)", "Entity, object, location, phenomenon or event: how the archive sorts what collapsed realities leave behind."],
  "Systems/Echo-Stability-Classification-(ESC)": ["Echo Stability Classification (ESC)", "How unstable is an echo? The scale the archive uses, and what each level means."],
  "Systems/Reality-Collapse-Classification-(RCC)": ["Reality Collapse Classification (RCC)", "The different ways a reality can end, and how the archive tells them apart."],
  "Systems/Reality-Divergence-Scale-(RDS)": ["Reality Divergence Scale (RDS)", "How different is another reality from our own? The scale the archive uses to measure it."],
  "Systems/Reality-Tier-System-(RTS)": ["Reality Tier System (RTS)", "How the archive measures the size and complexity of a reality."],
}

const BANNERS: Record<string, string> = { Foundations: "initiative", Systems: "guide", "Archive-Documentation-Format": "submit", Equipment: "equipment", "Reality-Reports": "realities", Stories: "stories", Mods: "mods", Echoes: "home" }
const SECTIONS: Record<string, string> = { Foundations: "THE INITIATIVE", Systems: "GUIDE", "Archive-Documentation-Format": "GUIDE", Equipment: "EQUIPMENT", Mods: "MINECRAFT MOD", Echoes: "ECHOES" }

const banner = (name: string) => `quartz/static/site/banner-${name}.jpg`
const sentence = (s: string) => (s && !/[.!?…”"]$/.test(s) ? `${s}.` : s)
const shorten = (s: string, most = 175) => (s.length > most ? s.slice(0, most - 8).replace(/[\s,;:—–-]+\S*$/, "") + "…" : s)
const firstSentence = (text: string) => {
  // Skips headings and the "Document Authority: …" box at the top of each record.
  const line = text.split("\n").map((l) => l.trim()).find((l) => l.length > 70 && !/^[A-Z][\w /-]{2,30}:\s/.test(l) && !/^(This document|This entry|This page|Archive Notice)/.test(l))
  return line?.split(/(?<=[.!?])\s/)[0] ?? ""
}
const cardOf = (slug: string) => `/static/share/${slug.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "")}.jpg`

export function getShare(file: any, allFiles: any[], allSlugs: string[]): Share {
  const slug = String(file.slug ?? "")
  const home: Share = { ...HOME, tag: "FICTIONAL ARCHIVE", name: "Archive of Lost Realities", art: banner("home"), card: cardOf("home") }
  if (!file.filePath && !PAGES[slug]) return home // folder lists, tags and the 404 page
  if (slug === "index") return home

  const fm = (file.frontmatter ?? {}) as Record<string, unknown>
  const own = String(fm.socialDescription ?? fm.description ?? "").trim()
  const card = isUnlisted(slug) ? home.card : cardOf(slug) // private pages have no picture of their own
  const folder = slug.split("/")[0]
  const content = (src: string) => `content${decodeURI(src)}`

  const page = PAGES[slug]
  if (page) return { title: page[0], description: page[1], tag: SITE.toUpperCase(), name: page[0], art: banner(page[2]), card }

  const echo = getEchoes(allFiles, allSlugs).find((e) => e.slug === slug)
  const text = unescapeHTML(String(file.text ?? ""))
  if (echo) {
    const kind = echo.className.toLowerCase()
    return {
      title: `${echo.name} (${echo.id})`,
      description: `${sentence(shorten(echo.description || firstSentence(text), 130))} ${/^[aeiou]/.test(kind) ? "An" : "A"} ${kind} on file at ${FROM}.`.trim(),
      tag: echo.id,
      name: echo.name,
      art: echo.image ? content(echo.image) : banner("home"),
      card,
    }
  }
  const reality = getRealities(allFiles).find((r) => r.slug === slug)
  if (reality)
    return {
      title: `${reality.id}: ${reality.collapse}`,
      description: `${sentence(shorten(reality.description || firstSentence(text), 130))} A report from ${FROM}.`,
      tag: reality.id,
      name: reality.collapse,
      art: banner("realities"),
      card,
    }
  const story = getStories(allFiles, allSlugs).find((s) => s.slug === slug)
  if (story)
    return {
      title: `${story.title}, a story`,
      description: `${sentence(shorten(story.description || story.opening, 130))} ${story.example ? "An example story" : `A short story by ${story.author}`}, set in the Archive of Lost Realities.`,
      tag: story.example ? "EXAMPLE STORY" : "STORY",
      name: story.title,
      art: story.image ? content(story.image) : banner("stories"),
      card,
    }

  const name = ABOUT[slug]?.[0] ?? String(fm.title ?? slug.split("/").pop())
  const mod = fm.type === "mod"
  return {
    title: mod ? `${name}, a Minecraft mod` : name,
    description: shorten(sentence(own || ABOUT[slug]?.[1] || String(fm.summary ?? "").trim() || firstSentence(text)) || HOME.description),
    tag: SECTIONS[folder] ?? SITE.toUpperCase(),
    name: name.replace(/ \([A-Z]+\)$/, ""),
    art: banner(BANNERS[folder] ?? "home"),
    card,
  }
}
