import { useState, useCallback, useEffect, useMemo } from "react"
import { Analytics } from "@vercel/analytics/react"
import type { Lang } from "./i18n"
import { useT } from "./i18n"
import type { Category } from "./data"
import type { HomeView } from "./components/HomeScreen"
import type { LiveVideo } from "./lib/videoApi"
import { getSession, logout, type AuthUser } from "./lib/auth"
import { loadFavorites, toggleFavorite } from "./lib/favorites"
import Nav, { type Page } from "./components/Nav"
import AuthGate from "./components/AuthGate"
import HomeScreen from "./components/HomeScreen"
import MonthlyScreen from "./components/MonthlyScreen"
import FavoritesScreen from "./components/FavoritesScreen"
import SettingsScreen from "./components/SettingsScreen"
import Toast from "./components/Toast"
import VideoModal from "./components/VideoModal"

export type ThemeMode = "light" | "dark"

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light"
  const saved = window.localStorage.getItem("lunchbreak-theme")
  if (saved === "light" || saved === "dark") return saved
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => getSession())
  const [page, setPage] = useState<Page>("home")
  const [lang, setLang] = useState<Lang>("fr")
  const t = useT(lang)
  const [toast, setToast] = useState<string | null>(null)
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [playingVideo, setPlayingVideo] = useState<LiveVideo | null>(null)
  const [favorites, setFavorites] = useState<LiveVideo[]>([])

  const [homeView, setHomeView] = useState<HomeView>("form")
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  )
  const [customQuery, setCustomQuery] = useState("")
  const [duration, setDuration] = useState(30)

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
    window.localStorage.setItem("lunchbreak-theme", theme)
  }, [theme])

  useEffect(() => {
    if (!user) {
      setFavorites([])
      return
    }
    setFavorites(loadFavorites(user.email))
  }, [user])

  const favoriteIds = useMemo(
    () => new Set(favorites.map((v) => v.id)),
    [favorites],
  )

  const showToast = useCallback((msg: string) => {
    setToast(null)
    requestAnimationFrame(() => setToast(msg))
  }, [])

  function handleToggleFavorite(video: LiveVideo) {
    if (!user) return
    const wasFavorite = favoriteIds.has(video.id)
    const next = toggleFavorite(user.email, video)
    setFavorites(next)
    showToast(wasFavorite ? t.favorites.removedToast : t.favorites.addedToast)
  }

  function handleLogout() {
    logout()
    setUser(null)
    setPage("home")
    setHomeView("form")
    setPlayingVideo(null)
  }

  if (!user) {
    return (
      <>
        <AuthGate
          lang={lang}
          onLangChange={setLang}
          onAuthenticated={setUser}
        />
        <Analytics />
      </>
    )
  }

  return (
    <div className="min-h-screen bg-canvas font-sans">
      <Nav
        page={page}
        lang={lang}
        onPageChange={setPage}
        onLangChange={setLang}
      />

      <main>
        {page === "home" && (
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
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        {page === "monthly" && (
          <MonthlyScreen
            lang={lang}
            onPlay={setPlayingVideo}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        {page === "favorites" && (
          <FavoritesScreen
            lang={lang}
            favorites={favorites}
            favoriteIds={favoriteIds}
            onPlay={setPlayingVideo}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        {page === "settings" && (
          <SettingsScreen
            lang={lang}
            theme={theme}
            onLangChange={setLang}
            onThemeChange={setTheme}
            onToast={showToast}
            onLogout={handleLogout}
          />
        )}
      </main>

      <Toast message={toast} onDismiss={() => setToast(null)} />
      <VideoModal
        video={playingVideo}
        lang={lang}
        onClose={() => setPlayingVideo(null)}
      />
      <Analytics />
    </div>
  )
}
