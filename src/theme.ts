import { useEffect, useState } from 'react'

export type ChristmasTheme = 'red' | 'pine' | 'frost'

export const themes: {
  id: ChristmasTheme
  label: string
  swatch: string
  metaColor: string
}[] = [
  { id: 'red', label: 'Santa Red', swatch: '#c41e33', metaColor: '#6b0f1b' },
  { id: 'pine', label: 'Pine Eve', swatch: '#1c6348', metaColor: '#081914' },
  { id: 'frost', label: 'Frost', swatch: '#28649e', metaColor: '#0a1b30' },
]

const STORAGE_KEY = 'underTheTree.theme'

function readInitialTheme(): ChristmasTheme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'red' || saved === 'pine' || saved === 'frost') return saved
  } catch {
    /* ignore storage errors */
  }
  return 'red'
}

export function useChristmasTheme() {
  const [theme, setTheme] = useState<ChristmasTheme>(readInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    )
    const def = themes.find((t) => t.id === theme)
    if (meta && def) meta.content = def.metaColor
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  return { theme, setTheme }
}
