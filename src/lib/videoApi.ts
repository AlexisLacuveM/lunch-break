import type { Lang } from "../i18n"
import type { Category } from "../data"

export interface LiveVideo {
  id: string
  title: string
  channel: string
  durationLabel: string
  url: string
  reason: string
  category?: Category
}

export function extractYouTubeId(
  input: string | undefined | null,
): string | null {
  if (!input) return null
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ]
  for (const p of patterns) {
    const m = input.match(p)
    if (m) return m[1]
  }
  return null
}

export async function fetchPicks(
  themeQuery: string,
  minutes: number,
  lang: Lang,
): Promise<LiveVideo[]> {
  const response = await fetch("/api/search-videos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ themeQuery, minutes, lang }),
  })

  if (!response.ok) {
    throw new Error(`API error ${response.status}`)
  }

  return response.json()
}

export async function fetchMonthlySelection(lang: Lang): Promise<LiveVideo[]> {
  const response = await fetch("/api/monthly-selection", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lang }),
  })

  if (!response.ok) {
    throw new Error(`API error ${response.status}`)
  }

  return response.json()
}
