# Bloody Work

A gallery of what people build in [Blood](https://blood-lang.org), a new programming language. Tried by hand, playable where the licence allows it.

**See it:** https://bloody.work

## Submit a project

Use the form on [the page](https://bloody.work/#submit), or open an issue here with the address of the code and one line about it.

## Where things are

| Path | What it holds |
| --- | --- |
| `public/pieces.js` | the gallery: one entry for each piece, in order |
| `public/projects.js` | every project we tried, with the result |
| `public/play/` | the pieces that run in the page, each with its licence |
| `public/proof/` | our logs |
| `public/stream/` | the bloodstream behind the title, in Blood |
| `wrangler.jsonc` | the Cloudflare setup |
| `www/` | sends `www.bloody.work` to `bloody.work` |

## Work on it

There is no build step. Serve `public/` with any web server, for example `python3 -m http.server --directory public`.

After a change to `public/stream/main.blood`, build it with Blood 0.0.20 and `wasm-ld`, in a folder of its own with `package.blood`:

```sh
blood test
blood build stream.root -o stream.wasm --emit cdylib --target wasm32-unknown-unknown --opt 3
```

Then put the result into `stream.wasm`, and as base64 into `stream.js`.

`npx wrangler deploy` publishes the site.

## Licence

Our own code is under the [MIT licence](LICENSE): the page, the bloodstream and the setup.

It does not cover other people's work. Every piece belongs to its author and keeps its own licence. The ones in `public/play/` are MIT, each with its licence beside it. The pictures and films in `public/img/` show the projects as they ran on our Mac. The fonts are under the SIL Open Font License, see `public/fonts/`. We are not part of the Blood project.

If a piece is yours and you want it changed or gone, open an issue.
