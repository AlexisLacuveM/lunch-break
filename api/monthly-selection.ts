import { pickMonthlyVideos, type Category, type LiveVideo } from "./_lib/gemini"
import { findCandidates, type Lang } from "./_lib/youtube"

export const config = {
  maxDuration: 60,
}

const VALID_LANGS = new Set<Lang>(["fr", "en", "es"])

const MONTHLY_THEMES: Record<Lang, Array<{
  key: Category
  label: string
  query: string
}>> = {
  fr: [
    {
      key: "business",
      label: "Business",
      query: "business entrepreneuriat stratégie",
    },
    {
      key: "productivity",
      label: "Productivité",
      query: "productivité organisation efficacité",
    },
    {
      key: "truestory",
      label: "Histoire vraie",
      query: "histoire vraie documentaire récit",
    },
    {
      key: "culture",
      label: "Culture générale",
      query: "culture générale vulgarisation",
    },
    {
      key: "tech",
      label: "Tech & Science",
      query: "technologie science vulgarisation",
    },
    {
      key: "personal",
      label: "Développement personnel",
      query: "développement personnel motivation",
    },
  ],
  en: [
    {
      key: "business",
      label: "Business",
      query: "business strategy entrepreneurship",
    },
    {
      key: "productivity",
      label: "Productivity",
      query: "productivity habits time management",
    },
    {
      key: "truestory",
      label: "True Story",
      query: "true story documentary narrative",
    },
    {
      key: "culture",
      label: "General Knowledge",
      query: "general knowledge explainer",
    },
    {
      key: "tech",
      label: "Tech & Science",
      query: "technology science explained",
    },
    {
      key: "personal",
      label: "Self Improvement",
      query: "self improvement personal growth",
    },
  ],
  es: [
    {
      key: "business",
      label: "Negocios",
      query: "negocios emprendimiento estrategia",
    },
    {
      key: "productivity",
      label: "Productividad",
      query: "productividad organización hábitos",
    },
    {
      key: "truestory",
      label: "Historia real",
      query: "historia real documental relato",
    },
    {
      key: "culture",
      label: "Cultura general",
      query: "cultura general divulgación",
    },
    {
      key: "tech",
      label: "Tecnología & Ciencia",
      query: "tecnología ciencia divulgación",
    },
    {
      key: "personal",
      label: "Desarrollo personal",
      query: "desarrollo personal motivación",
    },
  ],
}

/** Monthly picks target roughly 8–20 minutes. */
const MONTHLY_MAX_MINUTES = 20

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const lang = body?.lang

    if (typeof lang !== "string" || !VALID_LANGS.has(lang as Lang)) {
      return Response.json({ error: "Invalid request body" }, { status: 400 })
    }

    const themes = MONTHLY_THEMES[(lang as Lang)]
    const withCandidates = await Promise.all(
      themes.map(async (theme) => ({
        key: theme.key,
        label: theme.label,
        candidates: await findCandidates(
          theme.query,
          MONTHLY_MAX_MINUTES,
          lang as Lang,
        ),
      })),
    )

    const usable = withCandidates.filter((t) => t.candidates.length > 0)
    if (usable.length === 0) {
      return Response.json({ error: "No monthly videos found" }, {
        status: 404,
      })
    }

    const videos: LiveVideo[] = await pickMonthlyVideos(lang as Lang, usable)
    return Response.json(videos)
  } catch (err) {
    console.error("monthly-selection error:", err)
    const message = err instanceof Error ? err.message : "Selection failed"
    return Response.json({ error: message }, { status: 500 })
  }
}
