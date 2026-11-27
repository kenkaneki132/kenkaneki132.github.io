# sreevatsav.dev: Portfolio

Personal portfolio for **Sreevatsav Mourila**. It is plain HTML, CSS and JavaScript, with no build step, no framework and no trackers.

## What's inside

```
index.html                 ← main page
404.html                   ← custom 404 (uses root-absolute paths, see Deploy)
Sreevatsav_Mourila_Resume.pdf
package.json               ← only holds `npm test` (no dependencies, no build)
tests/site.test.mjs        ← site integrity checks
assets/
  css/tokens.css           ← design tokens: dark/light themes + 5 accent colors (shared by every page)
  css/style.css            ← main page styles
  css/demo.css             ← shared styles for /projects demos
  js/theme.js              ← theme bootstrap (loaded in <head> to avoid a flash)
  js/main.js               ← all main-page interactivity
  js/demo.js               ← shared demo chrome
  img/favicon.svg
projects/                  ← Interactive Lab (each is a standalone page)
  payment-sim/             ← PayFlow: retries vs Redis idempotency (discrete-event sim)
  rag-search/              ← RAG with role-based access control (BM25, cited answers)
  treasure-hunt/           ← 48-cell hot/cold game
  expense-tracker/         ← budgets, SVG charts, CSV import/export
admin/                     ← (git-ignored) private editor for experience and projects. Runs locally, never deployed
github-readmes/            ← PROFILE_README.md for the github.com/kenkaneki132 profile repo (other drafts are superseded by the updated READMEs in repos/)
ai-apps/                   ← 4 on-device AI apps (JobFit, Voice Notes, Lens, Text Sorter), built but NOT linked from the site yet
repos/                     ← (git-ignored) local clones of 4 GitHub repos, upgraded on branch `portfolio-upgrade`, uncommitted
new-projects/              ← (git-ignored) 7 standalone repos, each with its own git history and Pages workflow.
                              Linked from the site: riskpulse/, scholar/, photofind/
                              Not linked yet: sentinel/, wayfinder/, rehearse/, arxiv-radar/
```

The RiskPulse, Scholar and PhotoFind cards link to `github.com/kenkaneki132/<name>` and `kenkaneki132.github.io/<name>/`. Push each folder to a repo with exactly that name and enable Pages (Settings → Pages → Source: GitHub Actions), or those links will 404.

## Features

- **Theme system**: dark/light mode plus 5 accent colors, remembered per visitor. Press `T` to toggle.
- **Command palette** (`Ctrl/⌘ K` or `/`): jump to sections, open demos, copy email, change theme
- **Portfolio guide terminal** in the hero (`ask me ›_` tab). It only knows portfolio commands, not Linux ones: `recruiter` (20-second summary), `projects` then `project 2` or `project scholar` (scrolls to and highlights the card), `experience`, `timeline`, `skills`, `goto <section>`, `contact`, `resume`, `hire`, `theme`, `accent`. Tap the chips under the prompt instead of typing, Tab completes commands and project names, ↑/↓ recalls history, typos get a "did you mean", and system commands such as `ls` or `sudo` get a friendly "this is not a real shell" reply.
- **Project filters**, **skill search**, animated stat counters, scroll progress, back-to-top
- **Live GitHub feed** (public API, cached for 1 hour per session, falls back gracefully)
- Konami code easter egg, print stylesheet, `prefers-reduced-motion` support, keyboard accessible
- SEO: meta, Open Graph and JSON-LD `Person` schema

## Run it on a new machine

**Requirements:** any static web server (the example uses Python 3) and a modern browser. **Node.js 20+** only for the tests. There is no build step and nothing to install.

```bash
git clone https://github.com/kenkaneki132/kenkaneki132.github.io.git portfolio
cd portfolio
python -m http.server 5500      # or: npx serve .
# open http://localhost:5500
npm test                        # site checks (node:test, zero dependencies)
```

Open the pages through the server, not by double-clicking `index.html`: browsers block some features on `file://`.

## Tests

`tests/site.test.mjs` runs on every push (`.github/workflows/test.yml`) and checks that:

- the `site-data` block is valid JSON with unique, slug-style IDs for every job and project;
- every visible project and job has its card on the page, in the same order as the data;
- the JSON-LD `Person` block parses;
- every local link, script, stylesheet and image on the home page, the 404 page, the Lab demos and the AI apps exists (83 references today);
- the terminal only offers portfolio commands, never `ls`, `cat`, `sudo` and friends;
- the private admin is git-ignored and never linked from a public page.

## Deploy (free)

**Option A: GitHub Pages (recommended)**
1. Create a repo named **`kenkaneki132.github.io`** and push this folder's contents to it (skip `github-readmes/` and `.claude/` if you like). `admin/`, `repos/` and `new-projects/` are git-ignored and stay on your machine.
2. Settings → Pages → Deploy from branch → `main` / root.
3. The site goes live at `https://kenkaneki132.github.io`. Because it's served from the domain root, `404.html` works as-is.

> If you deploy to a *project* page instead (e.g. `kenkaneki132.github.io/portfolio/`), change the `/assets/...` paths in `404.html` to relative ones.

**Option B: Vercel or Netlify.** Import the repo with framework "Other", no build command, and output directory `.`.

After deploying, replace `PORTFOLIO_URL` in the files under `github-readmes/`.

## Editing content

| What | Where |
|---|---|
| Experience and projects | the private admin editor (see below). Don't hand-edit between the `@content` markers: the admin regenerates that HTML |
| Hero text, about, skills, education | `index.html` (plain HTML sections, numbered `01`–`08`) |
| Typed roles in the hero | `roles` array in `assets/js/main.js` |
| Terminal commands | `CMDS` object in `assets/js/main.js` |
| Command palette entries | `ITEMS` array in `assets/js/main.js` |
| Colors / accents | `assets/css/tokens.css` |
| Résumé | replace `Sreevatsav_Mourila_Resume.pdf` (keep the filename) |

## Admin editor (private)

`admin/` is a small editor for the Experience and Projects sections. It edits the JSON block `<script id="site-data">` near the end of `index.html` and regenerates the HTML between the `<!-- @content … -->` markers, so the live site stays plain static HTML (no database, no login). The terminal's `projects` and `experience` commands read the same data, so they update too.

1. In this folder run `python -m http.server 5500`.
2. Open `http://localhost:5500/admin/` in **Chrome or Edge** and click **Open portfolio folder**, then pick this folder.
3. Edit, add, duplicate, hide, reorder or delete items. The live preview on the right scrolls to the item you are editing.
4. Press **Save** (or `Ctrl+S`). The previous `index.html` is copied to `admin/backups/` first (the newest 30 are kept), and your changes are applied to the latest file on disk, so edits elsewhere in the page are kept.

In Firefox or Safari, use **Load without saving access** and then **Download index.html**, and replace the file in this folder with the download.

The renderer has its own tests: `node --test admin/render.test.mjs` (escaping, unsafe links, card markup, byte-identical round trip on the real page, line endings, hidden items, script-tag breakout, missing markers).

Supported formatting in descriptions and bullets: `**bold**`, `*italic*`, `` `code` ``, `[text](url)`. Everything else is escaped, and `javascript:` links are rejected.

**Why only you can use it:** the admin is never published. `admin/` is in `.gitignore`, so it never reaches GitHub or Pages, and it writes files through your browser's folder permission, which only works on your machine. It also carries `noindex`, and it warns you if it is ever opened from a non-local address. Because it is git-ignored, back up the `admin/` folder (or keep it in a private repo) so you don't lose the editor.

## Honesty notes

The Lab demos are **browser re-implementations of the ideas** behind my work, built for this portfolio. They are not the original production or proprietary code, and each demo page says so in its "Context" box. All data in the demos is synthetic or fictional.
