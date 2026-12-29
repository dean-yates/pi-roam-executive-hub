## [0.1.0] - 2026-12-29

### Added

- The Executive Hub: one seeded `dean.executive-hub.hub` thing whose JSON document holds the demo
  company — 4 departments, 8 teams, 21 agents, one human, 16 work items, 11 decisions and 6 inbox
  updates — and a full-page view with Overview, Work, Things, Decisions, Organisation and Inbox.
- The Organisation chart with four coordination patterns (Council, Maker-checker, Pipeline,
  Orchestrator-worker). Hovering or clicking a pattern highlights its collaborators and writes
  each person's step; clicking a name in the chart or Directory opens that agent's assignments
  on the Work board; search matches people, roles, teams and departments; departments fold;
  Leads only and the Directory.
- Work cards open in place to show their description and acceptance check.
- A full-screen Executive Hub app (`chrome: "app"`, hidden Pi chrome) and a Home tile. The same
  screen is the thing's own view, declared `area: "page"`. `Back to Things` leaves the hub for
  the Coding app.
- `decide` (an `edit` tick for Editors) and `reset` (a separate `manage` tick for Admins) on the
  hub kind. A decision can only be decided while pending; unknown ids are refused. Reset asks
  once and restores the demo seed. A malformed document shows a message instead of throwing.
- Ask Sage keeps its composer but says it is not connected when used; on narrow screens the pane
  opens closed and, when open, is a dialog that Escape closes.
- Covered by server and page tests: seed, read, decide, repeat/unknown refusals, reset, viewer
  and editor permissions, tabs, filters, pattern steps, team search, directory, the phone drawer
  and the full decision-and-reset cycle.
