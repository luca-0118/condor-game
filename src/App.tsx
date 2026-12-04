import { useState } from 'react'
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom'
import { opPlatform } from './leaderboard/platform'
import DummyOmgeving from './Pages/Sandbox/dummyOmgeving'
import GameOverlay from './Pages/Sandbox/GameOverlay'
import Challenges from './Pages/Challenges/Challenges'
import AdminPage from './Pages/Admin/Admin_SocialPage'
import SessieProvider from './Pages/Challenges/sessie/SessieProvider'
import InventarisProvider from './components/Inventaris/InventarisProvider'
import Zijbalk from './components/Zijbalk/Zijbalk'
import './App.css'

// layout sandbox
function GameLayout() {
  // reload knop: nieuwe key = sandbox opnieuw opbouwen, zijbalk en de rest blijven staan
  const [herlaad, zetHerlaad] = useState(0)
  return (
    <Zijbalk>
      <div className="game-layout">
        <GameOverlay bijHerladen={() => zetHerlaad((n) => n + 1)} />
        <main className="game-content">
          <DummyOmgeving key={herlaad} />
        </main>
      </div>
    </Zijbalk>
  )
}

// op het platform HashRouter (#/challenge/case), serve.php kent /challenge/case niet en geeft dan 404 bij refresh
const Router = opPlatform() ? HashRouter : BrowserRouter

function App() {
  return (
    <Router>
      <SessieProvider>
        <InventarisProvider>
          <Routes>
            <Route path="/admin/*" element={<AdminPage />} />
            <Route path="/challenge/*" element={<Challenges />} />
            <Route path="/sandbox/*" element={<GameLayout />} />
            <Route path="*" element={<Challenges />} />
          </Routes>
        </InventarisProvider>
      </SessieProvider>
    </Router>
  )
}

export default App
