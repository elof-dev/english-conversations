# English Conversations

Application Astro + TypeScript, sans backend ni compte. Node.js 22 recommandé.

## Démarrage

```sh
npm install
npm run dev
```

Ouvrir l'adresse affichée dans le terminal (habituellement http://localhost:4321).

`npm run build` génère le site statique dans `dist/`. `npm run preview` permet de le consulter.

## Contenu

`src/data/conversations.json` contient les conversations. Chaque conversation possède un `id` unique, une catégorie, un titre, une description, un contexte et des `sentences`. Chaque phrase comporte `speaker`, `fr` et `en` (trois traductions). Ajouter une conversation au tableau suffit pour l'afficher sur l'accueil. Ne pas réordonner les phrases d'une conversation déjà commencée sans prévoir une migration de la progression.

## Progression

Le navigateur enregistre automatiquement la phrase actuelle, le brouillon, les réponses, l'affichage des corrections et la dernière conversation ouverte dans localStorage. La progression est propre au navigateur et à l'origine du site. Aucun score. Les anciennes corrections sont accessibles sous chaque phrase. Une réponse vide peut être vérifiée pour consulter les propositions directement.
