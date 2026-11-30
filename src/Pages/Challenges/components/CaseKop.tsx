import { huidigeCase } from '../data'
import { useSessie } from '../sessie/sessieContext'

/*
  Kop boven de inhoud: 'CASE CR-01 / ACTIEF', de titel en eventueel de opdracht.
  Gebruik: <CaseKop /> of <CaseKop metOpdracht />
*/
function CaseKop({ metOpdracht = false }: { metOpdracht?: boolean }) {
  const { hoofdstuk } = useSessie()
  const hoofdstukData = huidigeCase.hoofdstukken.find((h) => h.nummer === hoofdstuk)
  const code = hoofdstukData?.code ?? huidigeCase.code
  const titel = hoofdstukData?.titel ?? huidigeCase.titel

  return (
    <div className="ch-casekop">
      <p className="ch-casekop-code">CASE {code} / ACTIEF</p>
      <h1>{titel}</h1>
      {metOpdracht && <p className="ch-casekop-opdracht">{huidigeCase.opdracht}</p>}
    </div>
  )
}

export default CaseKop
