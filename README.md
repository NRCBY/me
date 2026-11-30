# Nathan Rama — Portfolio BTS SIO SISR

Portfolio de l'option SISR (systèmes et réseaux) : stage, labos, veille sécurité et tableau de synthèse de l'épreuve E4.

**En ligne : [nrcby.github.io/me](https://nrcby.github.io/me/)**

## Stack
- HTML statique et sémantique, CSS découpé en trois fichiers (tokens, layout, composants), un seul petit fichier JS. Aucune dépendance, aucun CDN, aucun tracker.
- Polices Geist et Geist Mono hébergées dans le dépôt.
- Publication par GitHub Pages depuis la branche `main`.

## Documentation
| Fichier | Contenu |
| --- | --- |
| [DESIGN.md](DESIGN.md) | Charte graphique et rédactionnelle « Console de baie » |
| [MAINTENANCE.md](MAINTENANCE.md) | Structure du dépôt, commandes, tâches courantes, retour arrière |
| [CHECKLIST-PUBLICATION.md](CHECKLIST-PUBLICATION.md) | À cocher avant chaque mise en ligne |
| [SECURITY.md](SECURITY.md) | Politique de sécurité du site |
| [CLAUDE.md](CLAUDE.md) | Consignes pour les assistants IA |
| [REFACTOR.md](REFACTOR.md) | Historique : refonte d'octobre 2026 |

## En bref
```bash
node scripts/site.mjs synchro    # après une modification de partials/
node scripts/site.mjs verifier   # avant chaque commit
node scripts/site.mjs nouvelle-fiche <slug> "<Titre>" <n°E4>
```

## Historique
- **Novembre 2026 (suite)** : tableau E4 refait au format de l'annexe 6-1 (9 réalisations, AP0 à AP2 et stage de 1re année), une fiche par réalisation avec des captures anonymisées.
- **Novembre 2026** : refonte du design avec la méthode [unslop](https://github.com/heydamir/unslop) de Damir Sokolovsky (CC BY 4.0). Rampe graphite, accent ambre, Geist, contenus réalignés sur les fiches, blocs communs centralisés et vérification automatique. L'ancienne version est conservée dans la branche `backup-avant-unslop`.
- **Octobre 2026** : refonte de la structure (voir [REFACTOR.md](REFACTOR.md)).

---
© 2026 Nathan Rama · ESUPEC Cholet
