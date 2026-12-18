# TP 04 — Déboguer une application Angular : SimpleTask en panne

Méthode appliquée à chaque bug : **reproduire → localiser → comprendre → corriger → vérifier**, un commit par bug
(`git log --oneline`).

> **Note sur les outils.** Les erreurs du terminal et de la console ont été lues telles quelles. Pour les tickets #3 et #4,
> l'enquête a été menée avec le débogueur de la console (`localStorage`, `ng.getComponent(...)`), qui donne les mêmes
> informations que le panneau *Scope* et qu'Angular DevTools (voir les captures `captures/3-…` et `captures/4-…`).
> Les captures des tickets #2, #3 et #4 sont de vraies captures des outils de développement du navigateur (console, Sources, Angular DevTools) ;
> les versions « texte rendu en image » (`2-`, `3-`, `3b-`, `4-`) sont conservées comme équivalents lisibles ;
> pour le ticket #4, la capture d'Angular DevTools (Firefox) est fournie, complétée par l'équivalent console `ng.getComponent`.

## 5.1 — Tableau des messages du compilateur (4 blocs : 3 erreurs, 1 avertissement)

Au premier `ng serve`, le navigateur n'affiche rien : le bundle n'est pas généré tant qu'il reste des erreurs, donc il n'y a
aucune page à servir.

| Code | Fichier : ligne | Message (première ligne) | Composant concerné |
| --- | --- | --- | --- |
| `NG8109` (⚠ avertissement) | `user/user.html:2:26` | `selected is a function and should be invoked: selected()` | `User` |
| `TS2551` | `tasks/task/task.html:3:18` | `Property 'titel' does not exist on type 'TaskData'. Did you mean 'title'?` | `Task` |
| `NG8004` | `tasks/task/task.html:4:30` | `No pipe found with name 'date'.` (import de `DatePipe`) | `Task` |
| `TS2322` | `app.html:17:16` | `Type 'UserData' is not assignable to type 'string'.` | `App` |

Capture : `captures/1-erreurs-compilation.png`.

**Question rapide — comment TypeScript vérifie-t-il un template ?** Le compilateur Angular (`ngtsc`) traduit chaque template en
code TypeScript « type-check block » dans lequel les expressions sont typées avec le composant. TypeScript vérifie ce code
comme n'importe quel `.ts`, puis l'erreur est reportée à la position d'origine dans le `.html` grâce à une correspondance de
positions.

---

## Les 8 fiches de bug

### Bug n° 1 — Propriété mal orthographiée
- **Ticket** : #1
- **Symptôme** : `ng serve` affiche des erreurs, la page ne se charge pas.
- **Famille** : compilation.
- **Outil utilisé** : terminal (`TS2551`, suggestion *Did you mean 'title'?*).
- **Cause** : `tasks/task/task.html` ligne 3 lit `task().titel` ; `TaskData` ne possède que `title`.
- **Correction** : `{{ task().titel }}` → `{{ task().title }}`.
- **Prévention** : laisser l'éditeur auto-compléter les propriétés ; ne jamais ignorer le terminal ; relecture.

### Bug n° 2 — Pipe `date` introuvable
- **Ticket** : #1
- **Symptôme** : même blocage de compilation.
- **Famille** : compilation.
- **Outil utilisé** : terminal (`NG8004`, le message donne la correction).
- **Cause** : `Task` utilise `| date` dans son template mais n'importe pas `DatePipe` (composant standalone : rien n'est
  importé implicitement).
- **Correction** : `imports: [Card]` → `imports: [Card, DatePipe]` avec `import { DatePipe } from '@angular/common'`.
- **Prévention** : en standalone, tout ce que le template utilise (pipes, directives, composants) doit figurer dans `imports`.

### Bug n° 3 — Mauvais type transmis à `Tasks`
- **Ticket** : #1
- **Symptôme** : même blocage de compilation.
- **Famille** : compilation.
- **Outil utilisé** : terminal (`TS2322`), puis `tasks/tasks.ts` (`userId = input.required<string>()`).
- **Cause** : `app.html` ligne 17 passe l'objet `user` entier (`UserData`) à l'input `userId`, qui attend un `string`.
- **Correction** : `[userId]="user"` → `[userId]="user.id"`.
- **Prévention** : typer les inputs (`input.required<string>()`) et laisser le compilateur de templates strict les vérifier.

### Bug n° 4 — `ngModel` sans attribut `name` dans un formulaire
- **Ticket** : #2
- **Symptôme** : à l'ouverture de « Nouvelle tâche », une grosse erreur rouge s'affiche dans la console (la boîte reste utilisable).
- **Famille** : exécution.
- **Outil utilisé** : console du navigateur (F12).
- **Cause** : `tasks/new-task/new-task.html` ligne 15 : le champ date `[(ngModel)]="enteredDate"` n'a pas d'attribut `name`
  alors qu'il est dans un `<form>`. Erreur `NG01352`. La pile d'appels (`missingNameException`, `NgModel._checkName`,
  `NgModel.ngOnChanges`) vient du paquet `@angular/forms` (puis de `@angular/core` : `callHook`, `refreshView`).
- **Correction** : `<input type="date" id="due-date" [(ngModel)]="enteredDate" />` → ajout de `name="due-date"`
  (exemple 1 du message).
- **Prévention** : une erreur de console n'est jamais « sans importance » ; ne livrer qu'avec une console propre.

Captures : `captures/2b-console-NG01352.png` (console de Firefox, erreur `NG01352` après clic sur « Ajouter une tâche ») et `captures/2-erreur-console-NG01352.png` (texte de l'erreur avec la pile d'appels). Les deux corrections proposées par le message : (1) ajouter `name="…"` ;
(2) `[ngModelOptions]="{standalone: true}"`.

### Bug n° 5 — Le `userId` reçoit le nom de l'utilisateur
- **Ticket** : #3
- **Symptôme** : la tâche créée n'apparaît jamais dans la liste, sans erreur ni avertissement.
- **Famille** : logique.
- **Outil utilisé** : `localStorage` (onglet Application) puis point d'arrêt dans `tasks.service.ts` (`addTask`) et pile
  d'appels (`NewTask.onSubmit` → `tasks.html`).
- **Cause** : `tasks/tasks.html` ligne 2 : `<app-new-task [userId]="name()" …>`. La tâche est bien enregistrée, mais avec
  `userId = 'Fatimetou Ahmed'` ; `getUserTasks('u3')` filtre sur `'u3'` et ne la retrouve jamais. Les deux inputs étant des
  `string`, le typage ne pouvait pas le détecter.
- **Correction** : `[userId]="name()"` → `[userId]="userId()"`.
- **Prévention** : types de marque (`type UserId = string & {…}`) ou tests ; nommer les variables sans ambiguïté
  (`userName` / `userId`).

Constat avant correction (`captures/3-ticket3-userId-dans-localStorage.png`) : la tâche stockée a `userId = "Fatimetou Ahmed"`,
les autres `'u1'`, `'u3'`. Arrêt sur point d'arrêt dans `addTask` (`captures/3c-point-arret-userId.png`, onglet Sources du navigateur : `tasks.service.ts` ligne 24, Scope `userId: "Fatimetou Ahmed"`, Call Stack `addTask` ← `onSubmit`) ; équivalent lu par programme : `captures/3b-ticket3-point-arret-userId.png` : variables et pile d'appels
lues sur un vrai arrêt du débogueur du navigateur (instruction `debugger;` dans une copie jetable du code bogué, jamais
commitée) : `userId = "Fatimetou Ahmed"`, appelant `onSubmit` de `NewTask`.

### Bug n° 6 — Mutation en place d'un signal (`splice`)
- **Ticket** : #4
- **Symptôme** : « Terminer » ne fait rien à l'écran ; la tâche disparaît si on change d'utilisateur.
- **Famille** : logique (piège des signals).
- **Outil utilisé** : Angular DevTools / console (`ng.getComponent`) pour comparer le signal et le computed.
- **Cause** : `tasks.service.ts`, `removeTask` : `this.tasks().splice(index, 1)` modifie le tableau **en place**. Le signal
  contient la même référence, donc il ne notifie personne ; `selectedUserTasks` (computed) garde sa valeur en cache.
  Le contenu du signal est pourtant à jour (la tâche n'y est plus) alors que le computed et l'écran affichent l'ancienne liste.
- **Correction** : remplacer les deux lignes `findIndex` + `splice` par
  `this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));`.
- **Prévention** : traiter l'état des signals comme immuable ; ne jamais appeler `push`/`splice`/`sort` sur `signal()`.

Captures : `captures/4b-angular-devtools-signal-tasks.png` (Angular DevTools sur `app-tasks` : `selectedUserTasks` contient
encore 2 tâches alors que le signal `tasksService.tasks` a été vidé par les `splice`) et `captures/4-ticket4-signal-vs-computed.png`
(même constat depuis la console).

### Bug n° 7 — Signal non appelé dans le template
- **Ticket** : #5
- **Symptôme** : tous les utilisateurs sont surlignés en violet.
- **Famille** : logique, signalée par un avertissement de compilation (`NG8109`).
- **Outil utilisé** : terminal (avertissement noté en 5.1) puis Angular DevTools.
- **Cause** : `user/user.html` ligne 2 : `[class.active]="selected"`. `selected` est un `input()` : c'est donc une **fonction**,
  toujours « truthy », donc la classe est toujours ajoutée.
- **Correction** : `[class.active]="selected"` → `[class.active]="selected()"`.
- **Prévention** : traiter les avertissements comme des erreurs (`ng build` sans warning exigé en CI).

### Bug n° 8 — Horloge figée en mode zoneless
- **Ticket** : #6
- **Symptôme** : l'horloge de l'en-tête reste sur l'heure du chargement.
- **Famille** : logique (zoneless).
- **Outil utilisé** : console (`ng.getComponent(...)`, `ng.applyChanges(...)`).
- **Cause** : `header.ts` met à jour une simple propriété (`this.now = new Date()`) dans un `setInterval`. `h.now` est à jour
  (vérifié), mais l'affichage ne change qu'après `ng.applyChanges(h)`. Aucun signal n'est modifié, aucun événement Angular
  n'a lieu : en zoneless, rien ne déclenche la détection de changements.
- **Correction** : `now = signal(new Date())`, `setInterval(() => this.now.set(new Date()), 1000)` et `{{ now() | date: 'HH:mm:ss' }}`.
- **Prévention** : en zoneless, tout état affiché est un signal.

---

## Questions rapides

- **5.2 — Pourquoi corriger une erreur qui « ne bloque rien » ?** `NG01352` est lancée par la validation du formulaire :
  le champ n'est pas enregistré correctement dans le `NgForm` (sa valeur n'est pas suivie de façon fiable) ; une console remplie
  d'erreurs masque les vraies, et le comportement peut changer à la prochaine version. Une erreur ignorée aujourd'hui est un bug en production demain.
- **5.4 — Pourquoi la tâche disparaissait-elle quand on changeait d'utilisateur ?** Changer d'utilisateur modifie l'input
  `userId`, ce qui invalide le computed `selectedUserTasks` : il est recalculé à partir du tableau déjà modifié en place par
  `splice`, qui ne contient plus la tâche. Le bug était donc seulement un défaut de notification.
- **5.6 — Pourquoi cela fonctionnait-il avec zone.js ?** `zone.js` « patche » `setInterval`, les événements, les promesses :
  après chaque callback, Angular lance une détection de changements sur toute l'application. La modification de `now`
  était donc détectée sans signal. En zoneless, seuls les signaux, les événements du template, `markForCheck`, etc. planifient un rafraîchissement.

## 5.7 — Vérification finale

- `ng build` : aucune erreur, aucun avertissement (`captures/6-ng-build-final.png`).
- Scénario complet réalisé après suppression de la clé `SimpleTask.debug.tasks` : aucun utilisateur surligné au départ,
  seul « Fatimetou Ahmed » l'est après le clic ; ajout de « Préparer le TP » (apparaît en tête) ; « Terminer » la fait
  disparaître immédiatement et elle ne revient pas après rechargement ; l'horloge avance chaque seconde
  (`08:52:56` → `08:52:58`) ; console sans erreur (`captures/5-application-corrigee.png`).

## 6. Questions de compréhension

1. **Classement des 8 bugs.**

   | # | Bug | Famille | Outil |
   | --- | --- | --- | --- |
   | 1 | `titel` | compilation | terminal |
   | 2 | `DatePipe` manquant | compilation | terminal |
   | 3 | `user` au lieu de `user.id` | compilation | terminal |
   | 4 | `name` manquant (`NG01352`) | exécution | console |
   | 5 | `userId` = nom | logique | `localStorage` + point d'arrêt + pile d'appels |
   | 6 | `splice` en place | logique | Angular DevTools / `ng.getComponent` |
   | 7 | `selected` non appelé | logique (avertissement `NG8109`) | terminal + DevTools |
   | 8 | horloge non signal | logique (zoneless) | console `ng.getComponent` / `ng.applyChanges` |

2. **Compilation plutôt qu'exécution.** L'erreur est détectée avant la livraison, sans que l'utilisateur la rencontre, avec
   fichier et ligne exacts, et elle bloque le build. Le typage a empêché d'atteindre le navigateur les bugs **1**
   (`titel`) et **3** (objet à la place d'un `string`), ainsi que **2** (pipe inconnu).
3. **Source map.** Fichier `.map` qui relie le code généré (JavaScript compilé, minifié, assemblé en bundle) au code source
   d'origine (`.ts`, templates). Sans elle, l'onglet *Sources* ne montrerait que les bundles JavaScript transformés
   (`main.js`), illisibles, et on ne pourrait pas poser un point d'arrêt dans `tasks.service.ts`.
4. **`console.log` vs point d'arrêt.** `console.log` : laisse une trace dans le temps (utile pour suivre une séquence
   d'événements) et ne bloque pas l'exécution. Point d'arrêt : arrête l'exécution et permet d'inspecter toutes les variables
   et la pile à cet instant, sans modifier le code (donc rien à nettoyer avant le commit).
5. **Pile d'appels.** Elle montre la chaîne de fonctions qui a mené au point courant. Au ticket #3, arrêté dans `addTask`
   avec un `userId` faux, la pile a permis de remonter à `NewTask.onSubmit`, puis à `tasks.html` qui lui passait `name()`.
6. **`splice` vs `update` + `filter`.** Un signal compare l'ancienne et la nouvelle valeur par référence (`Object.is`).
   `splice` modifie le tableau existant : même référence, donc pas de notification. `update(t => t.filter(...))`
   renvoie un **nouveau** tableau : la référence change, le signal notifie, les computeds sont invalidés et la vue est rafraîchie.
7. **Pas d'objet `ng` en production.** Les outils de débogage (`ng.getComponent`, `applyChanges`, …) ne sont installés qu'en
   mode développement. C'est souhaitable : on n'expose pas l'état interne et la structure de l'application à n'importe quel
   utilisateur (sécurité, possibilité de manipuler l'application), et on allège le bundle.
8. **Règles d'équipe.** (a) Relecture de code obligatoire (pull request) avec `ng build` sans erreur ni avertissement
   exigé en intégration continue ; (b) console propre avant livraison, avertissements traités comme des erreurs, et
   un test de non-régression par bug corrigé ; (c) règle de code : état en signaux immuables (`update` + nouveau tableau).
