# Maintenir le portfolio

Le site reste en **HTML statique pur** : GitHub Pages publie le dépôt tel quel, sans étape de compilation, et ce que le jury voit correspond exactement aux fichiers du dépôt. Pour que les quinze pages restent cohérentes, les parties communes ne sont écrites qu'une seule fois, et un script vérifie les règles.

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent. Aucune dépendance à installer.

---

## Structure du dépôt

```
index.html, cv.html, tableau-e4.html, veille.html, security.html, 404.html
projets/              index.html (sommaire) + une fiche par réalisation
partials/             blocs communs : head.html, entete.html, pied.html   ← SOURCE UNIQUE
modeles/              fiche-projet.html, modèle d'une nouvelle fiche
css/                  tokens.css (valeurs) · layout.css (structure) · components.css (composants)
js/main.js            menu mobile + année du pied de page, rien d'autre
fonts/                Geist et Geist Mono (licence OFL)
assets/projets/       captures anonymisées, un dossier par fiche (assets/brut/ = originaux, ignoré par git)
scripts/site.mjs      outil de maintenance : synchro, verifier, nouvelle-fiche
scripts/anonymiser.py floute et recadre une capture avant publication
DESIGN.md             charte graphique et rédactionnelle
CHECKLIST-PUBLICATION.md   à cocher avant chaque mise en ligne
```

Chaque page contient trois blocs délimités par des marqueurs :

```html
<!-- commun:head -->   … <!-- /commun:head -->
<!-- commun:entete --> … <!-- /commun:entete -->
<!-- commun:pied -->   … <!-- /commun:pied -->
```

**Ne jamais modifier ces blocs à la main dans une page.** Il faut modifier le fichier dans `partials/`, puis lancer la synchro.

---

## Les trois commandes

```bash
node scripts/site.mjs synchro      # recopie partials/ dans toutes les pages (chemins et page active calculés)
node scripts/site.mjs verifier     # contrôle les règles, à lancer avant chaque commit
node scripts/site.mjs nouvelle-fiche <slug> "<Titre>" <n°E4>
```

`verifier` bloque (code de sortie 1) si :
- un bloc commun n'est plus à jour ou manque ;
- une page n'a pas exactement un `<h1>`, ou n'a pas de `<title>` ou de meta description ;
- un attribut `style=""`, une balise `<style>`, un script en ligne ou un `innerHTML` est présent ;
- un emoji est présent ;
- un lien interne est cassé ;
- un lien `target="_blank"` n'a pas de `rel="noopener"`, ou une image n'a pas d'`alt` ;
- une couleur est écrite en dur dans un CSS autre que `tokens.css`.

Il **avertit** (sans bloquer) en cas de point d'exclamation ou de mot survendu (« expertise », « approfondi »…), et il compte les `Soon...` restants page par page, ce qui donne une liste de tâches avant l'épreuve E4.

Une GitHub Action (`.github/workflows/verifier.yml`) relance `verifier` à chaque push. Une croix rouge dans l'onglet *Actions* signale une règle cassée.

---

## Tâches courantes

### Remplir un champ « Soon... »
Remplacer `<span class="a-completer">Soon...</span>` par le texte réel, puis mettre à jour la même information dans `tableau-e4.html` si elle y figure.

### Ajouter une réalisation
1. `node scripts/site.mjs nouvelle-fiche supervision-zabbix "Supervision avec Zabbix" 10`
2. Remplir `projets/supervision-zabbix.html` et supprimer les sections sans objet.
3. Dans `projets/index.html`, copier un `<li>` dans le bon groupe (formation, stage de 1re année, stage de 2e année) et mettre l'étiquette `E4·NN`.
4. Dans `tableau-e4.html`, ajouter la ligne dans le même groupe : numéro, titre lié à la fiche, période (JJ/MM/AA au JJ/MM/AA), puis le numéro des compétences dans chacune des six colonnes (la liste numérotée est sous le tableau). Recopier les mêmes compétences dans la section « Compétences du tableau E4 » de la fiche.
5. Si la réalisation est importante, l'ajouter en carte sur l'accueil (copier une `.carte.carte-lien` existante).
6. `node scripts/site.mjs verifier`

### Ajouter une page à la navigation
1. Créer la page en copiant une page simple (`veille.html`, par exemple).
2. Ajouter le lien dans `partials/entete.html` avec un attribut `data-nav="nom"`.
3. Dans `scripts/site.mjs`, fonction `sectionDe`, associer le fichier à ce `nom`.
4. `node scripts/site.mjs synchro` puis `verifier`.

### Modifier une couleur, une taille, un espacement
Modifier uniquement `css/tokens.css`. Si une nouvelle valeur est nécessaire, la déclarer d'abord comme variable dans `tokens.css`, puis l'utiliser.

### Ajouter une capture d'écran (preuve)
1. Mettre l'original dans `assets/brut/` (ignoré par git, jamais publié).
2. Repérer ce qu'il faut masquer : noms de clients, d'utilisateurs ou de postes, adresses e-mail, identifiants de tenant, domaines, IP, onglets et favoris du navigateur, barre des tâches.
3. Recadrer et flouter, ce qui retire aussi toutes les métadonnées :
   ```bash
   python3 scripts/anonymiser.py assets/brut/capture.png assets/projets/<fiche>/04-titre.webp \
       --recadrer 0,120,1365,718 --flouter 1100,122,1365,162 --masquer 0,600,400,720
   ```
   Le script ajoute toujours un voile léger sur toute l'image (presque lisible), pour qu'on ne puisse pas reprendre la capture telle quelle ; garder les originaux nets pour le jury.
   `--filigrane` ajoute au centre un filigrane discret « Nathan Rama · Portfolio BTS SIO », à réserver aux captures les plus faciles à réutiliser (utilisé pour l'analyse .NET).
   `--flouter` rend un texte illisible ; `--masquer` cache entièrement une zone (messagerie, explorateur ou autre fenêtre personnelle à l'arrière-plan).
4. Ouvrir le résultat et vérifier à l'œil qu'aucune donnée sensible ne reste lisible.
5. Dans la fiche, section « Captures », copier un `<figure>` existant : `src`, `href`, `alt` (description factuelle), `width` et `height` (affichés par le script), et une légende numérotée.
6. Faire valider les captures de stage par le tuteur avant de publier.

---

## Avant de publier

```bash
node scripts/site.mjs synchro
node scripts/site.mjs verifier
```
Puis cocher `CHECKLIST-PUBLICATION.md`, faire le commit et le push sur `main`. GitHub Pages met le site à jour en une à deux minutes.

## Revenir en arrière

L'état du site avant la refonte de novembre 2026 est conservé dans la branche **`backup-avant-unslop`**.
- Consulter l'ancien site : `git checkout backup-avant-unslop`
- Tout restaurer sur `main` :
  ```bash
  git checkout main
  git reset --hard backup-avant-unslop
  git push --force-with-lease origin main
  ```
- Annuler seulement la refonte en gardant l'historique : `git revert <commit-de-la-refonte>`
