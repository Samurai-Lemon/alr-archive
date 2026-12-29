import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Icon } from "./ALRIcon"

// Phone bottom bar: Home, Echoes, Search, Menu. Search opens the site search; Menu opens the
// sidebar as a full-screen list (see ALRTopNav's click handler).
const ALRMobileNav: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const slug = String(fileData?.slug ?? "")
  const home = slug === "index" || slug === ""
  const echoes = slug === "Index/ECHO-Registry" || slug.startsWith("Echoes/")
  return (
    <div class="alr-mnav">
      <a href="/" class={`alr-mnav-item internal${home ? " alr-mnav-active" : ""}`}>
        <span class="alr-mnav-icon"><Icon name="home" size={22} /></span>
        <span class="alr-mnav-label">Home</span>
      </a>
      <a href="/Index/ECHO-Registry" class={`alr-mnav-item internal${echoes ? " alr-mnav-active" : ""}`}>
        <span class="alr-mnav-icon"><Icon name="echoes" size={22} /></span>
        <span class="alr-mnav-label">Echoes</span>
      </a>
      <button type="button" class="alr-mnav-item" id="alr-mnav-search-btn">
        <span class="alr-mnav-icon"><Icon name="search" size={22} /></span>
        <span class="alr-mnav-label">Search</span>
      </button>
      <button type="button" class="alr-mnav-more" id="alr-mnav-more-btn" aria-expanded="false">
        <span class="alr-mnav-icon"><Icon name="menu" size={22} /></span>
        <span class="alr-mnav-label">Menu</span>
      </button>
      <script
        dangerouslySetInnerHTML={{
          __html: `
(function() {
  if (window.__alrMnavWired) return;
  window.__alrMnavWired = true;
  document.addEventListener('click', function(ev) {
    var t = ev.target.closest ? ev.target : ev.target.parentElement;
    if (!t) return;
    var id = t.closest('#alr-mnav-search-btn') ? '.search-button' : t.closest('#alr-mnav-more-btn') ? '#alr-mobile-menu-btn' : '';
    var btn = id && document.querySelector(id);
    // After this click finishes, so the search box doesn't treat it as a click outside.
    if (btn) setTimeout(function() { btn.click(); }, 0);
  });
})();
          `,
        }}
      />
    </div>
  )
}

ALRMobileNav.displayName = "ALRMobileNav"
export default (() => ALRMobileNav) satisfies QuartzComponentConstructor
