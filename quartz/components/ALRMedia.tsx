import { QuartzComponent, QuartzComponentConstructor } from "./types"
// @ts-ignore
import script from "./scripts/media.inline"

// Runs the recording players and picture viewers that plugins/transformers/media.ts puts in pages.
const ALRMedia: QuartzComponent = () => null
ALRMedia.afterDOMLoaded = script

export default (() => ALRMedia) satisfies QuartzComponentConstructor
