import { Link } from 'react-router-dom'
import { huidigeCase } from '../data'
import { icoon } from '../hulp'
import CaseKop from '../components/CaseKop'
import TerugKnop from '../components/TerugKnop'

/*
  Figma: MacBook Air - 2. Uitleg van de case met een video.
  De video bestaat nog niet. Zodra die er is: zet het bestand in assets en vervang het
  blok 'ch-video' door <video controls src={...} />.
*/
function CaseIntro() {
  return (
    // menu links = sidebar (Challenges.tsx)
    <section className="ch-inhoud">
      <div className="ch-pagina">
        <TerugKnop naar="/challenge/kies">Back to mode selection</TerugKnop>
        <CaseKop metOpdracht />
        <div className="ch-video">
          <div className="ch-video-titel">
            <p className="ch-casekop-code">CASE {huidigeCase.code} / ACTIVE</p>
            <p>{huidigeCase.titel}</p>
          </div>
          <p className="ch-video-leeg">Video coming soon</p>
          <Link to="/challenge/vragen" className="ch-rapportknop">
            OPEN POLICE REPORT
            <img src={icoon('pijl')} alt="" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default CaseIntro
