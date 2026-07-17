import type { Lang } from "../i18n"
import type { LiveVideo } from "../lib/videoApi"
import { categoryColors } from "../data"
import { useT } from "../i18n"

interface VideoCardProps {
  video: LiveVideo
  lang: Lang
  index?: number
  showBadge?: boolean
  onPlay: (video: LiveVideo) => void
  isFavorite?: boolean
  onToggleFavorite?: (video: LiveVideo) => void
}

export default function VideoCard({
  video,
  lang,
  index,
  showBadge = false,
  onPlay,
  isFavorite = false,
  onToggleFavorite,
}: VideoCardProps) {
  const t = useT(lang)
  const badge = video.category ? categoryColors[video.category] : null
  const categoryName = video.category ? t.home.categories[video.category] : null
  const thumbnail = `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`

  return (
    <div className="bg-surface rounded-2xl overflow-hidden shadow-sm border border-edge hover:shadow-md transition-shadow duration-200 flex flex-col">
      <button
        onClick={() => onPlay(video)}
        className="relative bg-fog block w-full group"
        aria-label={t.common.watchHere}
      >
        <img
          src={thumbnail}
          alt={video.title}
          className="w-full aspect-video object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors duration-200">
          <span className="w-11 h-11 rounded-full bg-gold text-white flex items-center justify-center opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-200 shadow-lg">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </div>
        {index !== undefined && (
          <span className="absolute top-3 left-3 bg-pine text-white text-xs font-semibold px-2.5 py-1 rounded-lg font-display tracking-wide">
            0{index + 1}
          </span>
        )}
        {video.durationLabel && (
          <span className="absolute bottom-3 right-3 bg-ink/80 text-white text-xs font-medium px-2 py-0.5 rounded-md backdrop-blur-sm">
            {video.durationLabel}
          </span>
        )}
      </button>

      <div className="p-5 flex flex-col flex-1 gap-3">
        {showBadge && badge && categoryName && (
          <span
            className={`self-start text-xs font-semibold px-2.5 py-1 rounded-full ${badge.bg} ${badge.text}`}
          >
            {categoryName}
          </span>
        )}

        <div className="flex-1">
          <h3 className="font-semibold text-ink text-[15px] leading-snug mb-1">
            {video.title}
          </h3>
          <p className="text-ash text-sm">{video.channel}</p>
        </div>

        {video.reason && (
          <p className="text-ash text-sm leading-relaxed border-t border-edge pt-3">
            {video.reason}
          </p>
        )}

        <div className="flex items-center gap-2 mt-1">
          <button
            onClick={() => onPlay(video)}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-pine hover:bg-pine-dim text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors duration-150"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1C4.5 20.4 12 20.4 12 20.4s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8zM9.7 15.5V8.5l6.3 3.5-6.3 3.5z" />
            </svg>
            {t.common.watchHere}
          </button>
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(video)}
              aria-label={isFavorite ? t.favorites.remove : t.favorites.add}
              title={isFavorite ? t.favorites.remove : t.favorites.add}
              className={`shrink-0 w-10 h-10 flex items-center justify-center rounded-xl border transition-colors duration-150 ${
                isFavorite
                  ? "border-gold bg-gold-pale text-gold"
                  : "border-edge text-ash hover:text-gold hover:border-gold"
              }`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={isFavorite ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
              </svg>
            </button>
          )}
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.common.openOnYoutube}
            title={t.common.openOnYoutube}
            className="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl border border-edge text-ash hover:text-ink hover:border-ink transition-colors duration-150"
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
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  )
}
