# Consignes pour les assistants IA (Claude, Codex, etc.)

Portfolio BTS SIO SISR de Nathan Rama, en HTML statique publié par GitHub Pages (`main` → https://nrcby.github.io/me/).

## À lire avant toute modification
- `DESIGN.md` : charte visuelle et rédactionnelle (direction, couleurs, typographie, composants).
- `MAINTENANCE.md` : structure du dépôt et commandes.
- `CHECKLIST-PUBLICATION.md` : règles de confidentialité et d'honnêteté.

## Règles impératives
1. **Ne jamais modifier** le contenu entre `<!-- commun:… -->` et `<!-- /commun:… -->` dans une page. Il faut modifier `partials/`, puis lancer `node scripts/site.mjs synchro`.
2. Toujours terminer par `node scripts/site.mjs verifier`, qui doit afficher « Aucune erreur ».
3. Aucune couleur, taille ou durée en dur : utiliser les variables de `css/tokens.css`.
4. Aucun attribut `style=""`, aucun script en ligne, aucun `innerHTML`, aucune dépendance ni CDN.
5. **Honnêteté** : ne jamais inventer de compétence, de date, d'outil ou de résultat. Une information inconnue s'écrit `<span class="a-completer">Soon...</span>`. Les projets de cybersécurité sont présentés comme des apprentissages, jamais comme une expertise.
6. **Confidentialité** : aucun nom de personne, de client, d'IP réelle ou de machine interne. Le téléphone et l'adresse ne sont jamais publiés.
7. Pas d'emoji, pas de point d'exclamation, casse de phrase, graisses 400 et 500 seulement.
8. Le tableau E4 (`tableau-e4.html`) reproduit l'annexe 6-1 officielle : trois groupes (formation, stage de 1re année, stage de 2e année), les compétences notées par leur numéro dans chacun des six blocs. Les numéros `E4·01` à `E4·NN` suivent l'ordre de ce tableau et doivent rester identiques dans `projets/index.html`, les fiches et l'accueil. Les projets hors tableau portent `.etiquette`, jamais `.etiquette-e4`.
10. Toute capture publiée passe par `scripts/anonymiser.py` (clients, comptes, identifiants, numéros de série floutés ; onglets, favoris et barre des tâches coupés). Les captures restent nettes en dehors des zones sensibles ; seule la capture de l'analyse .NET porte un voile léger et le filigrane NRCBY (`--voile 1.0 --filigrane`). Ne jamais lier les documents Google Drive d'origine : ils ne sont pas anonymisés.
9. Nouvelle fiche : `node scripts/site.mjs nouvelle-fiche <slug> "<Titre>" <n°>`.

## Revue de design
Le skill [unslop](https://github.com/heydamir/unslop) est déclaré dans `.claude/settings.json`. Pour une nouvelle passe de design, lancer `/unslop` en mode « polish » (le site est déjà conforme) en reprenant la direction de `DESIGN.md` plutôt qu'en en inventant une nouvelle.
