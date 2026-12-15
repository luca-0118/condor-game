import { huidigeCase } from '../data'
import { useSessie } from '../sessie/sessieContext'

/*
  Klein groen label met het huidige hoofdstuk, bijvoorbeeld 'CH 01'.
  Bryan vond de hoofdstukken in het dashboard te druk (opmerking in Figma), daarom is dit
  bewust een rustig label zonder kader. Wil het team iets anders, dan pas je alleen dit bestand aan.
*/
function Hoofdstuk() {
  const { paginaNummer } = useSessie()
  const huidigePagina = huidigeCase.paginas.find((pagina) => pagina.paginaNummer === paginaNummer)
  const hoofdstukNummer = huidigePagina?.hoofdstukNummer ?? 1
  return <span className="ch-hoofdstuk">CH {String(hoofdstukNummer).padStart(2, '0')}</span>
}

export default Hoofdstuk
