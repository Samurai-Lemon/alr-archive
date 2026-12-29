import { QuartzComponent, QuartzComponentConstructor } from "./types"
import style from "./styles/footer.scss"

interface Options {
  links: Record<string, string>
}

export default ((opts?: Options) => {
  const Footer: QuartzComponent = () => (
    <footer class="alr-foot">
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
