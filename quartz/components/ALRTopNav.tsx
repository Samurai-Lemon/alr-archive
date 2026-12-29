import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// Right side of the top bar: sound, light/dark, account and "Submit an entry". Also holds the
// (hidden) button and backdrop that open the menu on phones.
//
// Contracts: AccountScript writes the visitor's name into #alr-topnav-account-label and shows
// #alr-topnav-account-dot; ALRMobileNav and ALRShop open the menu by clicking #alr-mobile-menu-btn.
const ALRTopNav: QuartzComponent = (_props: QuartzComponentProps) => {
  return (
    <>
      <button class="alr-mobile-menu-btn" id="alr-mobile-menu-btn" aria-label="Open menu" tabIndex={-1}></button>
      <div class="alr-mobile-overlay" id="alr-mobile-overlay"></div>

      <div class="alr-topnav">
        <button type="button" class="alr-top-icon" id="alr-sound-btn" aria-pressed="true" aria-label="Sound" title="Sound">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4z" />
            <path class="alr-sound-wave" d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path class="alr-sound-wave" d="M18.5 5.5a9 9 0 0 1 0 13" />
            <path class="alr-sound-off" d="M16 9l5 6M21 9l-5 6" />
          </svg>
        </button>
        <button type="button" class="alr-top-icon" id="alr-theme-btn" aria-pressed="true" aria-label="Dark mode" title="Dark mode">
          <svg class="alr-theme-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
          <svg class="alr-theme-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        </button>
        <a href="/Account" class="alr-top-link" id="alr-topnav-account-link">
          <span id="alr-topnav-account-label">Log In</span>
          <span class="alr-topnav-account-dot" id="alr-topnav-account-dot" style="display:none"></span>
        </a>
        <a href="/Submit-Echo" class="alr-btn alr-btn-pri alr-top-submit">Submit an entry</a>
      </div>

      <script dangerouslySetInnerHTML={{__html: `
(function() {
  if (window.__alrTopNavWired) return;
  window.__alrTopNavWired = true;

  function setMenu(open) {
    var sidebar = document.querySelector('.sidebar.left');
    var overlay = document.getElementById('alr-mobile-overlay');
    var more = document.getElementById('alr-mnav-more-btn');
    if (sidebar) sidebar.classList.toggle('alr-mobile-open', open);
    if (overlay) overlay.classList.toggle('alr-mobile-overlay-open', open);
    if (more) { more.classList.toggle('alr-mnav-active', open); more.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function isDark() {
    var saved = document.documentElement.getAttribute('saved-theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function syncTheme() {
    var btn = document.getElementById('alr-theme-btn');
    if (!btn) return;
    var dark = isDark();
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.classList.toggle('is-on', dark);
    btn.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  function syncSound() {
    var btn = document.getElementById('alr-sound-btn');
    if (!btn) return;
    var on = window.__ALR_SOUND_ENGINE__ ? window.__ALR_SOUND_ENGINE__.isEnabled() : localStorage.getItem('alr-sound-enabled') !== 'false';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('is-on', on);
    btn.title = on ? 'Sound on' : 'Sound off';
  }

  // One listener for the whole page, so it keeps working after page changes.
  document.addEventListener('click', function(ev) {
    var t = ev.target.closest ? ev.target : ev.target.parentElement;
    if (!t) return;
    if (t.closest('#alr-mobile-menu-btn')) {
      var sb = document.querySelector('.sidebar.left');
      setMenu(!(sb && sb.classList.contains('alr-mobile-open')));
    } else if (t.closest('#alr-mobile-overlay') || t.closest('.alr-sb-item') || t.closest('.alr-mnav-item')) {
      setMenu(false);
    } else if (t.closest('#alr-theme-btn')) {
      var real = document.querySelector('button.darkmode');
      if (real) { real.click(); setTimeout(syncTheme, 50); }
    } else if (t.closest('#alr-sound-btn')) {
      if (window.__ALR_SOUND_ENGINE__) window.__ALR_SOUND_ENGINE__.toggle();
      setTimeout(syncSound, 50);
    }
  });
  document.addEventListener('keydown', function(ev) { if (ev.key === 'Escape') setMenu(false); });

  function init() { setMenu(false); syncTheme(); syncSound(); }
  document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('nav', init);
  window.addEventListener('alr-sound-state-change', syncSound);
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['saved-theme'] });
})();
      `}} />
    </>
  )
}

ALRTopNav.displayName = "ALRTopNav"
export default (() => ALRTopNav) satisfies QuartzComponentConstructor
