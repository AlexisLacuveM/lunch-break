import { pickVideos, type LiveVideo } from "./_lib/gemini"
import { findCandidates, type Lang } from "./_lib/youtube"

export const config = {
  maxDuration: 60,
}

const VALID_LANGS = new Set<Lang>(["fr", "en", "es"])

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const themeQuery = body?.themeQuery
    const minutes = body?.minutes
    const lang = body?.lang

    if (
      typeof themeQuery !== "string" ||
      themeQuery.trim().length === 0 ||
      typeof minutes !== "number" ||
      !Number.isFinite(minutes) ||
      minutes <= 0 ||
      typeof lang !== "string" ||
      !VALID_LANGS.has(lang as Lang)
    ) {
      return Response.json({ error: "Invalid request body" }, { status: 400 })
    }

    const query = themeQuery.trim()
    const candidates = await findCandidates(query, minutes, lang as Lang)
    if (candidates.length === 0) {
      return Response.json(
        { error: "No videos found for this theme and duration" },
        { status: 404 },
      )
    }

    const videos: LiveVideo[] = await pickVideos(
      query,
      minutes,
      lang as Lang,
      candidates,
      3,
    )
    return Response.json(videos)
  } catch (err) {
    console.error("search-videos error:", err)
    const message = err instanceof Error ? err.message : "Search failed"
    return Response.json({ error: message }, { status: 500 })
  }
}
