import { QuartzFilterPlugin } from "../types"
import { TOP_RATED, VOTES_OPEN } from "../../util/votes"

// Keeps the Top rated page off the site, and out of search, until voting is open.
export const HideUntilVoting: QuartzFilterPlugin<{}> = () => ({
  name: "HideUntilVoting",
  shouldPublish: (_ctx, [_tree, vfile]) => VOTES_OPEN || vfile.data?.slug !== TOP_RATED,
})
