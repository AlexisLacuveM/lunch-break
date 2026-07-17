export type Lang = "fr" | "en" | "es"

export interface YoutubeCandidate {
  id: string
  title: string
  channel: string
  durationMinutes: number
  durationSeconds: number
  durationLabel: string
  url: string
  thumbnail: string
}

/** Parse ISO 8601 duration (e.g. PT15M33S) into total seconds. */
export function parseIsoDuration(iso: string): number {
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i)
  if (!match) return 0
  const hours = Number(match[1] ?? 0)
  const minutes = Number(match[2] ?? 0)
  const seconds = Number(match[3] ?? 0)
  return hours * 3600 + minutes * 60 + seconds
}

export function formatDurationLabel(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(s / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const seconds = s % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

function youtubeApiKey(): string {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) {
    throw new Error(
      "Missing YOUTUBE_API_KEY — set it in your environment (see .env.example).",
    )
  }
  return key
}

/**
 * YouTube has no reliable spoken-language filter. relevanceLanguage biases results
 * and we phrase the query in the target language — that's the best free-tier option.
 */
export async function findCandidates(
  themeQuery: string,
  maxMinutes: number,
  lang: Lang,
): Promise<YoutubeCandidate[]> {
  const key = youtubeApiKey()
  const videoDuration = maxMinutes < 6 ? "short" : "medium"
  const searchParams = new URLSearchParams({
    key,
    part: "snippet",
    type: "video",
    q: themeQuery,
    relevanceLanguage: lang,
    maxResults: "25",
    order: "relevance",
    videoDuration,
    safeSearch: "moderate",
  })

  const searchRes = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${searchParams.toString()}`,
  )
  if (!searchRes.ok) {
    throw new Error(`YouTube search error ${searchRes.status}`)
  }

  const searchData = (await searchRes.json()) as {
    items?: Array<{ id?: { videoId?: string } }>
  }
  const ids = (searchData.items ?? [])
    .map((item) => item.id?.videoId)
    .filter((id): id is string => Boolean(id))

  if (ids.length === 0) return []

  const videosParams = new URLSearchParams({
    key,
    part: "contentDetails,snippet",
    id: ids.join(","),
  })
  const videosRes = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?${videosParams.toString()}`,
  )
  if (!videosRes.ok) {
    throw new Error(`YouTube videos error ${videosRes.status}`)
  }

  const videosData = (await videosRes.json()) as {
    items?: Array<{
      id?: string
      contentDetails?: { duration?: string }
      snippet?: {
        title?: string
        channelTitle?: string
        thumbnails?: {
          medium?: { url?: string }
          high?: { url?: string }
          default?: { url?: string }
        }
      }
    }>
  }

  const maxSeconds = maxMinutes * 60
  const candidates: YoutubeCandidate[] = []

  for (const item of videosData.items ?? []) {
    const id = item.id
    const title = item.snippet?.title
    const channel = item.snippet?.channelTitle
    const iso = item.contentDetails?.duration
    if (!id || !title || !iso) continue

    const durationSeconds = parseIsoDuration(iso)
    if (durationSeconds <= 0 || durationSeconds > maxSeconds) continue

    const thumb =
      item.snippet?.thumbnails?.medium?.url ||
      item.snippet?.thumbnails?.high?.url ||
      item.snippet?.thumbnails?.default?.url ||
      `https://img.youtube.com/vi/${id}/hqdefault.jpg`

    candidates.push({
      id,
      title,
      channel: channel || "",
      durationSeconds,
      durationMinutes: durationSeconds / 60,
      durationLabel: formatDurationLabel(durationSeconds),
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnail: thumb,
    })
  }

  // Closest to the requested duration without going over.
  candidates.sort(
    (a, b) =>
      Math.abs(a.durationSeconds - maxSeconds) -
      Math.abs(b.durationSeconds - maxSeconds),
  )

  return candidates
}
