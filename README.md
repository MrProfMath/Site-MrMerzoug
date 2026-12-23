# Site pédagogique de mathématiques

Un site statique, sans framework ni dépendance, facile à personnaliser et gratuit à héberger.

## 1. Aperçu en local

Le site charge `data/data.json` avec `fetch`. Pour cette raison, il faut l'ouvrir avec un petit serveur local plutôt qu'en double-cliquant directement sur `index.html`.

- Avec Visual Studio Code : installe l'extension gratuite **Live Server**, puis clique sur « Go Live ».
- Ou, si Python est déjà installé : ouvre un terminal dans le dossier du site et lance `python -m http.server 8000`. Visite ensuite `http://localhost:8000`.

Aucune installation n'est nécessaire pour le site lui-même.

## 2. Modifier le contenu en deux minutes

Ouvre `data/data.json` dans un éditeur de texte (Bloc-notes, VS Code, etc.). Les données sont séparées du design.

### Ajouter une annonce

Ajoute un objet dans le tableau `announcements` :

```json
{
  "title": "Quiz sur les fonctions",
  "date": "2027-02-03",
  "type": "evaluation",
  "priority": "high",
  "message": "Réviser le domaine, l'image et la lecture graphique."
}
```

Valeurs possibles :
- `type` : `evaluation`, `reminder` ou `info`
- `priority` : `high`, `medium` ou `low`
- Date : format `AAAA-MM-JJ`

### Ajouter une note de cours

Dans `chapters`, ajoute une séance dans le tableau `lessons` du chapitre concerné :

```json
{
  "title": "La pente d'une droite",
  "date": "2027-02-04",
  "summary": "Calculer et interpréter le taux de variation.",
  "keywords": ["pente", "taux de variation", "droite"],
  "pdf": "documents/chapitre-2/pente.pdf",
  "videos": [
    {
      "title": "Vidéo explicative",
      "url": "https://www.youtube.com/watch?v=IDENTIFIANT"
    }
  ]
}
```

Pour un document, dépose le PDF dans le dossier indiqué et inscris son chemin relatif dans `pdf`. Pour une vidéo, colle l'adresse YouTube ou Vimeo dans `url`. Tu peux mettre plusieurs vidéos dans le tableau `videos`. Si tu n'as pas de PDF ou de vidéo, utilise `""` et `[]`.

### Ajouter une évaluation

Ajoute un objet dans `evaluations` :

```json
{
  "title": "Examen — Chapitre 2",
  "date": "2027-02-12",
  "type": "Examen",
  "subject": "Mathématiques",
  "competency": "Déployer un raisonnement mathématique",
  "topics": ["Fonctions affines", "Pente", "Ordonnée à l'origine"],
  "allowed": "Calculatrice et règle."
}
```

Les évaluations sont automatiquement séparées en « À venir » et « Passées » selon la date du jour.

### Ajouter une information pratique

Ajoute un objet dans `practicalInfo`. Pour une carte avec des liens, utilise le tableau `links` :

```json
{
  "icon": "↗",
  "title": "Ressources",
  "links": [
    { "label": "Alloprof", "url": "https://www.alloprof.qc.ca/" }
  ]
}
```

**Attention au format JSON :** garde les guillemets doubles, sépare les éléments par des virgules et ne mets pas de virgule après le dernier élément d'un tableau ou d'un objet. Un validateur JSON en ligne peut aider à repérer une erreur.

## 3. Publier gratuitement

### Option A — GitHub Pages

1. Crée un compte sur [GitHub](https://github.com/), si tu n'en as pas.
2. Crée un nouveau dépôt (repository), par exemple `site-mathematiques`.
3. Envoie tous les fichiers et dossiers de ce projet dans le dépôt en conservant leur structure.
4. Dans le dépôt, ouvre **Settings → Pages**.
5. Dans « Build and deployment », choisis **Deploy from a branch**, puis `main` et `/ (root)`. Enregistre.
6. Après quelques instants, GitHub affiche l'adresse publique du site dans cette même section.

Pour mettre à jour : modifie `data/data.json` ou ajoute un PDF, puis téléverse les changements dans le dépôt. GitHub republie automatiquement le site.

### Option B — Netlify

1. Crée un compte gratuit sur [Netlify](https://www.netlify.com/).
2. Choisis l'option d'ajout d'un nouveau site et connecte ton dépôt GitHub, ou dépose le dossier du site dans l'outil de déploiement manuel si cette option est proposée.
3. Netlify publie le site et fournit une adresse web.
4. Avec un dépôt connecté, chaque mise à jour envoyée sur GitHub déclenche une nouvelle publication.

### Option C — Cloudflare Pages

1. Crée un compte sur [Cloudflare](https://pages.cloudflare.com/).
2. Crée un projet Pages et connecte ton dépôt Git.
3. Pour un site statique comme celui-ci, laisse la commande de build vide et utilise le dossier racine comme répertoire de sortie.
4. Déploie le projet.

Les interfaces de ces services peuvent évoluer; suis les indications affichées au moment de la configuration.

## 4. Conseils pratiques

- Ne publie jamais de renseignements personnels sur les élèves (notes nominatives, noms complets, plans d'intervention, coordonnées, etc.).
- Utilise des documents que tu as le droit de partager.
- Vérifie les liens PDF et vidéo après chaque mise à jour.
- Pour un site de classe, tu peux partager l'adresse aux élèves dans Teams ou Mozaïk.
- Le mode sombre est mémorisé sur l'appareil de chaque visiteur.

## 5. Personnaliser l'apparence

Les couleurs principales sont définies au début de `css/style.css`, dans `:root`. Modifie les valeurs `--navy`, `--blue`, `--soft`, etc. Le site s'adapte automatiquement aux téléphones, tablettes et ordinateurs.

## Structure

```text
site-mathematiques/
├── index.html
├── css/style.css
├── js/app.js
├── data/data.json
├── documents/
│   ├── chapitre-1/
│   ├── chapitre-2/
│   └── examens/
└── README.md
```
