import { BrowserRouter, Route, Routes } from 'react-router-dom'
import DummyOmgeving from './Pages/Sandbox/dummyOmgeving'
import GameOverlay from './Pages/Sandbox/GameOverlay'
import Challenges from './Pages/Challenges/Challenges'
import AdminPage from './Pages/Admin/Admin_SocialPage'
import SessieProvider from './Pages/Challenges/sessie/SessieProvider'
import InventarisProvider from './components/Inventaris/InventarisProvider'
import Zijbalk from './components/Zijbalk/Zijbalk'
import './App.css'

// sandbox: sidebar + nep browser
function GameLayout() {
  return (
    <Zijbalk>
      <div className="game-layout">
        <GameOverlay />
        <main className="game-content">
          <DummyOmgeving />
        </main>
      </div>
    </Zijbalk>
  )
}

function App() {
  return (
    <BrowserRouter>
      {/* om alles heen, anders kwijt bij switchen */}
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
    </BrowserRouter>
  )
}

export default App
