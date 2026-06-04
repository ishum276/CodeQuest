import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import useStore from './store.js'
import TierSelect from './components/TierSelect.jsx'
import GalaxyView from './components/GalaxyView.jsx'
import Descent from './components/Descent.jsx'
import PlanetScene from './components/PlanetScene.jsx'
import TombStory from './components/TombStory.jsx'
import FightScreen from './components/FightScreen.jsx'
import Collection from './components/Collection.jsx'
import NotificationStack from './components/NotificationStack.jsx'
import StatusScreen from './components/StatusScreen.jsx'
import JourneyLog from './components/JourneyLog.jsx'

function Fade({ children, k }) {
  return (
    <motion.div key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }} className="min-h-screen">
      {children}
    </motion.div>
  )
}

export default function App() {
  const view     = useStore(s => s.view)
  const initGame = useStore(s => s.initGame)

  useEffect(() => { initGame() }, [initGame])

  const render = () => {
    switch (view) {
      case 'boot':        return <Fade k="boot"       key="boot"><div className="min-h-screen flex items-center justify-center" style={{ background: '#050a1a' }}><span className="text-violet-400 animate-pulse tracking-[0.3em] text-sm">LOADING GALAXY…</span></div></Fade>
      case 'tier-select': return <Fade k="tier"       key="tier"><TierSelect /></Fade>
      case 'galaxy':      return <Fade k="galaxy"     key="galaxy"><GalaxyView /></Fade>
      case 'descent':     return <Descent             key="descent" />
      case 'planet':      return <Fade k="planet"     key="planet"><PlanetScene /></Fade>
      case 'tomb':        return <Fade k="tomb"       key="tomb"><TombStory /></Fade>
      case 'fight':       return <Fade k="fight"      key="fight"><FightScreen /></Fade>
      case 'collection':  return <Fade k="collection" key="collection"><Collection /></Fade>
      default:            return <Fade k="galaxy"     key="galaxy"><GalaxyView /></Fade>
    }
  }

  return (
    <>
      <AnimatePresence mode="wait">{render()}</AnimatePresence>
      {/* Pair'Veth system overlays — above every screen */}
      <NotificationStack />
      <StatusScreen />
      <JourneyLog />
    </>
  )
}
