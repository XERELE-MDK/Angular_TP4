# SimpleTask — debugging lab (TP 04)

Angular 22 lab: the SimpleTask application shipped with **8 deliberate bugs** (3 compile errors, 1 runtime error,
4 silent/logic bugs). Each one was reproduced, located, understood, fixed and verified, with one commit per bug.

- `RAPPORT.md` — the investigation report (in French): error table, one sheet per bug, answers to the questions.
- `captures/` — terminal errors, console error, breakpoint state, diagnostics, the fixed app and the final `ng build`.
- `git log --oneline` — the initial buggy state followed by one commit per fixed bug.

```bash
pnpm install
pnpm start      # ng serve on http://localhost:4200
pnpm build      # must finish with no error and no warning
```

Tasks are stored in `localStorage` under the key `SimpleTask.debug.tasks`.
