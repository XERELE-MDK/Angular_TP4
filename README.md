# SimpleTask — version boguée (TP 04 : débogage)

Projet de départ du **TP 04** (`TP04-angular-debogage.md`). Il contient **volontairement 8 bugs**.

```bash
npm install
ng serve        # échoue tant que les erreurs de compilation ne sont pas corrigées (exercice 5.1)
```

- Débogage dans VS Code : **Run and Debug → « ng serve »** (`.vscode/launch.json`).
- Les tâches sont stockées dans le `localStorage` sous la clé `SimpleTask.debug.tasks`.
