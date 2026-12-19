# From Zero to Hero

Interactive, hands-on courses that run in the browser. No build step and no dependencies.

There are two parts that work together:

| Part | Where | What it does |
|---|---|---|
| Study hub | [`index.html`](index.html) | The start page. Lists your courses and trains them with flashcards (repeated at growing intervals), quizzes, matching games, ordering exercises and incident drills. |
| Learning guides | one folder each, listed under [Guides](#guides) | In-depth interactive courses that explain a subject step by step, with simulators and links to the official documentation. |

On the hub, open **Guides** and pick one. **Start learning** opens the course and **Practise** opens its flashcards, quizzes and drills. Each course menu links back to the hub.

> Unofficial training material. Not affiliated with or endorsed by Splunk. Splunk is a trademark of its owner.
> Content was checked against Splunk documentation in December 2026. Confirm against your version before touching production.

## Guides

| Guide | Folder |
|---|---|
| Edge Processor | [`edge-processor/`](edge-processor/) |
| Search Head Clustering | [`search-head-clustering/`](search-head-clustering/) |
| Indexer Clustering | [`indexer-clustering/`](indexer-clustering/) |
| Multisite Clustering | [`multisite-clustering/`](multisite-clustering/) |
| TLS & Certificates | [`tls-certificates/`](tls-certificates/) |

Take the indexer clustering guide before the multisite one.

## Run it

Serve the folder from its top level, then open http://localhost:8000 in a browser:

```
python -m http.server 8000
```

Fonts load from Google Fonts; without a connection the page falls back to system fonts.

## Publish with GitHub Pages

In the repository: Settings, Pages, "Deploy from a branch", `main`, `/ (root)`.

## Private courses

Courses you do not want to publish can be used on the live site anyway. On the start page, under "Subjects", choose **Load courses** and pick a JSON file shaped as `{ "course-id": { ...module } }`, using ids from `MANIFEST`. The file is read by your browser and kept in its storage; nothing is uploaded. Repeat this in each browser you use. Clearing site data removes them.

## After changing files in `app/`

Raise the `?v=` number on the `app/` links in `index.html`. Otherwise a browser may combine an old copy of one file with a new copy of another.

## Courses that share one engine

`edge-processor/assets/` holds the engine and styling used by all five guides. In each of the three clustering guides and the TLS guide, `content/course.js` sets `window.COURSE` (storage key, name, learning paths, icons). To start a new guide, copy one of those folders.

## Add a learning guide

Put the guide in its own folder with an `index.html`, then add an entry to `app/guides.js`. It then appears on the landing page under "Learning guides". The landing page also offers every study module under "Games and practice".

## Study modules

Each file in `modules/` is one course on the hub. It sets `window.SZH_MODULES["id"]` with topics (notes, cards, quiz, pairs), sequences and drills; `modules/edge-processor.js` is a complete example. The id must also be listed in `MANIFEST` in `app/app.js`. A listed module whose file is missing is simply not shown, so you can keep private modules on your own computer by adding them to `.gitignore`.

Hub progress is saved in the browser. Use Settings, then Export, to back it up. Progress from a copy of the app opened at another address does not carry over by itself.

## Layout of a guide

The example below is the Edge Processor guide. The clustering guides have no `assets/` folder of their own, add `content/course.js`, and may group several pages into one module file.

```
edge-processor/
  index.html          page skeleton; lists the module files in course order
  modules/NN-id.js    one file per module: text, interactions, quiz data
  content/docs.js     official documentation links
  assets/engine.js    navigation, progress, shared helpers
  assets/shell.js     top bar, search, phone menu, icons
  assets/styles.css   all styling
```

## Edit a module

Each module file looks like this:

```js
module('id', {
  group: 'Deploy',
  docs: ['inst'],                       // keys from content/docs.js
  plain: 'Plain-language explanation',  // optional, shown under the heading
  words: 'Terms the reader will meet',
  learned: ['Takeaway one', 'Takeaway two']
}, add => {
  const el = add('id', 'Menu title', `<h1>Heading</h1><p class="lead">Intro</p>`);
  // wire up interactions here
});
```

## Add a module

1. Create `modules/NN-yourid.js` using the shape above.
2. Add a `<script>` tag for it in `index.html`, where it should appear in the menu.
3. Optional: add an icon under the same id in `assets/shell.js`, and add the id to a learning path (`PATHS` in `assets/engine.js`).

## Known limits

- Progress is saved in each reader's own browser only.
- The simulators teach behavior; they do not run real SPL2.
- `assets/styles.css` has three sections applied in order. Later rules override earlier ones, so change looks in section 3.
- The home page counts of missions, paths and platforms are written by hand in `assets/shell.js`.
- Enterprise steps draw on several 10.x documentation versions, and some shared modules rely on Cloud documentation. Review them against your version.
