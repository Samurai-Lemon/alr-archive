// Reader votes: the vote button on echoes, realities and stories, the Top rated page, and "Most votes"
// on the Stories page.
//
// Before turning this on, run supabase/migration_votes.sql in the Supabase SQL editor. While it is
// off, none of it is published: no page, no menu link, no buttons and no script.
export const VOTES_OPEN = false

export const TOP_RATED = "Top-Rated"

// How a file is written down in the votes table: ECHO-128, R-007, or the last part of a story's address.
// It stays the same when a page moves to another folder.
export const voteKey = (slug: string, title = "") => {
  const file = slug.split("/").pop()!
  if (slug.startsWith("Echoes/")) return `${title} ${slug}`.match(/ECHO-\d+/i)?.[0].toUpperCase() ?? file
  if (slug.startsWith("Reality-Reports/")) return `${title} ${slug}`.match(/R-\d+/i)?.[0].toUpperCase() ?? file
  return file
}
