import fs from "node:fs/promises"
import path from "node:path"
import satori from "satori"
import sharp from "sharp"
import { ALR_LOGO_PATH } from "../../components/broadcast/art"
import { isUnlisted } from "../../util/ads"
import { getShare, Share, SITE } from "../../util/share"
import { QuartzEmitterPlugin } from "../types"

// The picture shown when a page is shared: its art, its number and name, and the logo. 1200 × 630,
// the size every network asks for, and JPG because some of them can't show WebP.
const W = 1200
const H = 630

const box = (style: Record<string, unknown>, children?: unknown) => ({ type: "div", props: { style: { display: "flex", ...style }, children } })

async function draw(s: Share, fonts: any) {
  const logo = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480"><path fill="#cc785c" fill-rule="evenodd" d="${ALR_LOGO_PATH}"/></svg>`).toString("base64")}`
  const size = s.name.length > 34 ? 60 : s.name.length > 22 ? 74 : 88
  const words = await satori(
    box({ width: W, height: H, flexDirection: "column", justifyContent: "flex-end", padding: "0 60px 50px", color: "#ede8de", fontFamily: "Inter" }, [
      box({ fontFamily: "VT323", fontSize: 50, lineHeight: 1, color: "#f0a88e" }, s.tag),
      box({ marginTop: 6, fontSize: size, fontWeight: 700, lineHeight: 1.06, letterSpacing: "-0.03em", maxWidth: 1040 }, s.name),
      box({ marginTop: 26, alignItems: "center", fontSize: 28, fontWeight: 600 }, [
        { type: "img", props: { src: logo, width: 42, height: 36 } },
        box({ marginLeft: 14 }, SITE),
        box({ marginLeft: 18, color: "#b9b0a3", fontWeight: 500 }, "alrinitiative.com"),
      ]),
    ]) as any,
    { width: W, height: H, fonts },
  )
  const shade = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".18" stop-color="#0d0f0f" stop-opacity="0"/><stop offset=".58" stop-color="#0d0f0f" stop-opacity=".8"/><stop offset="1" stop-color="#0d0f0f" stop-opacity=".97"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`
  return sharp(s.art)
    .resize(W, H, { fit: "cover", position: s.art.includes("/banner-") ? "right" : "centre" })
    .flatten({ background: "#0d0f0f" })
    .composite([{ input: Buffer.from(shade) }, { input: Buffer.from(words) }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer()
}

export const ShareCards: QuartzEmitterPlugin = () => ({
  name: "ShareCards",
  async *emit(ctx, content) {
    const font = (file: string) => fs.readFile(`quartz/static/fonts/${file}`)
    const fonts = [
      { name: "VT323", data: await font("vt323-400.ttf"), weight: 400 },
      { name: "Inter", data: await font("inter-500.ttf"), weight: 500 },
      { name: "Inter", data: await font("inter-600.ttf"), weight: 600 },
      { name: "Inter", data: await font("inter-700.ttf"), weight: 700 },
    ]
    const files = content.map(([, file]) => file.data)
    const cards = new Map<string, Share>()
    for (const file of [{ slug: "index", filePath: "index" } as any, ...files]) {
      if (isUnlisted(file.slug)) continue
      const share = getShare(file, files, ctx.allSlugs as string[])
      cards.set(share.card, share)
    }
    await fs.mkdir(path.join(ctx.argv.output, "static/share"), { recursive: true })
    for (const share of cards.values()) {
      const to = path.join(ctx.argv.output, share.card)
      try {
        await fs.writeFile(to, await draw(share, fonts))
      } catch (err) {
        // One bad picture shouldn't stop the site from being published.
        console.warn(`No share picture for "${share.name}" (${share.art}): ${err}`)
        await fs.writeFile(to, await draw({ ...share, art: "quartz/static/site/banner-home.jpg" }, fonts))
      }
      yield to as any
    }
  },
  async *partialEmit() {},
})
