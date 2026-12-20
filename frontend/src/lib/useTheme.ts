import { useLayoutEffect, useState } from 'react'

/** The one theme switch of the app: dark by default, remembered in the browser. */
export function useTheme() {
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('rivalio-theme') !== 'light')

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light'
  }, [isDarkMode])

  const toggleTheme = () => {
    setIsDarkMode((current) => {
      const next = !current
      localStorage.setItem('rivalio-theme', next ? 'dark' : 'light')
      return next
    })
  }

  return { isDarkMode, toggleTheme }
}
