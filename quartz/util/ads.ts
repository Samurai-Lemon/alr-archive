// Where Google's ad code goes, and which pages stay out of search results.

// Turn this on once AdSense has approved the site: it shows the "Sponsored" boxes on Home, About and Shop.
export const ADS_APPROVED = false

// The only pages with ads. Google's code goes on no other page, so nothing can show up elsewhere.
const AD_PAGES = new Set(["index", "About", "Shop"])
export const showsAds = (slug = "") => ADS_APPROVED && AD_PAGES.has(slug)

// Before approval Google still needs to find the code, but not on the Shop, which has little to read.
export const hasAdCode = (slug = "") => showsAds(slug) || slug === "index" || slug === "About"

// Private pages, one-off lookups, tag lists, and folder lists that have no note of their own.
export const isUnlisted = (slug = "", hasNote = true) =>
  /^(404|Account|Admin|cert|tags\/.*)$/i.test(slug) || (!hasNote && slug.endsWith("/index"))
