import { huidigeCase } from '../data'
import { plaatje } from '../hulp'
import CaseKop from '../components/CaseKop'
import TerugKnop from '../components/TerugKnop'
import VraagVeld from '../components/VraagVeld'
import { useSessie } from '../sessie/sessieContext'

/*
  Figma: MacBook Air - 5. Standaard staat het politierapport links en de vragen rechts.
  Een pagina kan het rapport verbergen met toonRapport: false.
  Welke vragen er staan komt uit data.ts, dus voor een nieuwe pagina hoef je hier niets te veranderen.
*/
function Vragen() {
  const { paginaNummer, zetPaginaNummer, goed } = useSessie()
  const paginaIndex = huidigeCase.paginas.findIndex((pagina) => pagina.paginaNummer === paginaNummer)
  const huidigePagina = huidigeCase.paginas[paginaIndex]
  const vragen = huidigePagina?.vragen ?? []
  const startNummer = huidigeCase.paginas
    .slice(0, paginaIndex)
    .reduce((totaal, pagina) => totaal + pagina.vragen.length, 0)
  const aantalGoed = vragen.filter((v) => v.id in goed).length
  const allesGoed = aantalGoed === vragen.length
  const volgendePagina = huidigeCase.paginas[paginaIndex + 1]
  const rapport = huidigePagina?.toonRapport === false ? null : plaatje('politierapport.webp')

  return (
    // ch-past-scherm: op een laptop of groter past deze pagina precies in het scherm, zonder scrollen
    <section className="ch-inhoud ch-past-scherm">
      <div className="ch-pagina ch-pagina-breed">
        <TerugKnop naar="/challenge/case">Back to the case</TerugKnop>
        <CaseKop />
        <div className={`ch-vragen-raster${rapport ? '' : ' ch-vragen-raster--zonder-rapport'}`}>
          {/* Klikken opent het rapport groot in een nieuw tabblad, zodat je het goed kunt lezen */}
          {rapport && (
            <figure className="ch-rapport">
              <a href={rapport} target="_blank" rel="noreferrer">
                <img src={rapport} alt="Police report for this case. Click to view it full size." />
              </a>
              <figcaption>Click the report to view it full size</figcaption>
            </figure>
          )}
          <div className="ch-vragen-kolom">
            <div className="ch-vragen">
              <p className="ch-vragen-teller">
                CHAPTER {huidigePagina?.hoofdstukNummer ?? 1} · {aantalGoed} OF {vragen.length} SOLVED
              </p>
              {vragen.map((v, i) => (
                <VraagVeld key={v.id} vraag={v} nummer={startNummer + i + 1} />
              ))}
            </div>
            
            <div className="ch-onderbalk">
              {allesGoed && volgendePagina && <p className="ch-goed">All questions on this page solved. Continue to the next page.</p>}
              <button
                type="button"
                className="ch-volgende"
                disabled={!allesGoed || !volgendePagina}
                onClick={() => {
                  if (volgendePagina) zetPaginaNummer(volgendePagina.paginaNummer)
                }}
              >
                NEXT
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Vragen
