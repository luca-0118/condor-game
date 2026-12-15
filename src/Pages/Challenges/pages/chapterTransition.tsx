import { Link } from 'react-router-dom'
import CaseKop from '../components/CaseKop'
import TerugKnop from '../components/TerugKnop'

function ChapterTransition() {
  return (
    <section className="ch-inhoud">
      <div className="ch-pagina">

        <TerugKnop naar="/challenge/vragen">
          Back to the questions
        </TerugKnop>

        <CaseKop />

        <div className="ch-transition">

          <div className="ch-transition-label">
            <span className="ch-check">✓</span>
            <span>CHAPTER COMPLETED</span>
          </div>

          <div className="ch-transition-heading">
            <h2>New context</h2>
            <div className="ch-title-line"></div>
          </div>

          <p className="ch-transition-uitleg">
            Watch the videos below to discover the new
            context before you start the next
            challenge.
          </p>

          <div className="ch-transition-videos">
            <div className="ch-video">

              <div className="ch-video-overlay"></div>

              <span className="ch-video-play">
                ▶
              </span>

              <p></p>

            </div>
          </div>

         

          <div className="ch-transition-footer">
            <Link
              to="/challenge/vragen"
              className="ch-rapportknop ch-next-chapter"
            >
              START NEXT CHAPTER
              <span>❯</span>
            </Link>
          </div>

        </div>
      </div>
    </section>
  )
}

export default ChapterTransition