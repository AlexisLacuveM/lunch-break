# Dossier de passation — Lunch Break → Cursor

Ce document liste ce qui est **déjà fait** (ne pas retoucher sans raison) et ce qu'il **reste à construire** (le vrai travail de Cursor : la partie backend/production).

---

## ✅ Déjà fait — front-end complet

- 3 écrans fonctionnels : Accueil (recherche + résultats), Sélection du mois, Paramètres.
- Recherche réelle de vidéos via l'API Claude + recherche web (`src/lib/videoApi.ts`), avec filtre strict de langue (FR/EN/ES) et de durée.
- Vraies miniatures YouTube, lecture intégrée via modale (`src/components/VideoModal.tsx`).
- Thème clair/sombre avec bascule dans Paramètres, palette rouge/blanc/noir.
- Profil et plan (Gratuit/Premium) sauvegardés en local (`localStorage`) — survivent au rechargement, mais restent propres à un seul navigateur.
- i18n complet FR/EN/ES.

**Ne rien changer côté design/UI sauf si explicitement demandé.**

---

## 🔧 À faire par Cursor — la partie production

### 1. Sécuriser la clé API (priorité absolue avant toute mise en ligne publique)

**Fichier concerné :** `src/lib/videoApi.ts`, fonction `callClaude()`.

Actuellement, cette fonction appelle `https://api.anthropic.com/v1/messages` **directement depuis le navigateur** avec une clé API lue dans `import.meta.env.VITE_ANTHROPIC_API_KEY`. N'importe quel visiteur peut ouvrir les outils de développement de son navigateur et voler cette clé.

**Ce qu'il faut faire :**
- Créer un petit backend (route API Next.js, fonction serverless Vercel/Netlify, ou petit serveur Express/Fastify) qui reçoit `{ themeQuery, minutes, lang }` ou `{ lang }` (pour la sélection du mois), et qui fait l'appel à l'API Anthropic **côté serveur**, avec la clé stockée en variable d'environnement serveur (jamais préfixée `VITE_`, pour qu'elle ne soit pas embarquée dans le bundle client).
- Modifier `src/lib/videoApi.ts` pour que `fetchPicks()` et `fetchMonthlySelection()` appellent ce nouvel endpoint interne (ex. `POST /api/search-videos`, `POST /api/monthly-selection`) au lieu d'appeler `api.anthropic.com` directement.
- Le prompt système et la logique de parsing JSON (`cleanJsonText`, `repairTruncatedArray`) peuvent être déplacés tels quels côté serveur — ils n'ont pas besoin d'être réécrits, juste relocalisés.

### 2. Compte utilisateur réel (si tu veux que le profil suive l'utilisateur sur plusieurs appareils)

Actuellement le profil et le plan sont stockés uniquement en local sur le navigateur (`localStorage`, voir `src/components/SettingsScreen.tsx`). C'est suffisant pour une démo, mais :
- Si tu veux qu'un utilisateur retrouve son profil sur un autre appareil, il faut un vrai système de compte (authentification + base de données — ex. Supabase, Firebase Auth, ou un backend maison avec sessions/JWT).
- Si ce n'est pas nécessaire pour le lancement, on peut laisser tel quel.

### 3. Paiement réel (uniquement si le plan Premium doit vraiment être payant)

Le plan Premium est actuellement une bascule visuelle sans paiement (`src/components/SettingsScreen.tsx`, section "Plan"), avec une mention explicite "Démonstration — aucun paiement réel". Pour un vrai abonnement payant :
- Intégrer Stripe (ou équivalent) avec Stripe Checkout / Customer Portal.
- Stocker le statut d'abonnement côté serveur (lié au compte utilisateur du point 2), pas dans le `localStorage` du navigateur — sinon n'importe qui peut se donner le plan Premium en modifiant ses données locales.

### 4. Déploiement

- Choisir un hébergeur (Vercel recommandé pour un projet Vite + fonctions serverless, sinon Netlify).
- Configurer les variables d'environnement serveur (clé Anthropic, éventuellement clés Stripe/Supabase) dans les réglages du projet sur la plateforme choisie — jamais dans le code ni dans un fichier `.env` commité.
- Vérifier que `.env` est bien listé dans `.gitignore` avant de pousser sur un dépôt Git public.

---

## Priorité conseillée

1. Point 1 (sécuriser la clé API) — **obligatoire**, sans ça le site ne peut pas être mis en ligne publiquement sans exposer la clé.
2. Point 4 (déploiement) — pour avoir une URL publique testable.
3. Points 2 et 3 (comptes réels, paiement réel) — uniquement si le produit doit aller au-delà d'une démo/MVP.
