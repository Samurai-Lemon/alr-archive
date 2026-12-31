import { QuartzComponent, QuartzComponentConstructor } from "./types"
// @ts-ignore
import script from "./scripts/season.inline"

// Halloween (Oct 1-31), Christmas (Dec 1-30) and New Year's (Dec 31 - Jan 7). Preview any
// time by adding ?hallow=1, ?xmas=1 or ?newyear=1 to an address; the preview lasts until the page is reloaded without it.
//
// The date check below runs before the page draws and sets data-season on <html>. From there:
//   • styles/seasons.scss changes the colors and swaps every banner for the one in static/seasons/
//   • scripts/season.inline.ts adds the lights, snow, bats or confetti, card decorations and the TV channel
// Nothing is added to the page during the rest of the year.
const ALRSeasons: QuartzComponent = () => null

ALRSeasons.beforeDOMLoaded = `
(function () {
  var d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate(), q = location.search;
  var season = /[?&]hallow=1\\b/.test(q) ? 'halloween'
    : /[?&]xmas=1\\b/.test(q) ? 'christmas'
    : /[?&]newyear=1\\b/.test(q) ? 'newyear'
    : md >= 1001 && md <= 1031 ? 'halloween'
    : md >= 1201 && md <= 1230 ? 'christmas'
    : md >= 1231 || md <= 107 ? 'newyear' : '';
  if (season) document.documentElement.setAttribute('data-season', season);
})();
`
ALRSeasons.afterDOMLoaded = script

export default (() => ALRSeasons) satisfies QuartzComponentConstructor
