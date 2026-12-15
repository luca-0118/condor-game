import { Link } from 'react-router-dom'
import { huidigeCase } from '../data'
import AdminKnop from './AdminKnop'
import Hoofdstuk from './Hoofdstuk'
import Logo from './Logo'
import Score from './Score'
import Timer from './Timer'
import Voortgang from './Voortgang'
import { useSessie } from '../sessie/sessieContext'

/*
  De balk bovenaan elk challengescherm: logo, case, hoofdstuk, voortgang, score en timer.
  Alle getallen komen uit de sessie, dus deze balk hoef je nooit per pagina aan te passen.
*/
function SpelBalk() {
  const { paginaNummer } = useSessie()
  const huidigePagina = huidigeCase.paginas.find((pagina) => pagina.paginaNummer === paginaNummer)

  return (
    <header className="ch-balk-boven">
      <div className="ch-balk-identiteit">
        <Link to="/challenge" aria-label="Back to the start screen">
          <Logo />
        </Link>
        <div className="ch-case-label">
          <span>CASE {huidigePagina?.caseCode ?? huidigeCase.caseCode}</span>
          <span>{huidigePagina?.titel ?? huidigeCase.titel}</span>
        </div>
      </div>
      <div className="ch-balk-stats">
        <Hoofdstuk />
        <Voortgang />
        <Score />
        <Timer />
      </div>
      <AdminKnop />
    </header>
  )
}

export default SpelBalk
