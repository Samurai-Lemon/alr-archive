import { QuartzComponent, QuartzComponentConstructor } from "./types"
import { PageHead } from "./ALRIcon"
// @ts-ignore
import script from "./scripts/newsletter.inline"

// The Newsletter page. Sign-ups go straight to the "Newsletter page" form in Kit (kit.com), which
// keeps the list, sends the "confirm your email" message and sends the issues. Nothing is stored here.
const FORM = "https://app.kit.com/forms/10432341/subscriptions"

export const isNewsletter = (page: any) => page.fileData.slug === "Newsletter"

const Newsletter: QuartzComponent = () => (
  <div class="alr-list-page">
    <PageHead title="Newsletter" sub="Word from the Archive, sent to your inbox." scene="newsletter" />
    <section class="alr-news">
      <div class="alr-news-main">
        <p class="alr-news-name">THE LATE SIGNAL</p>
        <h2>Know when something new is filed</h2>
        <p>New files, a story to read, and a note from inside the Archive. One email a month at most.</p>
        {/* Works without JavaScript too: the form then opens Kit's own page. */}
        <form id="alr-news-form" action={FORM} method="post">
          <label for="alr-news-email">Your email</label>
          <div>
            <input id="alr-news-email" name="email_address" type="email" autocomplete="email" placeholder="name@example.com" aria-describedby="alr-news-note" required />
            <button type="submit" class="alr-btn alr-btn-pri">Sign me up</button>
          </div>
          <p id="alr-news-note" role="status">Free. Leave any time with one click.</p>
        </form>
        <div class="alr-news-done" id="alr-news-done" role="status" tabIndex={-1} hidden>
          <strong></strong>
          <span></span>
        </div>
        <p class="alr-small">
          Sent with <a href="https://kit.com" target="_blank" rel="noopener">Kit</a>. See our <a href="/Protocols/Privacy" class="internal">privacy page</a>.
        </p>
      </div>
      <div class="alr-news-look" aria-hidden="true">
        <div>
          <p>THE LATE SIGNAL<i>NO. 1</i></p>
          <img src="/Images/ECHO-000.webp" alt="" />
          <strong>The Archive is open</strong>
          <span>When a reality collapses, something stays behind. We keep a file on every one we can confirm.</span>
        </div>
      </div>
    </section>
    <div class="alr-news-in">
      <div><strong>New files</strong><span>Echoes and reality reports, as they’re added.</span></div>
      <div><strong>A story</strong><span>Short fiction set in the Archive.</span></div>
      <div><strong>A note from inside</strong><span>Something the Director only tells the mailing list.</span></div>
    </div>
  </div>
)
Newsletter.displayName = "ALRNewsletter"
Newsletter.afterDOMLoaded = script

export default (() => Newsletter) satisfies QuartzComponentConstructor
