import { useState, useEffect, useRef } from "react"
import type { Lang } from "../i18n"
import { useT } from "../i18n"
import type { LiveVideo } from "../lib/videoApi"
import { fetchMonthlySelection } from "../lib/videoApi"
import VideoCard from "./VideoCard"

interface MonthlyScreenProps {
  lang: Lang
  onPlay: (video: LiveVideo) => void
  favoriteIds: Set<string>
  onToggleFavorite: (video: LiveVideo) => void
}

type MonthlyView = "loaded" | "loading" | "error"

// Cache the curated selection per language so switching tabs/languages
// doesn't re-trigger a search every time.
const cache: Partial<Record<Lang, LiveVideo[]>> = {}

export default function MonthlyScreen({
  lang,
  onPlay,
  favoriteIds,
  onToggleFavorite,
}: MonthlyScreenProps) {
  const t = useT(lang)
  const [view, setView] = useState<MonthlyView>(
    cache[lang] ? "loaded" : "loading",
  )
  const [videos, setVideos] = useState<LiveVideo[]>(cache[lang] ?? [])
  const requestedLang = useRef<Lang | null>(null)

  async function load(forceRefresh = false) {
    if (!forceRefresh && cache[lang]) {
      setVideos(cache[lang]!)
      setView("loaded")
      return
    }
    setView("loading")
    try {
      const items = await fetchMonthlySelection(lang)
      cache[lang] = items
      setVideos(items)
      setView("loaded")
    } catch (err) {
      console.error(err)
      setView("error")
    }
  }

  useEffect(() => {
    if (requestedLang.current === lang && cache[lang]) return
    requestedLang.current = lang
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  if (view === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 text-center px-6">
        <div className="w-14 h-14 rounded-full border-4 border-edge border-t-gold animate-spin" />
        <p className="text-ash text-base font-medium">{t.monthly.loadingMsg}</p>
      </div>
    )
  }

  if (view === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-6">
        <p className="text-ink font-medium">{t.monthly.errorMsg}</p>
        <button
          onClick={() => load(true)}
          className="px-5 py-2.5 bg-pine hover:bg-pine-dim text-white text-sm font-medium rounded-xl transition-colors duration-150"
        >
          {t.monthly.retryBtn}
        </button>
      </div>
    )
  }

  const now = new Date()
  const monthName = now.toLocaleDateString(
    lang === "fr" ? "fr-FR" : lang === "es" ? "es-ES" : "en-US",
    { month: "long", year: "numeric" },
  )

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="font-display text-3xl font-semibold text-ink">
              {t.monthly.title}
            </h1>
            <span className="text-ash text-sm font-medium capitalize">
              {monthName}
            </span>
          </div>
          <p className="text-ash text-sm max-w-lg leading-relaxed">
            {t.monthly.subtitle}
          </p>
        </div>
        <button
          onClick={() => load(true)}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 text-sm font-medium text-ash border border-edge rounded-xl hover:border-gold hover:text-gold transition-colors duration-150 bg-surface"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.5 15a9 9 0 1 1-2.8-7.7L23 10" />
          </svg>
          {t.monthly.refreshBtn}
        </button>
      </div>

      {/* 3×2 grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.map((video) => (
          <VideoCard
            key={video.id}
            video={video}
            lang={lang}
            showBadge={true}
            onPlay={onPlay}
            isFavorite={favoriteIds.has(video.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </div>
  )
}
