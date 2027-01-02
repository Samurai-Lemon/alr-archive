import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { Icon } from "./ALRIcon"
import style from "./styles/footer.scss"

interface Options {
  links: Record<string, string>
}

export default ((opts?: Options) => {
  const Footer: QuartzComponent = ({ fileData }: QuartzComponentProps) => (
    <footer class="alr-foot">
      {/* On every page except the newsletter's own, which has the sign-up box. */}
      {fileData.slug !== "Newsletter" && (
        <div class="alr-foot-news">
          <div>
            <strong>Know when something new is filed</strong>
            <span>The Late Signal, our newsletter. One email a month at most.</span>
          </div>
          <a href="/Newsletter" class="internal alr-btn"><Icon name="newsletter" />Get the newsletter</a>
        </div>
      )}
      <div class="alr-foot-in">
        <span>What is lost will not be forgotten.</span>
        <nav aria-label="Site information">
          <a href="/About">About</a>
          <a href="/Protocols/Privacy">Privacy</a>
          <a href="/Protocols/License">License</a>
          <a href="/Protocols/Terms-of-Submission">Terms</a>
          <a href="https://www.instagram.com/alrinitiative" target="_blank" rel="noopener noreferrer">Instagram</a>
          {Object.entries(opts?.links ?? {}).map(([text, link]) => <a href={link}>{text}</a>)}
        </nav>
      </div>
    </footer>
  )
  Footer.css = style
  return Footer
}) satisfies QuartzComponentConstructor
