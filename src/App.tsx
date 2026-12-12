import { useEffect, useState } from 'react'
import { Home } from './screens/Home'
import { Split } from './screens/Split'
import { TemplateEditor, TemplateList } from './screens/Templates'
import { Workout } from './screens/Workout'
import { useAppState } from './store'

type Screen = { name: 'home' } | { name: 'workout' } | { name: 'templates' } | { name: 'template'; id: string } | { name: 'split' }

const ART_W = 180

/** Keep CSS's pixel unit equal to the canvas scale so DOM and canvas pixels match. */
function usePixelUnit() {
  useEffect(() => {
    const fit = () => {
      const w = Math.min(window.innerWidth, 480)
      document.documentElement.style.setProperty('--p', `${Math.max(1, Math.floor(w / ART_W))}px`)
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
}

export function App() {
  usePixelUnit()
  const state = useAppState()
  const [screen, setScreen] = useState<Screen>(state.active ? { name: 'workout' } : { name: 'home' })
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  const go = (s: Screen) => setScreen(s)
  const tab = screen.name === 'template' ? 'templates' : screen.name

  if (screen.name === 'workout' && state.active) {
    const t = state.templates.find((x) => x.id === state.active!.templateId)
    return <Workout active={state.active} templateName={t?.name ?? 'Workout'} onExit={() => go({ name: 'home' })} />
  }

  return (
    <>
      {screen.name === 'templates' && <TemplateList state={state} onOpen={(id) => go({ name: 'template', id })} />}
      {screen.name === 'template' && <TemplateEditor state={state} id={screen.id} onBack={() => go({ name: 'templates' })} />}
      {screen.name === 'split' && <Split state={state} />}
      {(screen.name === 'home' || screen.name === 'workout') && <Home state={state} onStart={() => go({ name: 'workout' })} />}
      <nav className="tabs">
        {(['home', 'templates', 'split'] as const).map((n) => (
          <button key={n} className={tab === n ? 'on' : ''} onClick={() => go({ name: n })}>
            {n === 'home' ? 'Gym' : n === 'templates' ? 'Templates' : 'Split'}
          </button>
        ))}
      </nav>
    </>
  )
}
