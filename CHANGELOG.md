## [0.1.0] - 2026-12-29

### Added

- The Executive Hub: one seeded `dean.executive-hub.hub` thing whose JSON document holds the demo
  company — 4 departments, 8 teams, 21 agents, one human, 16 work items, 11 decisions and 6 inbox
  updates — and a full-page view with Overview, Work, Things, Decisions, Organisation and Inbox.
- The Organisation chart with four coordination patterns (Council, Maker-checker, Pipeline,
  Orchestrator-worker). Hovering or clicking a pattern highlights its collaborators and writes
  each person's step; clicking a name opens that agent's assignments on the Work board;
  departments fold; Leads only, search and the Directory.
- A full-screen Executive Hub app (`chrome: "app"`, hidden Pi chrome) and a Home tile.
- `decide` and `reset` methods on the hub kind. A person with Edit can approve or decline a
  pending decision; resetting restores the demo seed. Both are covered by server and page tests.
