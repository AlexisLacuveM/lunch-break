# Lunch Break

Site qui recommande des vidéos YouTube pour une pause déjeuner. Front-end React 19 + Vite + TypeScript + Tailwind CSS v4, avec des fonctions serverless Vercel.

Stack serveur (gratuit, sans carte bancaire) :
- **YouTube Data API v3** — trouve des vidéos candidates (durée exacte, métadonnées)
- **Gemini** (texte simple, sans grounding) — choisit les meilleures et rédige les justifications

## Prérequis

- Node.js 20+
- [pnpm](https://pnpm.io/)
- Une clé [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com)
- Une clé [Gemini (Google AI Studio)](https://aistudio.google.com/apikey)

## Développement local

1. Copier `.env.example` vers `.env` et renseigner les clés **serveur** :

```bash
cp .env.example .env
# Éditer .env :
# YOUTUBE_API_KEY=...
# GEMINI_API_KEY=...
```

2. Installer les dépendances :

```bash
pnpm install
```

3. Lancer le front **et** les fonctions `/api` (recommandé) :

```bash
pnpm run dev:vercel
```

`vercel dev` sert le front Vite et les routes `api/search-videos` / `api/monthly-selection`, en chargeant les variables depuis `.env` / `.env.local`.

Pour le front seul (sans API) :

```bash
pnpm run dev
```

## Build

```bash
pnpm run build
```

## Déploiement sur Vercel

1. Pousser le dépôt sur GitHub (ou GitLab / Bitbucket).
2. Sur [vercel.com/new](https://vercel.com/new), importer le repo. Vercel détecte Vite via `vercel.json`.
3. Dans **Project Settings → Environment Variables**, ajouter :
   - `YOUTUBE_API_KEY`
   - `GEMINI_API_KEY`
   - Environnements : Production, Preview, Development
4. Déployer. Les fichiers `api/*.ts` deviennent des Vercel Functions ; les clés ne sont jamais embarquées dans le bundle client.

Ne jamais committer un fichier `.env` contenant de vraies clés (déjà listé dans `.gitignore`).

## Limites à connaître

- **Langue parlée** : YouTube n’offre pas de filtre fiable à 100 % sur la langue parlée. On utilise `relevanceLanguage` + des mots-clés dans la langue cible ; certaines vidéos dans une autre langue peuvent passer.
- **Quota YouTube** : ~10 000 unités/jour (une recherche ≈ 100 unités). Suffisant pour un usage perso / MVP, pas pour un fort trafic public sans cache.
- **Gemini** : mode texte uniquement (pas de Google Search grounding), pour rester sur le palier gratuit.
