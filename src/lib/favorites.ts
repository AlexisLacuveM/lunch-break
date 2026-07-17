import type { LiveVideo } from "./videoApi"

const FAVORITES_KEY = "lunchbreak-favorites"

function storageKey(email: string) {
  return `${FAVORITES_KEY}:${email.trim().toLowerCase()}`
}

export function loadFavorites(email: string): LiveVideo[] {
  try {
    const raw = window.localStorage.getItem(storageKey(email))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveFavorites(email: string, videos: LiveVideo[]) {
  window.localStorage.setItem(storageKey(email), JSON.stringify(videos))
}

export function isFavorite(email: string, videoId: string): boolean {
  return loadFavorites(email).some((v) => v.id === videoId)
}

export function toggleFavorite(email: string, video: LiveVideo): LiveVideo[] {
  const current = loadFavorites(email)
  const exists = current.some((v) => v.id === video.id)
  const next = exists
    ? current.filter((v) => v.id !== video.id)
    : [video, ...current]
  saveFavorites(email, next)
  return next
}

export function removeFavorite(email: string, videoId: string): LiveVideo[] {
  const next = loadFavorites(email).filter((v) => v.id !== videoId)
  saveFavorites(email, next)
  return next
}
