import { useEffect } from 'react'
import useStore from './store.js'
import GalaxyMap from './components/GalaxyMap.jsx'
import FightEngine from './components/FightEngine.jsx'

export default function App() {
  const view     = useStore(s => s.view)
  const initGame = useStore(s => s.initGame)

  useEffect(() => { initGame() }, [initGame])

  return view === 'fight' ? <FightEngine /> : <GalaxyMap />
}
