import { Outlet, Route, Routes } from 'react-router-dom'
import Zijbalk from '../../components/Zijbalk/Zijbalk'
import SpelBalk from './components/SpelBalk'
import Startscherm from './pages/Startscherm'
import KiesModus from './pages/KiesModus'
import CaseIntro from './pages/CaseIntro'
import Vragen from './pages/Vragen'
import './challenges.css'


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
