import { useEffect, useState } from 'react'
import type { PointerEvent } from 'react'
import './vergrootglas.css'

// 1.75 = 175%
const ZOOM = 1.75

/*
  Vergrootglas: klik op het plaatje om in te zoomen op de plek van de muis,
  beweeg de muis om rond te kijken, klik nog een keer om uit te zoomen.
  Toetsen: + zoomt in, - of 0 zoomt uit.
  Gebruikt in de inventory.
*/
function Vergrootglas({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [ingezoomd, zetIngezoomd] = useState(false)
  // punt waar de muis staat, in procenten van het plaatje
  const [focus, zetFocus] = useState({ x: 50, y: 50 })

  useEffect(() => {
    const bijToets = (e: KeyboardEvent) => {
      // niet zoomen terwijl je in een invulveld typt
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === '+' || e.key === '=') zetIngezoomd(true)
      if (e.key === '-' || e.key === '0') zetIngezoomd(false)
    }
    window.addEventListener('keydown', bijToets)
    return () => window.removeEventListener('keydown', bijToets)
  }, [])

  // muis volgen, zodat je ingezoomd rondkijkt
  const volgMuis = (e: PointerEvent<HTMLDivElement>) => {
    const vlak = e.currentTarget.getBoundingClientRect()
    zetFocus({
      x: ((e.clientX - vlak.left) / vlak.width) * 100,
      y: ((e.clientY - vlak.top) / vlak.height) * 100,
    })
  }

  return (
    <div
      className={`vg${ingezoomd ? ' is-ingezoomd' : ''} ${className}`}
      onClick={() => zetIngezoomd((z) => !z)}
      onPointerMove={volgMuis}
    >
      <img
        src={src}
        alt={alt}
        style={{
          transform: ingezoomd ? `scale(${ZOOM})` : 'none',
          transformOrigin: `${focus.x}% ${focus.y}%`,
        }}
      />
    </div>
  )
}

export default Vergrootglas
