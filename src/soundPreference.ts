import { useEffect, useState } from 'react'
import { activateAudio, muteAudio, tone } from './audio'

const key = 'north-pole.sound'
export function useSoundPreference() {
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem(key) !== 'off'
    } catch {
      return true
    }
  })
  useEffect(() => {
    if (!sound) {
      muteAudio()
      return
    }
    function activate(event: Event) {
      if (event.target instanceof Element && event.target.closest('.sound'))
        return
      void activateAudio().catch(() => {})
    }
    // Touch and keyboard gestures also resume Web Audio after Safari suspends a tab.
    for (const event of ['pointerup', 'keydown', 'click'])
      document.addEventListener(event, activate, true)
    return () => {
      for (const event of ['pointerup', 'keydown', 'click'])
        document.removeEventListener(event, activate, true)
    }
  }, [sound])
  function toggleSound() {
    const next = !sound
    setSound(next)
    try {
      localStorage.setItem(key, next ? 'on' : 'off')
    } catch {
      /* Session-only preference. */
    }
    if (!next) muteAudio()
    else
      void activateAudio()
        .then(() => tone(580, 0.16))
        .catch(() => {})
  }
  return { sound, toggleSound }
}
