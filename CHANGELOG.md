## [0.3.0] - 2026-12-31

### Added

- **Ledger:** a new screen that reads an optional `ledger` block from the hub document — the window,
  totals (tokens, runtime, runs, profiles), one row per routine sorted by tokens with a share bar,
  average per run and change on the prior 7 days, then the latest contract-eval result per routine
  (`passed/total`, date, prompt). A document without the block says so instead of showing zeros.
  `parseHubData` validates the block when present, so a bad ledger is refused on publish like any
  other part of the document.
- The Ledger tab in the top bar, and a phone layout that drops the slower columns (profile, time,
  average, prior) and keeps rank, routine, runs and tokens.
- Tests: ledger shape parsing (optional block, bad count, bad row) and the Ledger screen in the
  browser tour (empty state before publish, rows and eval line after).

## [0.2.1] - 2026-12-31

### Changed

- The hub takes Pi's semantic tokens: Flexoki paper and ink light or dark, following Pi's Light, Dark and
  System theme and Roam UI's palette. Orange takes the salmon accent's place, and the teal, amber and red
  statuses map to Pi's positive, warning and negative colours.
- The Hermes HQ masthead and card titles set in Niphra Serif; running text in Niphra Sans, labels in Niphra Mono.
- The painted sky is veiled to a watermark on paper, so the controls that sit over it stay readable in light.

## [0.2.0] - 2026-12-29

### Added

- **Bring your own data:** `publish` (an Admin method) replaces the whole hub document after
  validating it; Things → **Hub document** offers Download current JSON, a textarea and Publish.
  A refused document leaves the stored one untouched.
- Identity comes from the document: `ceoId`, `chiefId` and `assistant` (name, tool, link, state,
  model, spend, note) drive the top bar, briefing title, org-chart executive cards and the Ask
  pane. Missing fields fall back to the demo's Tino and Sage. `workDetailLabel` renames the card's
  second heading.
- `task` work type (for non-feature work); type filters appear only for types the board holds.
  Work, activity, inbox and decision ids can be strings, so another system's ids are kept as-is.
- `direct` pattern for one-person departments, and pattern diagrams that follow the department's
  real member count (council, pipeline, orchestrator-worker); the org grid and its connector
  adapt to the number of departments.
- Tests for publishing, refused documents, identity overrides and a component-page publish round trip.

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
- Ask Sage keeps its composer but says it is not connected when used; at 1080px and below the pane
  opens closed and, when open, is a modal dialog (focus moves in and is trapped, Escape or the
  scrim closes it, focus returns to the toggle).
- The hub is its own scroll pane (Pi's whole-page frame does not scroll): the top bar stays put,
  the main column scrolls and takes keyboard focus, a new screen starts at its top, and the pane
  is padded clear of the window's titlebar area. The drawer's Close control stays clear of Pi's
  corner button.
- Covered by server and page tests: seed, read, decide, repeat/unknown refusals, reset, viewer
  and editor permissions, tabs, filters, pattern steps, team search, directory, the phone and
  tablet drawer widths, focus and Escape, and the full decision-and-reset cycle.
