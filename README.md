# Executive Hub

An org chart, work board and accountability layer for a company of Pi agents, built as a
[Pi Roam](https://pi.dev/roam) plugin.

It is a working rebuild of the **Executive Hub** that Tino Wening ([@TinoWening](https://x.com/tinowening))
showed on Pi Roam in December 2026 — an interface where 21 agents are employees with roles, teams,
coordination patterns, work, decisions and an approval queue, and one human is the CEO. He had not
published his code, so this was rebuilt from the clip. Not affiliated with or endorsed by him or
Earendil.

![Executive Hub overview](docs/overview.png)

## What is in it

- **Ledger** — the cost of the routines: tokens, runtime and runs for the last seven days, one row
  per routine with its share bar, average per run and change on the prior week, then the latest
  contract-eval result for each evaluated routine. The block is optional in a hub document — a
  document without one says so instead of showing zeros.
- **Overview** — a briefing from Sage, the items that need attention, the shape of the work,
  a review queue, recent activity and the agent-activity strip (14 working, 3 review, 4 idle).
- **Work** — the 16-item board (#113–#128) over Backlog, Proposed, In progress, Review and Done,
  with type filters, search, and a card that opens to its description and acceptance check.
  Cards expand in place, so the check is reachable by keyboard and touch as well as hover.
- **Organisation** — 4 departments, 8 teams, 21 agents and one human:
  - Product — **Council** (Nori, Quill and Vale feed Iris)
  - Engineering — **Maker-checker** (Nova makes, Luma checks, feedback returns)
  - Operations — **Pipeline** (Cloud → Onyx → Echo: stage, check, verify)
  - Growth — **Orchestrator-worker** (Cedar hands work to Finn and Moss)
  - Hover or click a pattern to light its collaborators and write each person's step on their row.
  - Click a name (in the chart or the Directory) to open that agent's assignments on the Work board.
  - Search by person, role, team or department; click a department to fold every other team;
    use **Leads only**.
- **Decisions** — a decision register; pending decisions can be approved or declined by someone
  who is at least an Editor, and the write is stored. Decisions that already have an outcome
  cannot be decided again.
- **Inbox**, **Things** — updates from the team and the register behind the hub. An Admin can
  reset the demo to its seed (with a confirmation) from Things.
- **Ask Sage** — the pane beside every screen, with the two messages from the demo's
  #58 approval and completion report. On narrow screens it is a closed drawer that opens as a
  dialog and closes on Escape.

| Work | Organisation |
| --- | --- |
| ![Work board](docs/work.png) | ![Organisation chart](docs/organisation.png) |

| Ledger |
| --- |
| ![Ledger](docs/ledger.png) |

| Pattern highlight | Directory |
| --- | --- |
| ![Council pattern highlighted](docs/organisation-pattern.png) | ![Directory](docs/directory.png) |

## Demo data

Everything is fictional demo data: the people, the project (`pi-roam-ing`), the work items, the
decisions, the times, the `#58` completion report, the model name and the `$152` in the composer.
The Ask Sage pane shows seeded messages; its composer says so when someone tries to send (the
attach and dictate controls do the same). Nothing is connected to a live session, a model or a
repository.

## Install

Requires Pi Roam 1.12.0 or newer.

```sh
pi-roam plugin install git:github.com/dean-yates/pi-roam-executive-hub
```

From a checkout instead:

```sh
git clone https://github.com/dean-yates/pi-roam-executive-hub
cd pi-roam-executive-hub
npm install --ignore-scripts
pi-roam plugin install .
```

Then apply the plugin (Plugins page → Apply, or `pi-roam apply`). Open it from the **Executive Hub**
tile on Home, or go to `/?app=dean.executive-hub.hub`. The seeded thing also sits in Things as
**Executive Hub**.

## How it is built

The plugin is `dean.executive-hub` and has one kind and one app:

| Name | What it is |
| --- | --- |
| `dean.executive-hub.hub` (thing kind) | The hub. One seeded thing whose `data` state is a JSON document: company, departments, teams, employees, pattern members, work items, activities, messages, decisions, inbox. |
| `dean.executive-hub.hub` (app) | The full-screen app (`chrome: "app"` + `useChrome(false)`). Finds the seeded thing and draws the same `HubScreen`. |
| `dean.executive-hub.hub` (view) | The thing's own page, for opening it from Things or a direct link. |

- `data.ts` — the shared types and the demo document; `withDecision` is the one pure edit.
- `server.ts` — the `thingValue` holding the document, and the methods `decide`, `reset` and
  `publish`. `publish` validates the incoming document with `parseHubData` before storing it, so a
  broken import is refused and the stored document is left alone. `decide` refuses unknown and
  already-decided decisions the same way.
- `contract.ts` — the kind and its ticks. `read` is open to viewers; `edit` is for people who are
  at least Editors and gives `decide`; `manage` is for people who are at least Admins and gives
  `reset` and `publish`. All three are for people; no tick gives an agent write access.
- `hub-view.tsx` — the screen frame, tabs, decisions action and the Ask Sage toggle.
- `overview.tsx`, `work.tsx`, `ledger.tsx`, `organisation.tsx`, `patterns.tsx`, `decisions.tsx`, `inbox.tsx`,
  `things-screen.tsx`, `sage-panel.tsx` — the screens.
- `hub-app.tsx` — the app component; `home-tile.tsx` — the Home tile.
- `hub.module.css` — all styling. The hub is dark-only; the demo is designed that way.

The app calls `useChrome(false)` only once the hub document is ready, so `chrome: "app"` draws it
full-screen; if the hub is missing or unreadable the app shows a short message with Pi's chrome
and a link home instead of a blank page. **Back to Things** leaves the hub for the Coding app,
where the things rail lives. The same screen is also the thing's own view (`area: "page"`), so
opening **Executive Hub** from Things draws it without Pi's title bar too.

Pi gives a whole-page view (and a hidden-chrome app) no scroller, so the hub is its own pane: a
column at the window's height, padded clear of the window's titlebar area, whose top bar stays
put and whose main column scrolls. The Ask Sage pane scrolls its own messages above the composer.

## Bring your own data

The seed is the demo, but the document is yours to supply. An Admin can open **Things → Hub
document**, download the current JSON, edit it or generate one elsewhere, and publish it. The hub
does not know or care who made the document — a script, a cron job, or another system — which
means the plugin works without any particular companion agent.

The document can name its own company and people instead of the demo's:

- `company`, `release`, `briefing`, `reviewQueue` — the labels and the text of the overview.
- `ceoId`, `chiefId` — which employees are the CEO and the chief of staff (top bar, org chart).
- `assistant` — `name`, `tool`, `linkLabel` / `linkHref` (or `null`), `state` (or `null`), `model` /
  `spend` (or `null`), and `note` for the Ask pane. Missing fields fall back to the demo's Sage.
- `workDetailLabel` — the heading above a work card's second paragraph (default "ACCEPTANCE
  CHECK"); for example "WHERE IT STANDS".
- `ledger` — optional cost ledger: `window` (plain text), `tokens`, `runs`, `ms`, `profiles`,
  `rows` (`name`, `profile`, `runs`, `tokens`, `ms`, extra `delta` such as "+12%") and `evals`
  (`routine`, `passed`, `total`, optional `checked` and `prompt`). The Ledger tab reads only this
  block; it is what the Hermes HQ producer writes from the Hermes usage ledger.
- Work items may have a `task` type (in addition to `feature`, `bug`, `fix`) and a **string** id, so
  another system's task ids can be carried as they are. Filter buttons appear only for the types
  the board actually holds.
- A department can use the **Direct** pattern for a one-person department; the pattern diagrams
  follow the members each department names instead of assuming fixed headcounts.

## Develop

```sh
npm install --ignore-scripts
npm run format
npm run check       # tsc, Biome, and `pi-roam plugin check` (needs pi-roam on PATH)
npm test            # server: seed, read, decide, reset, permissions
npm run test:page   # the viewer in a real browser: tabs, filters, pattern steps, decisions
```

`npm run test:page` needs Chrome or Chromium (`CHROMIUM_BIN` names one it doesn't find). If
`pi-roam` is not on your PATH, run its plugin check directly:
`pi-roam plugin check .`.

## Limits and next tweaks

- One JSON document is right for a demo; a production org would split people, work and decisions
  into their own kinds with their own permissions.
- Ask Sage is seeded text, not a live session. Wiring it to a real Pi session is the natural next step.
- No agent in the demo actually runs; the "employees" are rows in the document. The `edit` and
  `manage` ticks are for people only; a version where agents write back would add an
  agent-facing tick (or tools) as a separate, explicit grant.
- The work board shows all 16 items; there is no drag-and-drop, and statuses only change in the
  seed or via a future method.
- Dark only, and at narrow widths the Ask Sage pane becomes a fixed drawer.

## Credits

- Inspired by Tino Wening's "pi-roam-ing" Executive Hub demo:
  <https://x.com/tinowening/status/2137705012725678557>
- Built on [Pi Roam](https://pi.dev/roam) by [Earendil](https://earendil.com/), and modelled on its
  plugin examples (`docs/recipes/rc-team`).

## Licence

MIT — see [LICENSE](LICENSE).
