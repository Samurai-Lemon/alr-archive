import { QuartzComponent, QuartzComponentConstructor } from "./types"

// Class filter on the Echo registry. Rendered on every page (afterBody) and driven by one
// document listener plus "nav", because scripts inside a page's own markup don't re-run when the
// visitor arrives through a link.
const ALRRegistryScript: QuartzComponent = () => (
  <script
    dangerouslySetInnerHTML={{
      __html: `
(function() {
  if (window.__alrRegistryWired) return;
  window.__alrRegistryWired = true;

  function show(cls) {
    var root = document.getElementById('alr-echo-registry-root');
    if (!root) return;
    if (!root.querySelector('.alr-seg [data-class="' + cls + '"]')) cls = 'all';
    root.querySelectorAll('.alr-seg button').forEach(function(b) {
      var on = b.dataset.class === cls;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    root.querySelectorAll('.alr-erow').forEach(function(r) { r.hidden = cls !== 'all' && r.dataset.class !== cls; });
    document.querySelectorAll('.alr-tree a[data-class]').forEach(function(a) { a.classList.toggle('active', a.dataset.class === cls); });
  }
  function fromUrl() {
    var c = (new URLSearchParams(location.search).get('class') || 'all').toUpperCase();
    show(/^[A-Z]{3}$/.test(c) && c !== 'ALL' ? c : 'all');
  }

  document.addEventListener('click', function(ev) {
    var b = ev.target.closest && ev.target.closest('#alr-echo-registry-root .alr-seg button');
    if (!b) return;
    var c = b.dataset.class;
    history.replaceState(history.state, '', location.pathname + (c === 'all' ? '' : '?class=' + c));
    show(c);
  });
  document.addEventListener('nav', fromUrl);
  document.addEventListener('DOMContentLoaded', fromUrl);
})();
      `,
    }}
  />
)

ALRRegistryScript.displayName = "ALRRegistryScript"
export default (() => ALRRegistryScript) satisfies QuartzComponentConstructor
