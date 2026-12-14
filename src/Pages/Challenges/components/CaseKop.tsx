import { huidigeCase } from '../data'
import { useSessie } from '../sessie/sessieContext'

/*
  Kop boven de inhoud: 'CASE CR-01 / ACTIVE', de titel en eventueel de opdracht.
  Gebruik: <CaseKop /> of <CaseKop metOpdracht />
*/
function CaseKop({ metOpdracht = false }: { metOpdracht?: boolean }) {
  const { paginaNummer } = useSessie()
  const huidigePagina = huidigeCase.paginas.find((pagina) => pagina.paginaNummer === paginaNummer)
  const code = huidigePagina?.caseCode ?? huidigeCase.caseCode
  const titel = huidigePagina?.titel ?? huidigeCase.titel

  return (
    <div className="ch-casekop">
      <p className="ch-casekop-code">CASE {code} / ACTIEF</p>
      <h1>{titel}</h1>
      {metOpdracht && <p className="ch-casekop-opdracht">{huidigeCase.opdracht}</p>}
    </div>
  )
}

export default CaseKop
