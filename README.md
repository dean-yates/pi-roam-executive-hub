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

- **Overview** — a briefing from Sage, the items that need attention, the shape of the work,
  a review queue, recent activity and the agent-activity strip (14 working, 3 review, 4 idle).
- **Work** — the 16-item board (#113–#128) over Backlog, Proposed, In progress, Review and Done,
  with type filters, search and an acceptance check behind every card.
- **Organisation** — 4 departments, 8 teams, 21 agents and one human:
  - Product — **Council** (Nori, Quill and Vale feed Iris)
  - Engineering — **Maker-checker** (Nova makes, Luma checks, feedback returns)
  - Operations — **Pipeline** (Cloud → Onyx → Echo: stage, check, verify)
  - Growth — **Orchestrator-worker** (Cedar hands work to Finn and Moss)
  - Hover or click a pattern to light its collaborators and write each person's step on their row.
  - Click a name to open that agent's assignments on the Work board.
  - Click a department to fold every other team; use **Leads only**, search, or **Directory**.
- **Decisions** — a decision register; pending decisions can be approved or declined by someone
  with Edit, and the write is stored.
- **Inbox**, **Things** — updates from the team and the register behind the hub, with **Reset demo data**.
- **Ask Sage** — the pane beside every screen, with the two messages from the demo's
  #58 approval and completion report.

| Work | Organisation |
| --- | --- |
| ![Work board](docs/work.png) | ![Organisation chart](docs/organisation.png) |

| Pattern highlight | Directory |
| --- | --- |
| ![Council pattern highlighted](docs/organisation-pattern.png) | ![Directory](docs/directory.png) |

## Demo data

Everything is fictional demo data: the people, the project (`pi-roam-ing`), the work items, the
decisions, the times, the `#58` completion report, the model name and the `$152` in the composer.
The Ask Sage pane shows seeded messages; its composer says so when someone tries to send. Nothing
is connected to a live session, a model or a repository.

## Install

Requires Pi Roam 1.12.0 or newer.

```sh
pi-roam plugin install git:github.com/dean-yates/executive-hub
```

From a checkout instead:

```sh
git clone https://github.com/dean-yates/executive-hub
cd executive-hub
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
- `server.ts` — the `thingValue` holding the document, and two methods: `decide` and `reset`.
- `contract.ts` — the kind and its ticks. `read` is open to viewers; `edit` is for people who are
  at least Editors and gives `decide` and `reset` as well as `read`.
- `hub-view.tsx` — the screen frame, tabs, decisions action and the Ask Sage toggle.
- `overview.tsx`, `work.tsx`, `organisation.tsx`, `patterns.tsx`, `decisions.tsx`, `inbox.tsx`,
  `things-screen.tsx`, `sage-panel.tsx` — the screens.
- `hub-app.tsx` — the app component; `home-tile.tsx` — the Home tile.
- `hub.module.css` — all styling. The hub is dark-only; the demo is designed that way.

The hub is a full-viewport app, so it covers Pi's normal frame while it draws. `useChrome(false)`
hides Pi's title bar with the app's chrome option; **Back to Things** goes to the hub's Things tab.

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
- No agent in the demo actually runs; the "employees" are rows in the document. The methods and
  ticks are the seam where real agents (or tools) would write.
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
