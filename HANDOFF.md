# Handoff: picking this project up again

Read this first. It assumes you have never seen the project. [README.md](README.md) explains the formats for modules and guides in more detail.

## What this is

A Splunk learning site made of plain HTML, CSS and JavaScript. There is no build step, no framework and nothing to install apart from something that can serve files.

- **Study hub** (`index.html`, `app/`): the landing page. It lists learning guides and offers practice games for every subject: flashcards with spaced repetition, quizzes, matching games, ordering puzzles and incident drills.
- **Learning guides**: long interactive courses for beginners. So far `edge-processor/` (21 modules), `search-head-clustering/` (18), `indexer-clustering/` (19), `multisite-clustering/` (17) and `tls-certificates/` (29).

Live site: https://pine24.github.io/from-zero-to-hero/ (GitHub Pages from `main`, root folder). A push can take about 10 minutes to appear.

## Get started

```
git clone https://github.com/Pine24/from-zero-to-hero.git
cd from-zero-to-hero
python -m http.server 8000
```

Then open http://localhost:8000. On Windows, if cloning into a deeply nested folder fails with "Filename too long", run `git config --global core.longpaths true` or clone somewhere shorter.

## Map

| Path | Contents |
|---|---|
| `app/app.js` | Hub screens, games, search, progress. `MANIFEST` lists the subjects in display order |
| `app/styles.css` | Original hub styling and colour variables |
| `app/theme.css` | Newer visual layer, loaded after `styles.css`. Light-mode contrast rules are at the end |
| `app/guides.js` | The guide cards on the landing page |
| `modules/<id>.js` | Practice content for one subject |
| `edge-processor/assets/` | Course engine and styling **shared by both guides** |
| `<guide>/modules/*.js` | The pages of a guide: one file per page, or one file per section with several `module()` calls |
| `<guide>/content/docs.js` | Links to official documentation |
| `search-head-clustering/content/course.js` | Settings that let a second guide reuse the engine |

## How to make common changes

**Change a colour.** Hub: the variables in `app/styles.css` and `app/theme.css`. Guides: the end of `edge-processor/assets/styles.css`. Light and dark are separate: rules for light mode are scoped to `[data-theme="light"]`. Check both after any change. Both guides and the hub share one light/dark setting.

**Avoid stale files in browsers.** Asset links end in `?v=number`. When you change a file, raise its number in every `index.html` that loads it. At the time of writing: `app/` files are at 8 in `index.html`; the shared guide `styles.css` is at 3 in both guide pages; other guide assets are at 2. Skipping this once produced a blank page.

**Add a guide.** Copy `search-head-clustering/`, edit `content/course.js` (give it a new storage key), replace the modules and doc links, add an entry to `app/guides.js`, then add a practice module `modules/<id>.js` and list the id in `MANIFEST`. `modules/shc.js` is a short, complete example.

**Writing style.** Explain thoroughly and give examples, assuming the reader has never used the product. Link the official documentation.

## Saved data

Everything stays in the reader's browser (`localStorage`): `szh.progress.v1` (hub), `epa` (Edge Processor guide), `shca` (search head clustering), `idxa` (indexer clustering), `msca` (multisite), `tlsa` (TLS and certificates), `szh.private.v1` (courses loaded from a file). Renaming a key loses people's progress.

## Private material

Some subjects are deliberately not in the public repository. Their file names are in `.gitignore`, and the hub simply hides a subject whose file is missing. They can be added in a browser with **Load courses**. Do not publish material you do not have the right to share, and do not commit course export files. If you keep a private copy of this site, leave GitHub Pages off for it.

## Open items

- Review the technical content against your Splunk version. It was written from documentation in December 2026; the clustering guide uses Splunk Enterprise 10.4, and a few details (such as the deployer's app staging folder) were not taken from those pages.
- The three clustering guides are lighter than the Edge Processor guide: fewer animations and cards. Their simulators are teaching models and deserve a hands-on review.
- The indexer and multisite guides were written from Splunk Enterprise 10.4 documentation. The site replication factor decoder spreads spare copies evenly, which a real cluster may not.
- The TLS guide was written from Splunk Enterprise 10.4 documentation plus the 9.4 KV store page and the 10.0 release notes. Unconfirmed details: whether `web.conf` `sslPassword` works for an encrypted Splunk Web key, and the exact defaults of some `inputs.conf` `[SSL]` settings. The "Customer project" section (`modules/6-project.js`, loaded before `5-operate.js` so the quiz stays last) is a consultant field guide: questionnaire, request kit, distribution, a mixed-state simulator, a 13-phase runbook whose ticks are saved in `S.rb`, and sign-off. The certificate inspector parses `openssl x509 -text` output with regular expressions and may miss unusual layouts.
- The TLS guide's animations live in `tls-certificates/content/viz.js` (global `VZ`, loaded after `engine.js`). It holds one colour language used on every page (leaf blue, key red, intermediate purple, root gold, old CA orange, new CA teal) and the shared deployment map: `VZ.mesh(svg, {nodes, verify, mtls})` draws servers coloured by certificate and outlined by trust, and runs the pass/fail rule for every link. The mixed-state simulator and the runbook's "Watch the rollout" timeline both use it, so change the rule in one place (`VZ.evaluate`). Other animations: the handshake sequence diagram (`1-understand.js`), the chain-of-trust check (basics), the attacker view on the topology map (`4-links.js`) and the PFX split-and-rebuild (convert). All of them are plain SVG with SMIL or CSS transitions. Each one checks `calm` (reduced motion) and shows its end state without movement, and looping ones have a pause button.
- No licence file has been chosen.
- Part of the hub styling follows another organisation's visual identity (see the comment in `app/styles.css`). Confirm that publishing it is allowed.
- Possible next work: more guides, for example SmartStore, upgrades or data onboarding.

## Checking a change

There are no automated tests. Serve the site, then open the landing page, one subject, one game and one page of each guide, in light and dark, at a wide and a phone-sized window. The browser console should show no errors.
