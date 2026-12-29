# Bloody Work

A gallery of what people build in [Blood](https://blood-lang.org), a new programming language. Tried by hand, playable where the licence allows it.

**See it:** https://bloody.work

## Submit a project

Use the form on [the page](https://bloody.work/#submit), or open an issue here with the address of the code and one line about it.

## Where things are

| Path | What it holds |
| --- | --- |
| `public/pieces.js` | the gallery: one entry for each piece, in order |
| `public/news.js` | the news, one line each: the strip on the home page, `/news` and `/feed.xml` come from it. What the studio publishes gets a line by itself |
| `pages.mjs` | writes `/llms.txt`, the whole site as text for agents, and a page for each entry, so `bloody.work/aquarium` has its own title and picture |
| `public/img/share/` | the picture a shared link shows, 1200 by 630, one for each piece |
| `share/home.html` | the picture a link to the home page shows, as a page to photograph |
| `public/projects.js` | every project we tried, with the result |
| `entries/` | one file for each project the studio's gallery app tried, `OWNER--REPO.json`, with its picture in `public/img/`; `pages.mjs` puts them on top of `projects.js` |
| `public/play/` | the pieces that run in the page, each with its licence |
| `public/proof/` | our logs |
| `public/stream/` | the bloodstream behind the title, in Blood |
| `public/deck.js` | the stack of cards on phones, where people vote |
| `worker/` | takes the votes: the rules in Blood (`src/votes.blood`), the way to the database in JavaScript (`index.js`) |
| `wrangler.jsonc` | the Cloudflare setup |
| `www/` | sends `www.bloody.work` to `bloody.work` |

## Work on it

`npx wrangler dev` serves the site. It first runs `pages.mjs`, which writes the pages of the entries into `public/`; git leaves them out.

A piece with nothing to show has the kind `drawn` and an illustration: four flat inks (`#4d0716`, `#d3122a`, `#f3c9c4`, `#f6cf4b`), one clear scene, no words, no logos. We make them with Nano Banana 3. The site marks them as illustrations.

A piece added by hand needs a share picture: `ffmpeg -i public/img/NAME.jpg -vf "scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630" -q:v 3 public/img/share/ID.jpg`.

The home page has a share picture of its own. After a change to `share/home.html`, take a picture of it with Chrome (`--headless --allow-file-access-from-files --window-size=1200,630 --screenshot`) and save it as `public/img/home-share.jpg`. Give the file a new name when it changes: apps keep the old picture for a long time.

After a change to `public/stream/main.blood`, build it with Blood 0.0.20 and `wasm-ld`, in a folder of its own with `package.blood`:

```sh
blood test
blood build stream.root -o stream.wasm --emit cdylib --target wasm32-unknown-unknown --opt 3
```

Then put the result into `stream.wasm`, and as base64 into `stream.js`.

The rules for votes are built the same way, with Blood 0.0.23, from `worker/`:

```sh
blood test
blood build votes -o votes.wasm --emit cdylib --target wasm32-unknown-unknown --release
```

The votes lie in a Cloudflare D1 database. `npx wrangler d1 execute bloody-work --local --file worker/schema.sql` makes one on your machine.

`npx wrangler deploy` publishes the site.

## Licence

Our own code is under the [MIT licence](LICENSE): the page, the bloodstream and the setup.

It does not cover other people's work. Every piece belongs to its author and keeps its own licence. The ones in `public/play/` are MIT, or Apache 2.0 for BloodHeroUI, each with its licence beside it. The pictures and films in `public/img/` show the projects as they ran on our Mac. The fonts are under the SIL Open Font License, see `public/fonts/`. We are not part of the Blood project.

If a piece is yours and you want it changed or gone, open an issue.
