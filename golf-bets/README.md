# Golf Bets

Source for the Golf Bets artifact (https://claude.ai/artifact/T7vMUCdsxbEbMy6hCKzC7K).

The original source wasn't saved, so `app.js` is the published bundle formatted for reading
(React is bundled in; the app code starts around `function ce()` near the end).
Changes are made here directly; app-specific additions use `gb` names (`gbMerge`, `gbVsPar`, ...).

Build:

```sh
npx esbuild app.js --minify --format=esm --outfile=dist/assets/index-<hash>.js
npx esbuild app.css --minify --outfile=dist/assets/index-<hash>.css
```

Then point `index.html` at the new asset names. `test.cjs` is a Playwright check of the scan
review screen with a fake scanner (expects `card1.png`/`card2.png` and a built `dist/`).
