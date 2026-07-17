import { useState } from "react"
import type { Lang } from "../i18n"
import { useT } from "../i18n"
import type { Category } from "../data"
import type { LiveVideo } from "../lib/videoApi"
import { fetchPicks } from "../lib/videoApi"
import VideoCard from "./VideoCard"

export type HomeView = "form" | "loading" | "results" | "error"

interface HomeScreenProps {
  lang: Lang
  view: HomeView
  selectedCategory: Category | null
  customQuery: string
  duration: number
  onViewChange: (v: HomeView) => void
  onCategoryChange: (c: Category | null) => void
  onCustomQueryChange: (q: string) => void
  onDurationChange: (d: number) => void
  onPlay: (video: LiveVideo) => void
  favoriteIds: Set<string>
  onToggleFavorite: (video: LiveVideo) => void
}

const CATEGORIES: Category[] = [
  "business",
  "productivity",
  "truestory",
  "culture",
  "tech",
  "personal",
]

export default function HomeScreen({
  lang,
  view,
  selectedCategory,
  customQuery,
  duration,
  onViewChange,
  onCategoryChange,
  onCustomQueryChange,
  onDurationChange,
  onPlay,
  favoriteIds,
  onToggleFavorite,
}: HomeScreenProps) {
  const t = useT(lang)
  const [results, setResults] = useState<LiveVideo[]>([])
  const pct = Math.round(((duration - 5) / (90 - 5)) * 100)
  const sliderBg = `linear-gradient(to right, var(--color-gold) 0%, var(--color-gold) ${pct}%, var(--color-edge) ${pct}%, var(--color-edge) 100%)`

  const canSubmit = selectedCategory !== null || customQuery.trim().length > 0

  const searchTopic = selectedCategory
    ? t.home.categories[selectedCategory]
    : customQuery.trim() || "—"

  async function handleSubmit() {
    if (!canSubmit) return
    onViewChange("loading")
    try {
      const videos = await fetchPicks(searchTopic, duration, lang)
      setResults(videos)
      onViewChange("results")
    } catch (err) {
      console.error(err)
      onViewChange("error")
    }
  }

  function handleDurationStep(delta: number) {
    const next = Math.min(90, Math.max(5, duration + delta))
    onDurationChange(next)
  }

  function handleCustomQuery(val: string) {
    onCustomQueryChange(val)
    if (val.trim().length > 0) onCategoryChange(null)
  }

  if (view === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 text-center px-6">
        <div className="w-14 h-14 rounded-full border-4 border-edge border-t-gold animate-spin" />
        <p className="text-ash text-base font-medium">{t.home.loadingMsg}</p>
      </div>
    )
  }

  if (view === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-6">
        <div className="w-12 h-12 rounded-full bg-clay-pale flex items-center justify-center">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            className="text-clay"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div>
          <p className="text-ink font-medium mb-1">{t.home.errorMsg}</p>
        </div>
        <button
          onClick={() => onViewChange("form")}
          className="px-5 py-2.5 bg-pine hover:bg-pine-dim text-white text-sm font-medium rounded-xl transition-colors duration-150"
        >
          {t.home.retryBtn}
        </button>
      </div>
    )
  }

  if (view === "results") {
    return (
      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Back + summary bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <button
            onClick={() => onViewChange("form")}
            className="text-ash hover:text-gold text-sm font-medium flex items-center gap-1.5 transition-colors duration-150 self-start"
          >
            {t.home.newSearch}
          </button>
          <div className="flex items-center gap-3">
            <span className="bg-pine-pale text-pine text-sm font-medium px-3 py-1.5 rounded-full">
              {searchTopic}
            </span>
            <span className="bg-gold-pale text-gold-hover text-sm font-medium px-3 py-1.5 rounded-full">
              {duration} {t.home.minSuffix}
            </span>
          </div>
        </div>

        {/* 3 video cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {results.map((video, i) => (
            <VideoCard
              key={video.id}
              video={video}
              lang={lang}
              index={i}
              showBadge={!selectedCategory}
              onPlay={onPlay}
              isFavorite={favoriteIds.has(video.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </div>
    )
  }

  // Form view
  return (
    <div className="max-w-2xl mx-auto px-6 py-12 md:py-16">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink mb-3 leading-tight">
          Lunch Break
        </h1>
        <p className="text-ash text-base md:text-lg leading-relaxed max-w-lg mx-auto">
          {t.home.tagline}
        </p>
        <p className="text-gold font-semibold text-sm mt-2">
          {t.home.subtagline}
        </p>
      </div>

      <div className="bg-surface rounded-2xl border border-edge shadow-sm p-6 md:p-8 flex flex-col gap-8">
        {/* Category chips */}
        <div>
          <label className="block text-sm font-semibold text-ink mb-3">
            {t.home.wantWhat}
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => {
                    onCategoryChange(active ? null : cat)
                    if (!active) onCustomQueryChange("")
                  }}
                  className={`px-4 py-2 text-sm font-medium rounded-full border transition-all duration-150 ${
                    active
                      ? "bg-gold border-gold text-white"
                      : "bg-surface border-edge text-ash hover:border-gold hover:text-gold"
                  }`}
                >
                  {t.home.categories[cat]}
                </button>
              )
            })}
          </div>

          {/* Free text input */}
          <div className="mt-3 relative">
            <input
              type="text"
              placeholder={t.home.orType}
              value={customQuery}
              onChange={(e) => handleCustomQuery(e.target.value)}
              className={`w-full px-4 py-3 text-sm bg-canvas border rounded-xl outline-none transition-colors duration-150 placeholder:text-ash/60 ${
                customQuery
                  ? "border-gold ring-2 ring-gold/20 text-ink"
                  : "border-edge text-ink focus:border-gold focus:ring-2 focus:ring-gold/20"
              }`}
            />
            {customQuery && (
              <button
                onClick={() => handleCustomQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ash hover:text-ink"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Duration slider */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="text-sm font-semibold text-ink">
              {t.home.timeLabel}
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDurationStep(-5)}
                disabled={duration <= 5}
                className="w-8 h-8 rounded-lg border border-edge bg-fog hover:bg-edge disabled:opacity-40 flex items-center justify-center transition-colors duration-150 text-ink font-medium"
              >
                −
              </button>
              <span className="text-lg font-semibold text-ink min-w-[60px] text-center tabular-nums">
                {duration}{" "}
                <span className="text-sm font-normal text-ash">
                  {t.home.minSuffix}
                </span>
              </span>
              <button
                onClick={() => handleDurationStep(5)}
                disabled={duration >= 90}
                className="w-8 h-8 rounded-lg border border-edge bg-fog hover:bg-edge disabled:opacity-40 flex items-center justify-center transition-colors duration-150 text-ink font-medium"
              >
                +
              </button>
            </div>
          </div>

          <input
            type="range"
            min={5}
            max={90}
            step={5}
            value={duration}
            onChange={(e) => onDurationChange(Number(e.target.value))}
            className="w-full"
            style={{ background: sliderBg }}
          />

          <div className="flex justify-between mt-2">
            <span className="text-xs text-ash">5 {t.home.minSuffix}</span>
            <span className="text-xs text-ash">90 {t.home.minSuffix}</span>
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`w-full py-3.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
            canSubmit
              ? "bg-gold hover:bg-gold-hover text-white shadow-sm hover:shadow cursor-pointer"
              : "bg-fog text-ash cursor-not-allowed"
          }`}
        >
          {t.home.submit}
        </button>
      </div>
    </div>
  )
}
