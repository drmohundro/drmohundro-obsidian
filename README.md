# obsidian-drmohundro

A personal grab bag of small Obsidian tweaks. It is one plugin, and each tweak is a
_feature_ with its own toggle under **Settings → drmohundro**.

## Features

| Feature                  | What it does                                                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vim: j/k by display line | In vim mode, `j`/`k` act like `gj`/`gk` on wrapped lines. A count (`5j`) or an operator (`dj`) still moves by real lines, the same as `nnoremap <expr> j v:count ? 'j' : 'gj'`. |

## Adding a feature

1. Create `src/features/<name>.ts` that exports a `Feature` (see `src/feature.ts`).
2. Add it to the list in `src/features/index.ts`.

`disable` has to undo everything `enable` did, so a feature can be toggled without
reloading Obsidian.

## Installing

**Local (no release needed):**

```sh
npm install
npm run deploy   # build, then copy into ~/Documents/Obsidian/.obsidian/plugins/drmohundro
npm run dev      # watch mode, copying on every rebuild
```

Set `OBSIDIAN_VAULT=/path/to/vault` to deploy to a different vault. After deploying,
reload the plugin (turn it off and on, or run "Reload app without saving").

**Via BRAT (for other devices):** run `npm run release:patch`, which tags the release
and pushes it. The release workflow attaches `main.js` and `manifest.json` to a GitHub
release. Then add `drmohundro/obsidian-drmohundro` in BRAT.
