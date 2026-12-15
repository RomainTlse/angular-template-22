## 📝 Conventions de commit

Le projet utilise Conventional Commits pour standardiser les messages Git.

### Format

```text
type(scope): description
```

### Types autorisés

| Type     | Description                    |
| -------- | ------------------------------ |
| feat     | Nouvelle fonctionnalité        |
| fix      | Correction de bug              |
| refactor | Refactorisation                |
| perf     | Amélioration des performances  |
| test     | Ajout ou modification de tests |
| docs     | Documentation                  |
| style    | Formatage du code              |
| build    | Build et dépendances           |
| ci       | CI/CD                          |
| chore    | Maintenance                    |
| revert   | Annulation d'un commit         |

### Création d'un commit

Ajouter les fichiers à indexer :

```bash
git add .
```

Lancer l'assistant interactif :

```bash
npm run commit
```

L'assistant czg permet de sélectionner le type, le scope et la description du commit.

### Exemples

```text
feat(auth): add login page
fix(layout): correct responsive sidebar
refactor(store): simplify state management
chore(deps): update dependencies
```

### Validation automatique

Le hook Git `pre-commit` exécute lint-staged pour vérifier le code.

Le hook `commit-msg` exécute Commitlint pour vérifier le message.

Un commit non conforme est refusé.

### Règles

- Utiliser les types Conventional Commits autorisés.
- Rédiger une description courte et explicite.
- Privilégier un scope correspondant à la fonctionnalité concernée.
- Signaler les changements incompatibles avec `BREAKING CHANGE` ou `!`.
- Ne pas contourner les hooks Git.
