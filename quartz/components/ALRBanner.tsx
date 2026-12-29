import { QuartzComponent, QuartzComponentConstructor } from "./types"

// Reading pages get their breadcrumb and heading from ALRReading; this only keeps a small gap
// above the few pages that have neither (folder and tag lists show the plain page title).
const ALRBanner: QuartzComponent = () => <div class="alr-crumbs-gap"></div>
ALRBanner.displayName = "ALRBanner"
export default (() => ALRBanner) satisfies QuartzComponentConstructor
