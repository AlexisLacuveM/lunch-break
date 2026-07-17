# Prompt Figma — Lunch Break (application web)

Copie-colle l'intégralité de ce document dans Figma (ou dans l'outil de génération de design que tu utilises). Il décrit le produit, le ton visuel, les écrans à livrer, les composants et les interactions attendues.

---

## 1. Le produit

**Nom du produit :** Lunch Break

**Pitch :** Lunch Break est une application web qui trouve, en quelques secondes, LA vidéo YouTube parfaite pour une pause déjeuner. L'utilisateur indique ce qu'il a envie de regarder (business, productivité, histoire vraie, culture générale, tech & science, développement personnel, ou un thème libre) et le temps exact dont il dispose. L'app lui propose alors une sélection ultra-ciblée de seulement **3 vidéos** — jamais plus — pour lui éviter la paralysie du choix et un repas qui refroidit pendant qu'il hésite.

**Ce que le produit n'est pas :** ce n'est pas un moteur de recherche généraliste, ni un flux infini de recommandations. La promesse centrale est la sobriété du choix : 3 options, point.

**Contexte d'usage :** l'utilisateur ouvre le site sur son ordinateur au bureau ou chez lui, pendant une pause déjeuner de 5 à 90 minutes. Il est pressé, un peu fatigué en début d'après-midi, et veut une décision rapide, sans effort.

**Plateforme :** application **web** (desktop en priorité, mais qui doit rester utilisable sur tablette et mobile en responsive). Ce n'est pas une application mobile native.

**Langues :** l'interface doit exister en français, anglais et espagnol, avec un sélecteur de langue visible et accessible en permanence (par exemple en haut à droite).

---

## 2. Direction visuelle

Le ton est **chaleureux mais professionnel** : on garde une touche d'identité "pause déjeuner / bistrot", mais assagie — l'ambiance ne doit jamais tirer vers le kitsch, le too-fun ou l'amateur. Le rendu final doit ressembler à un vrai produit SaaS soigné, pas à un projet étudiant.

Quelques pistes concrètes à explorer et raffiner :

- **Palette :** une base neutre et sobre (blanc cassé / gris chaud clair pour les fonds, un vert foncé profond ou un anthracite chaud pour les éléments structurants comme la nav ou le header), avec **un ou deux accents chaleureux food/lunch** utilisés avec parcimonie (une moutarde dorée et/ou une terracotta/rouille), réservés aux call-to-action, badges et éléments actifs — pas étalés partout.
- **Typographie :** une police sans-serif moderne et très lisible pour tout le texte fonctionnel (labels, boutons, contenu), et éventuellement une typo à personnalité un peu plus marquée réservée au seul logo/nom "Lunch Break" dans le header, pour garder un clin d'œil chaleureux sans sacrifier le sérieux du reste de l'interface.
- **Formes :** coins arrondis modérés, cartes avec ombres légères et discrètes, beaucoup d'espace blanc, grille propre et alignée. Éviter les textures illustrées trop appuyées (pas de fond façon tableau noir craie sur toute la page, par exemple) — l'identité "lunch" doit passer par de petits détails (une icône, un accent de couleur, un pictogramme d'assiette/horloge) plutôt que par un décor omniprésent.
- **Micro-détails bienvenus :** une icône ou un léger symbole rappelant le déjeuner/le temps (horloge, plateau, couverts stylisés) utilisé avec discrétion dans le logo, les états vides ou les illustrations d'accompagnement — jamais envahissant.

**Référence de ton :** pense à des produits comme Linear, Notion ou Cal.com pour la rigueur et l'épure, avec une chaleur en plus empruntée à des marques food/lifestyle premium (pas fast-food, plutôt "brasserie de quartier bien tenue").

---

## 3. Navigation

Navigation principale en **barre horizontale en haut de page (top nav)**, fixe au scroll, contenant :

- Le logo/nom "Lunch Break" à gauche.
- 3 items de navigation centrés ou à droite du logo :
  1. **Accueil** (l'écran de recherche/résultats, décrit en 4.1 et 4.2)
  2. **Sélection du mois** (décrit en 4.3)
  3. **Paramètres** (décrit en 4.4)
- À l'extrême droite : le sélecteur de langue (FR / EN / ES) et un avatar/menu utilisateur (accès rapide au profil).
- L'item actif doit être visuellement distinct (couleur d'accent, soulignement ou fond).

En version mobile/tablette (< 768px), cette top nav peut se transformer en menu hamburger ou en barre simplifiée — à la discrétion du design, tant que les 3 sections restent accessibles en 1 clic/tap.

---

## 4. Écrans à concevoir

### 4.1 — Accueil : formulaire de recherche

Écran d'entrée principal, doit tenir sans scroll excessif sur un écran desktop standard (1440×900).

Contenu :
- Un en-tête clair avec le nom du produit et une accroche courte expliquant la promesse ("Dis-nous ce que tu veux regarder et combien de temps tu as. 3 vidéos, pas une de plus.").
- Une section **"Envie de quoi ?"** avec des chips/pastilles sélectionnables (un seul choix actif à la fois) : Business, Productivité, Histoire vraie, Culture générale, Tech & Science, Développement personnel.
- Un champ texte libre en alternative ("Ou précise ton envie...") qui désélectionne les chips quand l'utilisateur tape dedans.
- Une section **"Temps disponible"** avec un slider/curseur allant de 5 à 90 minutes, par paliers de 5 minutes (5, 10, 15, 20... 90), avec un affichage numérique bien visible de la valeur sélectionnée, et deux boutons +/- à côté du slider pour ajuster sans glisser.
- Un bouton principal, large, bien visible : **"Composer mon menu"** (ou équivalent selon la langue).
- Un état de chargement (le bouton devient désactivé, un message d'attente animé apparaît, par ex. "On cherche tes 3 vidéos...").
- Un état d'erreur discret mais clair si la recherche échoue, avec invitation à réessayer.

### 4.2 — Accueil : résultats

Une fois la recherche effectuée, la zone du formulaire est remplacée par les résultats (le formulaire peut se réduire/masquer, avec un bouton "Refaire une recherche" pour y revenir) :

- Un rappel du thème et du temps demandés.
- **Exactement 3 cartes vidéo**, alignées horizontalement sur desktop (en colonne sur mobile), chacune contenant :
  - Miniature de la vidéo
  - Titre de la vidéo
  - Nom de la chaîne
  - Durée affichée clairement
  - Une phrase courte expliquant pourquoi cette vidéo a été choisie
  - Un bouton d'action clair : **"Regarder sur YouTube"** (le clic ouvre YouTube dans un nouvel onglet — il n'y a pas de lecture vidéo intégrée dans l'app, uniquement une redirection).
- Le design de ces 3 cartes doit rester cohérent avec le reste de l'interface (pas besoin de reprendre une métaphore de "ticket de caisse" — une carte propre et professionnelle suffit, avec éventuellement un discret numéro 1/2/3 pour rappeler qu'il n'y a que 3 choix).

### 4.3 — Sélection du mois

Une page dédiée présentant une sélection curatée et renouvelée de 6 vidéos, couvrant les 6 thématiques proposées à l'accueil (une vidéo par thème) :

- Un titre de page et une courte accroche ("Une sélection variée de 6 pauses déjeuner qu'on a adorées ce mois-ci, tous thèmes confondus").
- Un bouton discret pour régénérer/rafraîchir la sélection.
- Une liste ou grille de 6 cartes vidéo, chacune avec : miniature, badge de catégorie/thème, titre, chaîne, durée, courte justification, bouton "Regarder sur YouTube".
- Prévoir un état de chargement et un état d'erreur identiques en esprit à ceux de l'accueil.

### 4.4 — Paramètres

Page en 3 sections claires (peuvent être des onglets internes, ou des blocs empilés verticalement — au choix du design, tant que c'est bien hiérarchisé) :

**a) Mon profil**
- Champ Nom
- Champ Email
- Bouton "Enregistrer" avec une confirmation visuelle discrète après sauvegarde ("Profil enregistré ✓")

**b) Mon plan (abonnement)**
- Deux cartes de plan côte à côte : **Gratuit** et **Premium**, chacune avec son nom, son prix, une liste de fonctionnalités (avec coches), et un bouton d'action.
- Le plan actif est visuellement mis en avant (bordure ou fond distinct + badge "Plan actuel").
- Une mention discrète sous les cartes précisant qu'il s'agit d'une démonstration sans paiement réel, si applicable à ce stade du projet.

**c) Informations / compte**
- Langue actuelle de l'app
- Numéro de version
- Un bouton d'action secondaire (ton "danger" discret, pas agressif) pour réinitialiser les données locales de l'utilisateur.

---

## 5. Composants du design system à livrer

Merci de constituer une bibliothèque de composants réutilisables (avec variants et auto-layout) couvrant au minimum :

- Boutons : primaire, secondaire, désactivé, texte/lien
- Chips de sélection (état par défaut / actif / survol)
- Champ de texte (défaut / focus / erreur)
- Slider avec paliers + affichage de valeur
- Carte vidéo (utilisée en accueil-résultats et en sélection du mois, avec variante "avec badge catégorie" et "sans badge")
- Carte de plan tarifaire (état actif / inactif)
- Barre de navigation top nav (avec état d'item actif)
- Sélecteur de langue
- Bandeau de chargement / message d'attente
- Bandeau d'erreur
- Confirmation/toast discret (ex. "Profil enregistré ✓")

---

## 6. Prototype attendu (interactions à câbler dans Figma)

Le rendu final doit être un **prototype cliquable**, pas seulement des maquettes statiques isolées. Merci de relier :

1. Clic sur chaque item de la top nav → bascule vers l'écran correspondant (Accueil / Sélection du mois / Paramètres).
2. Sur l'accueil : sélection d'une chip → état actif visible ; saisie dans le champ libre → désélection des chips.
3. Interaction avec le slider de durée → mise à jour de la valeur affichée.
4. Clic sur "Composer mon menu" → transition vers l'état "résultats" (peut passer par un état de chargement intermédiaire dans le prototype).
5. Clic sur "Refaire une recherche" depuis les résultats → retour au formulaire vide.
6. Sur "Sélection du mois" : clic sur le bouton de rafraîchissement → état de chargement puis retour à la liste.
7. Sur "Paramètres" : bascule entre les 2 plans (clic sur le bouton d'un plan → il devient le plan actif, l'autre redevient sélectionnable).
8. Changement de langue (FR/EN/ES) → si possible, illustrer au moins un écran dans les 3 langues pour valider que les textes plus longs (notamment l'anglais/l'espagnol) ne cassent pas la mise en page.

---

## 7. Responsive

Livrer au minimum 2 tailles par écran clé (Accueil-formulaire, Accueil-résultats, Sélection du mois, Paramètres) :

- **Desktop** : 1440px de large (grille confortable, cartes vidéo côte à côte)
- **Mobile** : 375px de large (tout empilé en colonne unique, top nav simplifiée)

---

## 8. Livrables attendus

- Un fichier Figma organisé en pages claires : `Design system`, `Accueil`, `Sélection du mois`, `Paramètres`, `Prototype`.
- La bibliothèque de composants du point 5, avec variants nommés proprement.
- Les maquettes desktop et mobile de chaque écran du point 4.
- Le prototype cliquable reliant les écrans selon les interactions du point 6.
- Idéalement, des styles de couleur et de texte définis comme variables/styles partagés (pas de couleurs "en dur"), pour faciliter la reprise en développement ensuite.
