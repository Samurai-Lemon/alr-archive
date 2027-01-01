import { ADS_APPROVED, showsAds } from "../util/ads"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// The "External Signal" sponsor slot at the end of About and Shop (pages set in util/ads.ts).
// Rendered on every page so the fill script is present after SPA navigation
// (body scripts are not re-run on nav). The slot markup only appears on those pages.
const ALRSponsorSlot: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const show = fileData.slug !== "index" && showsAds(fileData.slug) // Home has its own box
  if (!ADS_APPROVED) return null
  return (
    <>
      {show && (
        <aside class="alr-sponsor" aria-label="Sponsored">
          <div class="alr-sponsor-head">
            <span class="alr-sponsor-label">Sponsored • External Signal</span>
            <span class="alr-sponsor-tag">Not affiliated with the ALR Initiative</span>
          </div>
          <div class="alr-sponsor-box">
            <ins
              class="adsbygoogle"
              style="display:inline-block;width:300px;height:250px"
              data-ad-client="ca-pub-1009528022941792"
              data-ad-slot="6380168218"
            ></ins>
          </div>
          <div class="alr-sponsor-foot">Archive Initiative — Index Stable</div>
        </aside>
      )}
      <script
        dangerouslySetInnerHTML={{
          __html: `
(function () {
  if (window.__alrSponsorWired) return;
  window.__alrSponsorWired = true;
  var SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1009528022941792';
  var loaded = !!document.querySelector('script[src="' + SRC + '"]');
  function fill() {
    var slots = document.querySelectorAll('ins.adsbygoogle:not([data-alr-pushed])');
    // Someone who came in on a page without ads has not loaded Google's code yet.
    if (slots.length && !loaded) {
      loaded = true;
      var s = document.createElement('script');
      s.async = true; s.crossOrigin = 'anonymous'; s.src = SRC;
      document.head.appendChild(s);
    }
    for (var i = 0; i < slots.length; i++) {
      slots[i].setAttribute('data-alr-pushed', '1');
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    }
  }
  fill();
  document.addEventListener('nav', fill);
})();
`,
        }}
      />
    </>
  )
}

ALRSponsorSlot.displayName = "ALRSponsorSlot"
export default (() => ALRSponsorSlot) satisfies QuartzComponentConstructor
