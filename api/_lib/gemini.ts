import type { Lang, YoutubeCandidate } from "./youtube"

export type Category = "business" | "productivity" | "truestory" | "culture" | "tech" | "personal"

export interface LiveVideo {
  id: string
  title: string
  channel: string
  durationLabel: string
  url: string
  reason: string
  category?: Category
}

interface RawPick {
  id?: string
  title?: string
  channel?: string
  duration_label?: string
  url?: string
  reason?: string
  category?: string
}

/** Free-tier Flash-Lite model (see https://ai.google.dev/gemini-api/docs/pricing). No grounding. */
const GEMINI_MODEL = "gemini-3.1-flash-lite"

function langName(lang: Lang): string {
  return lang === "fr" ? "French" : lang === "es" ? "Spanish" : "English"
}

function geminiApiKey(): string {
  const key = process.env.GEMINI_API_KEY
  if (!key) {
    throw new Error(
      "Missing GEMINI_API_KEY — set it in your environment (see .env.example).",
    )
  }
  return key
}

function cleanJsonText(text: string): string {
  let t = text.trim()
  t = t
    .replace(/^```json/i, "")
    .replace(/^```/, "")
    .replace(/```$/, "")
  t = t.trim()
  const start = t.indexOf("[")
  const end = t.lastIndexOf("]")
  if (start !== -1 && end !== -1) t = t.substring(start, end + 1)
  return t
}

function repairTruncatedArray(text: string): RawPick[] {
  const objects: RawPick[] = []
  let depth = 0
  let startIdx = -1
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === "{") {
      if (depth === 0) startIdx = i
      depth++
    } else if (ch === "}") {
      depth--
      if (depth === 0 && startIdx !== -1) {
        const candidate = text.substring(startIdx, i + 1)
        try {
          objects.push(JSON.parse(candidate))
        } catch {
          // skip malformed fragment
        }
        startIdx = -1
      }
    }
  }
  return objects
}

function candidatePayload(c: YoutubeCandidate) {
  return {
    id: c.id,
    title: c.title,
    channel: c.channel,
    duration_label: c.durationLabel,
    duration_minutes: Number(c.durationMinutes.toFixed(2)),
    url: c.url,
  }
}

async function callGemini(prompt: string): Promise<RawPick[]> {
  const key = geminiApiKey()
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(key)}`

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(
      `Gemini error ${response.status}${
        detail ? `: ${detail.slice(0, 200)}` : ""
      }`,
    )
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
  }
  const fullText = (data.candidates ?? [])
    .flatMap((c) => c.content?.parts ?? [])
    .map((p) => p.text ?? "")
    .filter(Boolean)
    .join("\n")

  if (!fullText) throw new Error("Empty Gemini response")

  const cleaned = cleanJsonText(fullText)
  let parsed: RawPick[]
  try {
    const value = JSON.parse(cleaned)
    parsed = Array.isArray(value)
      ? value
      : (value?.videos ?? value?.picks ?? [])
  } catch {
    parsed = repairTruncatedArray(cleaned)
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Empty Gemini JSON")
  }
  return parsed
}

function toLiveVideo(
  raw: RawPick,
  byId: Map<string, YoutubeCandidate>,
  categoryFallback?: Category,
): LiveVideo | null {
  const idFromUrl = raw.url?.match(/[?&]v=([a-zA-Z0-9_-]{11})/)?.[1]
  const id = raw.id || idFromUrl
  if (!id) return null

  const source = byId.get(id)
  const title = raw.title || source?.title
  const url = raw.url || source?.url || `https://www.youtube.com/watch?v=${id}`
  if (!title) return null

  return {
    id,
    title,
    channel: raw.channel || source?.channel || "",
    durationLabel: raw.duration_label || source?.durationLabel || "",
    url,
    reason: raw.reason || "",
    category:
      raw.category?.toLowerCase() as Category | undefined || categoryFallback,
  }
}

export async function pickVideos(
  themeQuery: string,
  minutes: number,
  lang: Lang,
  candidates: YoutubeCandidate[],
  count: number,
): Promise<LiveVideo[]> {
  if (candidates.length === 0) throw new Error("No YouTube candidates")

  const ln = langName(lang)
  const pool = candidates.slice(0, 25).map(candidatePayload)
  const prompt = `You are the recommendation engine for "Lunch Break", a site that picks YouTube videos for a lunch break.

Theme: ${themeQuery}
Available time: ${minutes} minutes (every pick must already be <= this; candidates are pre-filtered).
Spoken/UI language for the "reason" field: ${ln}.

Here are real candidate videos (JSON). Choose the ${count} best matches for the theme and duration. Prefer variety of channels when possible. Prefer videos closest to ${minutes} minutes without going over.

Candidates:
${JSON.stringify(pool)}

Respond ONLY with a strict JSON array of exactly ${count} objects (or fewer only if there are not enough candidates), no markdown:
[{"id":"...","title":"...","channel":"...","duration_label":"12:34","url":"https://www.youtube.com/watch?v=XXXXXXXXXXX","reason":"..."}]
Use only ids/urls from the candidates. Write each "reason" in ${ln} (one short sentence).`

  const byId = new Map(candidates.map((c) => [c.id, c]))
  const raw = await callGemini(prompt)
  const videos = raw
    .map((r) => toLiveVideo(r, byId))
    .filter((v): v is LiveVideo => v !== null)

  // Deduplicate and fill from ranked candidates if Gemini returned fewer.
  const seen = new Set<string>()
  const result: LiveVideo[] = []
  for (const v of videos) {
    if (seen.has(v.id)) continue
    seen.add(v.id)
    result.push(v)
    if (result.length >= count) break
  }
  if (result.length < count) {
    for (const c of candidates) {
      if (seen.has(c.id)) continue
      result.push({
        id: c.id,
        title: c.title,
        channel: c.channel,
        durationLabel: c.durationLabel,
        url: c.url,
        reason: "",
      })
      seen.add(c.id)
      if (result.length >= count) break
    }
  }
  if (result.length === 0) throw new Error("No valid videos selected")
  return result.slice(0, count)
}

export async function pickMonthlyVideos(
  lang: Lang,
  themes: Array<{ key: Category label: string candidates: YoutubeCandidate[] }>,
): Promise<LiveVideo[]> {
  const ln = langName(lang)
  const packed = themes.map((t) => ({
    category: t.key,
    label: t.label,
    candidates: t.candidates.slice(0, 12).map(candidatePayload),
  }))

  const prompt = `You curate the monthly featured selection for "Lunch Break".

Pick exactly one video per theme below (6 total), in this order: ${themes.map((t) => t.key).join(", ")}.
Each video should suit a lunch break (roughly 8–20 minutes; candidates are already duration-filtered).
Write each "reason" in ${ln}.

Themes with candidates:
${JSON.stringify(packed)}

Respond ONLY with a strict JSON array of exactly 6 objects, no markdown:
[{"id":"...","title":"...","channel":"...","duration_label":"12:34","url":"https://www.youtube.com/watch?v=XXXXXXXXXXX","category":"business","reason":"..."}]
Use only ids/urls from the matching theme's candidates. category must be exactly one of: business, productivity, truestory, culture, tech, personal.`

  const byId = new Map<string, YoutubeCandidate>()
  for (const t of themes) {
    for (const c of t.candidates) byId.set(c.id, c)
  }

  const raw = await callGemini(prompt)
  const videos = raw
    .map((r, i) => toLiveVideo(r, byId, themes[i]?.key))
    .filter((v): v is LiveVideo => v !== null)

  const byCategory = new Map<Category, LiveVideo>()
  for (const v of videos) {
    const cat = v.category
    if (cat && !byCategory.has(cat)) byCategory.set(cat, v)
  }

  const result: LiveVideo[] = []
  for (const t of themes) {
    let pick = byCategory.get(t.key)
    if (!pick) {
      const c = t.candidates[0]
      if (!c) continue
      pick = {
        id: c.id,
        title: c.title,
        channel: c.channel,
        durationLabel: c.durationLabel,
        url: c.url,
        reason: "",
        category: t.key,
      }
    }
    result.push({ ...pick, category: t.key })
  }

  if (result.length === 0) throw new Error("No valid monthly videos selected")
  return result.slice(0, 6)
}
