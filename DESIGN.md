# Charte graphique — « Console de baie »

Ce fichier fixe les règles visuelles et rédactionnelles du portfolio. Toute modification du site doit les respecter. Les valeurs exactes vivent dans `css/tokens.css` : ce document explique **pourquoi** et **quand** les utiliser.

Méthode appliquée en novembre 2026 : [unslop](https://github.com/heydamir/unslop) de Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licence CC BY 4.0.

---

## 1. Direction

| | |
| --- | --- |
| **Produit** | Le portfolio d'un étudiant en BTS SIO option SISR, lu par un jury E4 et des recruteurs en alternance ou en stage. |
| **Caractère** | Méthodique, honnête, concret. |
| **Univers** | La baie de brassage et la console série : étiquettes de ports, LED d'activité, texte monospace sur fond sombre. |
| **Moments** | 1) La console de la page d'accueil (`show profil`), seul endroit où l'accent ambre est vraiment visible. 2) Les fiches projet, lues comme une fiche technique en deux colonnes. |
| **Signature** | L'étiquette `E4·01` à `E4·09`, comme un repère collé sur un port. Elle suit l'ordre du tableau de synthèse officiel (annexe 6-1) et relie chaque réalisation à sa ligne. Elle n'apparaît **que** sur les réalisations du tableau E4 ; les autres projets portent une étiquette en pointillés (`.etiquette` : Stage, Veille, Projet perso). |

Test du gabarit : si on remplace « Nathan Rama » par un autre nom et que la page fonctionne toujours telle quelle, c'est qu'elle est devenue un modèle générique. Il faut alors revenir aux faits concrets du parcours.

---

## 2. Couleur

- **Une rampe graphite neutre** pour toutes les surfaces : `--bg-sunken` (console, pied de page) → `--bg` (page) → `--surface` (cartes) → `--raised` (puces, bouton secondaire).
- **Trois rôles de texte, pas plus** : `--text` (principal), `--text-2` (secondaire), `--text-3` (méta, légendes). Contraste ≥ 4.5:1 partout.
- **Un seul accent : ambre `--accent` (#f0a33a)**, la couleur d'une LED d'activité. Il est réservé à l'invite de la console, au curseur, à l'anneau de focus clavier et au survol des liens. Il ne doit jamais servir pour un fond de section, un bouton plein ou un titre.
- Le bouton principal est **blanc cassé** avec un texte sombre. Le bouton secondaire utilise `--raised` avec un filet.
- Filets (`--line`, `--line-strong`) : texte principal à 8 % ou 14 % d'opacité.
- **Interdits** : dégradés de teinte, texte en dégradé, halos ou ombres colorées, flous de couleur, violet ou bleu néon. Toute nouvelle couleur se déclare dans `tokens.css`, et le script de vérification refuse un code hexadécimal ailleurs.

## 3. Typographie

- **Geist** pour l'interface et **Geist Mono** pour les méta-informations, les étiquettes et la console. Les deux sont hébergées dans `fonts/` (licence OFL), sans CDN.
- Graisses **400 et 500** uniquement. Pas de 600 à 900, pas d'italique pour insister. `<strong>` est rendu en 500.
- Échelle : 12 / 13 / 14 / 15 / 16 / 18 / 20 / 28 / 36 px, et un titre d'accueil fluide de 36 à 60 px.
- **Casse de phrase partout.** Jamais de libellé en CAPITALES espacées.
- Approche négative (`letter-spacing`) seulement au-dessus de 28 px.
- Chiffres tabulaires (`tabular-nums`) sur tout le site. Les numéros E4 s'écrivent toujours sur deux chiffres : `01` à `08`.

## 4. Espacement et mise en page

- Grille de 4 px : 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128 (`--s-*`).
- L'espace à l'intérieur d'un groupe est toujours plus petit que l'espace entre deux groupes.
- Conteneur de 1120 px, marges latérales de 24 px sur mobile et 32 px sur ordinateur. En-tête de 64 px de haut.
- Accueil : texte à gauche et console à droite. Sur mobile, la console passe sous les boutons.
- Fiches : intitulé à gauche (240 px), contenu à droite, une règle fine entre deux sections.

## 5. Composants (classes à réutiliser)

| Classe | Usage |
| --- | --- |
| `.surtitre` | Petit libellé monospace au-dessus d'un titre |
| `.intro` | Paragraphe d'introduction sous un `h1` |
| `.entete-page` | En-tête d'une page intérieure (`surtitre`, `h1`, `intro`) |
| `.btn`, `.btn-secondaire` | Une action principale et au plus une secondaire par zone |
| `.lien-fleche` | Lien texte suivi de « → » |
| `.carte`, `.carte-lien`, `.carte-vedette` | Carte, carte entièrement cliquable, carte mise en avant |
| `.etiquette-e4` | Signature : `E4·NN`, réalisations du tableau E4 uniquement |
| `.etiquette` | Étiquette en pointillés pour ce qui n'est pas au tableau E4 (Stage, Veille, Projet perso) |
| `.groupe-projets`, `.groupe-titre` | Groupes du sommaire, dans l'ordre de l'annexe 6-1 |
| `.tableau-e4`, `.ligne-groupe`, `.referentiel`, `.identite-e4` | Tableau de synthèse au format de l'annexe 6-1 et liste numérotée des compétences |
| `.badge-niveau` | Niveau de la réalisation (découverte, apprentissage…) |
| `.meta` | Méta-information monospace discrète |
| `.liste-reglee` | Liste à règles en deux colonnes (domaines) |
| `.sommaire` | Liste des projets |
| `.fiche`, `.fiche-entete`, `.fiche-reperes`, `.fiche-meta` | Page projet |
| `.a-completer` | Champ pas encore rempli (`Soon...`) |
| `.alerte`, `.note` | Encadré d'avertissement, note discrète |
| `.competences-liste` | Puces de compétences du CV |
| `.table-responsive` | Conteneur défilant pour les tableaux |
| `.captures`, `.captures-note` | Galerie de captures anonymisées dans une fiche (cliquer pour agrandir) |

Rayons : 4 px (étiquettes), 6 px (puces), 8 px (boutons), 14 px (cartes), 16 px (console, tableaux). Pas de forme en pilule.

## 6. Rédaction

- Dire ce qui a **réellement** été fait, au niveau réel : « découverte », « apprentissage », « observation ». Jamais « expertise », « approfondi » ou « spécialisé » sans preuve (voir `CHECKLIST-PUBLICATION.md`).
- Les titres décrivent un fait (« Le stage et les labos ») plutôt qu'un slogan.
- Pas de point d'exclamation, pas d'emoji, pas de point final sur les titres, boutons et libellés.
- Un champ inconnu s'écrit `<span class="a-completer">Soon...</span>`. Il ne faut jamais inventer une donnée pour remplir une case.

## 7. Mouvement

- Une seule courbe, `--ease` = `cubic-bezier(0.22, 1, 0.36, 1)`. Durées : 150 ms (survol), 200 ms (menu), 400 ms (apparition).
- Une seule apparition, au chargement, sur l'accueil : le texte puis la console montent de 8 px, en CSS seulement.
- Au survol, seuls la couleur ou le fond changent. Pas de `scale` ni de déplacement des cartes, pas d'animation en boucle, pas de `transition: all`.
- `prefers-reduced-motion` coupe tout.

## 8. Accessibilité

- Un seul `<h1>` par page. Hiérarchie `h1 → h2 → h3` sans saut.
- Focus clavier visible : contour ambre de 2 px.
- Lien d'évitement « Aller au contenu principal » sur chaque page.
- Menu mobile : `aria-expanded`, fermeture avec Échap ou par un clic à l'extérieur.
- Page active dans la navigation : `aria-current="page"`, ou `"true"` pour la rubrique Projets.
