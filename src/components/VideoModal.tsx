import { useEffect } from "react"
import type { Lang } from "../i18n"
import { useT } from "../i18n"
import type { LiveVideo } from "../lib/videoApi"

interface VideoModalProps {
  video: LiveVideo | null
  lang: Lang
  onClose: () => void
}

export default function VideoModal({ video, lang, onClose }: VideoModalProps) {
  const t = useT(lang)
  useEffect(() => {
    if (!video) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [video, onClose])

  if (!video) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-surface rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-black aspect-video">
          <iframe
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-t border-edge">
          <div className="min-w-0">
            <p className="text-ink text-sm font-semibold truncate">
              {video.title}
            </p>
            <p className="text-ash text-xs truncate">{video.channel}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ash hover:text-gold text-xs font-medium underline underline-offset-2 whitespace-nowrap"
            >
              {t.common.openOnYoutube}
            </a>
            <button
              onClick={onClose}
              aria-label={t.common.close}
              className="w-8 h-8 rounded-full flex items-center justify-center text-ash hover:text-ink hover:bg-fog transition-colors duration-150"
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
          </div>
        </div>
      </div>
    </div>
  )
}
