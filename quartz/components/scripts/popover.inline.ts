import { normalizeRelativeURLs } from "../../util/path"
import { fetchCanonical } from "./util"

// The preview card shown when you hover a link to another page. It is put together from parts of
// that page (picture, title, key facts, text) instead of showing the whole page in a small box.
// Styles are in ../styles/popover.scss.

const p = new DOMParser()
const CARD_HEIGHT = 500
const HEADER_HEIGHT = 64
let activeAnchor: HTMLAnchorElement | null = null
let hideTimer: ReturnType<typeof setTimeout> | undefined
let lastClick = [-99, -99]

const text = (el: Element | null | undefined) => (el?.textContent ?? "").trim().replace(/\s+/g, " ")

function make(tag: string, className: string, content?: string) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (content) el.textContent = content
  return el
}

function picture(src: string, position = "") {
  const img = document.createElement("img")
  img.src = src
  img.alt = ""
  img.style.objectPosition = position
  return img
}

// Echo art, a device blueprint, a report's number, or the page's own banner. Banners keep their
// /static/site/banner-*.jpg address, which is what lets seasons.scss swap in the holiday ones.
function buildPicture(html: Document, isList: boolean) {
  const box = make("div", "alr-peek-pic alr-tape")
  const hero = html.querySelector<HTMLElement>(".alr-echo-hero-img")
  const art = hero?.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1]
  const blueprint = html.querySelector(".alr-read-photo .alr-read-img")?.getAttribute("src")
  const strip = html.querySelector(".alr-band-strip")
  const banner = html.querySelector<HTMLImageElement>(".alr-band-pic > img")
  const emblem = html.querySelector(".ordo-hero-emblem svg, .alr-band-pic > svg")
  let label = text(html.querySelector(".alr-band-pic > b"))

  if (art) {
    box.append(picture(art, "50% 22%"))
    label = text(hero!.querySelector(".alr-osd-tr"))
  } else if (hero) {
    box.append(make("b", "", text(hero.querySelector(".alr-nosig")) || text(hero)))
  } else if (blueprint) {
    box.append(picture(blueprint))
  } else if (strip) {
    box.append(strip.cloneNode(true))
  } else if (banner) {
    box.append(picture(banner.getAttribute("src")!, banner.style.objectPosition))
  } else if (emblem) {
    box.append(emblem.cloneNode(true))
  } else if (isList) {
    box.append(picture("/static/site/banner-home.jpg"))
  } else {
    return null
  }

  box.append(make("i", "", "PLAY ▶"))
  if (label) box.append(make("i", "", label))
  return box
}

function buildFacts(html: Document) {
  const facts = [...html.querySelectorAll(".alr-echo-tile, .alr-mod-details > div")]
    .map((tile) => {
      const value = tile.querySelector("dd")?.cloneNode(true) as HTMLElement | undefined
      value?.querySelectorAll(".alr-echo-tile-sub").forEach((el) => el.remove())
      return [text(tile.querySelector("dt")), text(value)]
    })
    .filter(([name, value]) => name && value && value.length < 30)
  const main = ["Class", "Stability", "Status"].flatMap((n) => facts.filter((f) => f[0] === n))
  const shown = main.length === 3 ? main : facts.slice(0, 3)
  if (shown.length === 0) return null

  const list = make("dl", "alr-peek-facts")
  for (const [name, value] of shown) {
    const row = make("div", "")
    row.append(make("dt", "", name), make("dd", "", value))
    list.append(row)
  }
  return list
}

function buildText(html: Document) {
  const body = make("div", "alr-peek-body")
  const article = html.querySelector("article.popover-hint, .popover-hint > article")
  if (!article) return body
  body.append(...article.cloneNode(true).childNodes)
  body
    .querySelectorAll("h1, hr, script, style, .alr-rec, [role='anchor']")
    .forEach((el) => el.remove())
  // the facts and the blueprint are already at the top of the card
  const first = body.firstElementChild
  if (first?.matches("blockquote.callout")) first.remove()
  if (html.querySelector(".alr-read-photo")) {
    const img = body.querySelector("img")
    ;(img?.closest("p") ?? img)?.remove()
  }
  return body
}

// Pages that are lists (the registries, Guide, Mods, folders) show what is in the list.
function buildList(html: Document) {
  const rows = new Map<string, { href: string; about: string }>()
  const add = (link: Element | null, name: string, about = "") => {
    const href = link?.getAttribute("href")
    if (href && name && !rows.has(name)) rows.set(name, { href, about })
  }
  html.querySelectorAll(".page-header a.internal:not([hidden])").forEach((a) => {
    const name = a.querySelector("strong")
    const about = a.querySelector(".alr-rcard-desc, .alr-story-open") ?? name?.nextElementSibling
    add(a, text(name), text(about))
  })
  html.querySelectorAll(".alr-mod-card").forEach((card) => {
    const about = text(card.querySelector(".alr-mod-card-sum"))
    add(card.querySelector("a.internal"), text(card.querySelector(".alr-mod-card-title")), about)
  })
  if (rows.size === 0) {
    html.querySelectorAll(".page-listing li h3 a").forEach((a) => add(a, text(a)))
  }
  if (rows.size === 0) return null

  const list = make("ul", "alr-peek-list")
  for (const [name, { href, about }] of rows) {
    const link = make("a", "") as HTMLAnchorElement
    link.setAttribute("href", href)
    link.append(make("strong", "", name))
    if (about) link.append(make("span", "", about))
    const item = make("li", "")
    item.append(link)
    list.append(item)
  }
  return list
}

function buildCard(html: Document, href: string) {
  const title = text(
    html.querySelector(
      ".alr-echo-hero-title, .alr-ph-title, .alr-mod-title, .ordo-hero-title, .popover-hint h1",
    ),
  )
  const label = text(
    html.querySelector(".alr-echo-hero-id") ??
      html.querySelector(".ordo-hero .alr-echo-crumbs-current") ??
      html.querySelector(".alr-echo-crumbs a, .alr-crumbs a, .alr-crumbs") ??
      null,
  )
  const about = text(
    html.querySelector(".alr-echo-hero-desc, .alr-ph-sub, .alr-mod-sum, .ordo-hero-sub"),
  )
  const body = buildText(html)
  const isEmpty = text(body).length < 200
  const list = isEmpty ? buildList(html) : null
  const pic = buildPicture(html, list !== null)
  // nothing worth previewing, like the account page
  if (!title || (isEmpty && !list && !(pic && about))) return null

  const card = make("div", "alr-peek")
  const scroll = make("div", "alr-peek-scroll")
  const head = make("div", "alr-peek-head")
  if (label) head.append(make("span", "", label))
  head.append(make("strong", "", title))
  if (pic) scroll.append(pic)
  scroll.append(head)
  if (about) scroll.append(make("p", "alr-peek-about", about))
  const facts = buildFacts(html)
  if (facts) scroll.append(facts)
  if (list) scroll.append(list)
  else if (text(body) && text(body) !== about) scroll.append(body)

  const foot = make("div", "alr-peek-foot")
  const open = make("a", "", "Open page") as HTMLAnchorElement
  open.href = href
  foot.append(open)
  const mapHref = html.querySelector("a.alr-echo-hero-map")?.getAttribute("href")
  if (mapHref) {
    const map = make("a", "", "See on the map") as HTMLAnchorElement
    map.setAttribute("href", mapHref)
    foot.append(map)
  }
  const note = make("em", "")
  foot.append(note)
  card.append(scroll, foot)

  const update = () => {
    const room = scroll.scrollHeight - scroll.clientHeight
    const done = room > 4 ? scroll.scrollTop / room : 0
    card.style.setProperty("--done", `${done}`)
    card.classList.toggle("is-moved", scroll.scrollTop > (pic?.offsetHeight ?? 0))
    note.textContent = room <= 4 ? "" : done > 0.98 ? "End of page" : "Scroll for more"
  }
  scroll.addEventListener("scroll", update, { passive: true })
  card.addEventListener("peek", update)
  return card
}

// On whichever side of the link has more room. The card gets shorter to fit there, so it never
// covers the link itself.
function setPosition(link: HTMLElement, popover: HTMLElement, x: number, y: number) {
  const line =
    [...link.getClientRects()].find(
      (r) => x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 2 && y <= r.bottom + 2,
    ) ?? link.getBoundingClientRect()
  const above = line.top - HEADER_HEIGHT
  const below = window.innerHeight - line.bottom
  const isBelow = below >= CARD_HEIGHT + 24 || below >= above
  const room = Math.max(isBelow ? below : above, 260)
  const card = popover.firstElementChild as HTMLElement
  const maxHeight = Math.min(CARD_HEIGHT, room - 24)
  card.style.maxHeight = `${maxHeight.toFixed()}px`
  card.classList.toggle("is-short", maxHeight < 450)

  const { offsetWidth: width, offsetHeight: height } = popover
  const top = isBelow ? line.bottom : line.top - height
  const left = Math.max(12, Math.min(line.left - 20, window.innerWidth - width - 24))
  popover.style.transform = `translate(${left.toFixed()}px, ${top.toFixed()}px)`
}

async function mouseEnterHandler(
  this: HTMLAnchorElement,
  { clientX, clientY }: { clientX: number; clientY: number },
) {
  if (this.dataset.noPopover === "true" || this.classList.contains("alr-btn")) return
  if (!window.matchMedia("(hover: hover)").matches) return
  // The page moved under a pointer that hasn't moved since its last click.
  if (Math.hypot(clientX - lastClick[0], clientY - lastClick[1]) < 2) return
  const link = (activeAnchor = this)

  const targetUrl = new URL(link.href)
  const hash = decodeURIComponent(targetUrl.hash)
  targetUrl.hash = ""
  targetUrl.search = ""
  const popoverId = `popover-${link.pathname}`

  function showPopover(popover: HTMLElement) {
    hidePopovers()
    setPosition(link, popover, clientX, clientY)
    popover.classList.add("active-popover")
    const open = popover.querySelector<HTMLAnchorElement>(".alr-peek-foot a")
    if (open) open.href = link.href

    const scroll = popover.querySelector(".alr-peek-scroll")
    if (!scroll) return
    const heading = hash
      ? scroll.querySelector<HTMLElement>(`#${CSS.escape(`popover-internal-${hash.slice(1)}`)}`)
      : null
    const head = scroll.querySelector<HTMLElement>(".alr-peek-head")!
    scroll.scrollTo({
      top: heading ? heading.offsetTop - head.offsetHeight - 12 : 0,
      behavior: "instant",
    })
    scroll.parentElement!.dispatchEvent(new Event("peek"))
  }

  const existing = document.getElementById(popoverId)
  if (existing) {
    showPopover(existing)
    return
  }

  const response = await fetchCanonical(targetUrl).catch((err) => {
    console.error(err)
  })
  if (!response?.ok) return
  const contentType = (response.headers.get("Content-Type") ?? "text/html").split(";")[0]

  let card: HTMLElement | null = null
  if (contentType.startsWith("image/")) {
    card = make("div", "alr-peek alr-peek-file")
    card.append(picture(targetUrl.toString()))
  } else if (contentType === "application/pdf") {
    card = make("div", "alr-peek alr-peek-file")
    const pdf = document.createElement("iframe")
    pdf.src = targetUrl.toString()
    card.append(pdf)
  } else if (contentType === "text/html") {
    const html = p.parseFromString(await response.text(), "text/html")
    normalizeRelativeURLs(html, targetUrl)
    // prefix all IDs inside popovers to prevent duplicates
    html.querySelectorAll("[id]").forEach((el) => {
      el.id = `popover-internal-${el.id}`
    })
    card = buildCard(html, link.href)
  }

  // the page may have been left, or the same preview opened twice, while it was loading
  if (!card || !link.isConnected || document.getElementById(popoverId)) return
  const popover = make("div", "popover")
  popover.id = popoverId
  popover.append(card)
  popover.addEventListener("mouseenter", () => clearTimeout(hideTimer))
  popover.addEventListener("mouseleave", hideSoon)
  document.body.appendChild(popover)
  if (activeAnchor === link) showPopover(popover)
}

function hidePopovers() {
  clearTimeout(hideTimer)
  document
    .querySelectorAll(".active-popover")
    .forEach((popover) => popover.classList.remove("active-popover"))
}

// a short wait, so the pointer can travel from the link onto the card
function hideSoon() {
  activeAnchor = null
  clearTimeout(hideTimer)
  hideTimer = setTimeout(hidePopovers, 160)
}

document.addEventListener("click", (e) => (lastClick = [e.clientX, e.clientY]), true)
document.addEventListener("mousemove", (e) => {
  if (Math.hypot(e.clientX - lastClick[0], e.clientY - lastClick[1]) >= 2) lastClick = [-99, -99]
})

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return
  activeAnchor = null
  hidePopovers()
})

document.addEventListener("prenav", () => {
  activeAnchor = null
  hidePopovers()
  document.querySelectorAll(".popover").forEach((popover) => popover.remove())
})

document.addEventListener("nav", () => {
  const links = [...document.querySelectorAll("a.internal")] as HTMLAnchorElement[]
  for (const link of links) {
    link.addEventListener("mouseenter", mouseEnterHandler)
    link.addEventListener("mouseleave", hideSoon)
    window.addCleanup(() => {
      link.removeEventListener("mouseenter", mouseEnterHandler)
      link.removeEventListener("mouseleave", hideSoon)
    })
  }
})
