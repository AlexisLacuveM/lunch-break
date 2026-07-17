import type { Lang } from "../i18n"
import { useT } from "../i18n"
import type { LiveVideo } from "../lib/videoApi"
import VideoCard from "./VideoCard"

interface FavoritesScreenProps {
  lang: Lang
  favorites: LiveVideo[]
  favoriteIds: Set<string>
  onPlay: (video: LiveVideo) => void
  onToggleFavorite: (video: LiveVideo) => void
}

export default function FavoritesScreen({
  lang,
  favorites,
  favoriteIds,
  onPlay,
  onToggleFavorite,
}: FavoritesScreenProps) {
  const t = useT(lang)

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-ink mb-1">
          {t.favorites.title}
        </h1>
        <p className="text-ash text-sm max-w-lg leading-relaxed">
          {t.favorites.subtitle}
        </p>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-surface border border-edge rounded-2xl px-6 py-16 text-center">
          <p className="text-ink font-medium mb-1">{t.favorites.emptyTitle}</p>
          <p className="text-ash text-sm">{t.favorites.emptyBody}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {favorites.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              lang={lang}
              showBadge={Boolean(video.category)}
              onPlay={onPlay}
              isFavorite={favoriteIds.has(video.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  )
}
