import { Outlet, Route, Routes } from 'react-router-dom'
import Zijbalk from '../../components/Zijbalk/Zijbalk'
import SpelBalk from './components/SpelBalk'
import Startscherm from './pages/Startscherm'
import KiesModus from './pages/KiesModus'
import CaseIntro from './pages/CaseIntro'
import Vragen from './pages/Vragen'
import './challenges.css'

/*
  Ingang van de challenges, te vinden op /challenge.
  De SessieProvider staat in App.tsx om alles heen, zodat score, voortgang en timer blijven staan
  als je tussen de schermen of naar de sandbox wisselt.

  Schermen (naam in Figma tussen haakjes):
    /challenge          Startscherm (MacBook Air - 1)
    /challenge/kies     Keuze tussen vragen en sandbox (zelfde opbouw als Air - 1)
    /challenge/case     Uitleg van de case met video (MacBook Air - 2)
    /challenge/vragen   Politierapport en vragen (MacBook Air - 5)
*/

// spelschermen: balk bovenaan + sidebar
function SpelLayout() {
  return (
    <>
      <SpelBalk />
      <Zijbalk>
        <Outlet />
      </Zijbalk>
    </>
  )
}

function Challenges() {
  return (
    <div className="ch">
      <Routes>
        <Route index element={<Startscherm />} />
        <Route path="kies" element={<KiesModus />} />
        <Route element={<SpelLayout />}>
          <Route path="case" element={<CaseIntro />} />
          <Route path="vragen" element={<Vragen />} />
        </Route>
      </Routes>
    </div>
  )
}

export default Challenges
