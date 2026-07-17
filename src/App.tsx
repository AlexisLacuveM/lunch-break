import { useState, useCallback, useEffect } from 'react'
import type { Lang } from './i18n'
import type { Category } from './data'
import type { HomeView } from './components/HomeScreen'
import type { LiveVideo } from './lib/videoApi'
import Nav from './components/Nav'
import HomeScreen from './components/HomeScreen'
import MonthlyScreen from './components/MonthlyScreen'
import SettingsScreen from './components/SettingsScreen'
import Toast from './components/Toast'
import VideoModal from './components/VideoModal'

type Page = 'home' | 'monthly' | 'settings'
export type ThemeMode = 'light' | 'dark'

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  const saved = window.localStorage.getItem('lunchbreak-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [lang, setLang] = useState<Lang>('fr')
  const [toast, setToast] = useState<string | null>(null)
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [playingVideo, setPlayingVideo] = useState<LiveVideo | null>(null)

  // Home state
  const [homeView, setHomeView] = useState<HomeView>('form')
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [customQuery, setCustomQuery] = useState('')
  const [duration, setDuration] = useState(30)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('lunchbreak-theme', theme)
  }, [theme])

  const showToast = useCallback((msg: string) => {
    setToast(null)
    requestAnimationFrame(() => setToast(msg))
  }, [])

  function handlePageChange(p: Page) {
    setPage(p)
  }

  function handleLangChange(l: Lang) {
    setLang(l)
  }

  return (
    <div className="min-h-screen bg-canvas font-sans">
      <Nav
        page={page}
        lang={lang}
        onPageChange={handlePageChange}
        onLangChange={handleLangChange}
      />

      <main>
        {page === 'home' && (
          <HomeScreen
            lang={lang}
            view={homeView}
            selectedCategory={selectedCategory}
            customQuery={customQuery}
            duration={duration}
            onViewChange={setHomeView}
            onCategoryChange={setSelectedCategory}
            onCustomQueryChange={setCustomQuery}
            onDurationChange={setDuration}
            onPlay={setPlayingVideo}
          />
        )}
        {page === 'monthly' && (
          <MonthlyScreen lang={lang} onPlay={setPlayingVideo} />
        )}
        {page === 'settings' && (
          <SettingsScreen
            lang={lang}
            theme={theme}
            onLangChange={handleLangChange}
            onThemeChange={setTheme}
            onToast={showToast}
          />
        )}
      </main>

      <Toast message={toast} onDismiss={() => setToast(null)} />
      <VideoModal video={playingVideo} lang={lang} onClose={() => setPlayingVideo(null)} />
    </div>
  )
}
