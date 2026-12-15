import { Link } from 'react-router-dom'
import CaseKop from '../components/CaseKop'
import TerugKnop from '../components/TerugKnop'

function ChapterTransition() {
  return (
    <section className="ch-inhoud">
      <div className="ch-pagina">

        <TerugKnop naar="/challenge/vragen">
          Terug naar de vragen
        </TerugKnop>

        <CaseKop />

        <div className="ch-transition">

          <div className="ch-transition-label">
            <span className="ch-check">✓</span>
            <span>CHAPTER VOLTOOID</span>
          </div>

          <div className="ch-transition-heading">
            <h2>Nieuwe context</h2>
            <div className="ch-title-line"></div>
          </div>

          <p className="ch-transition-uitleg">
            Bekijk de video's hieronder om de nieuwe
            context te ontdekken voordat je aan de
            volgende challenge begint.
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