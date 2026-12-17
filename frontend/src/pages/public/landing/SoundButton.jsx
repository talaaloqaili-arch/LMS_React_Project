import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { isMuted, setMuted, unlockSound } from '../../../utils/sounds'

// Turns the sounds of the landing page on and off
export default function SoundButton() {
  const [off, setOff] = useState(isMuted)

  useEffect(() => {
    window.addEventListener('pointerup', unlockSound)
    window.addEventListener('keydown', unlockSound)
    return () => {
      window.removeEventListener('pointerup', unlockSound)
      window.removeEventListener('keydown', unlockSound)
    }
  }, [])

  const toggle = () => {
    setMuted(!off)
    setOff(!off)
  }

  const label = off ? 'Turn sound on' : 'Turn sound off'
  return (
    <button className="sound-btn" onClick={toggle} aria-label={label} title={label}>
      {off ? <VolumeX size={20} /> : <Volume2 size={20} />}
    </button>
  )
}
