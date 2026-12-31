// The hub view in a page of a real browser on a real Pi: the overview reads the demo, the tabs
// switch screens, a pattern lights its collaborators and writes their steps, search finds teams,
// the directory lists everyone, a decision writes and the reset restores it. A reader without
// Edit cannot decide or reset, and a phone opens with Ask Sage closed.
import assert from "node:assert/strict";
import { it } from "node:test";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { waitFor } from "@testing-library/dom";
import { HubKind, HubView } from "../contract.ts";
import { DEMO_HUB } from "../data.ts";

it("tours the hub as an admin: board, org chart, search, decisions and reset", async () => {
	const page = await componentPage({ as: "admin" });
	const hub = await page.make(HubKind, { name: "Executive Hub" });
	page.show(hub, HubView);

	await page.screen.findByRole("heading", { name: "pi-roam-ing" });
	await page.screen.findByText("Briefing from Sage");
	assert.equal(document.querySelectorAll("[data-executive-hub] [data-work-id]").length, 3, "three need attention");

	// Ledger: the demo has no ledger block, so the screen says so.
	await page.user.click(page.screen.getByRole("button", { name: "Ledger" }));
	await page.screen.findByRole("heading", { name: "Ledger" });
	await page.screen.findByText(/no cost ledger yet/);
	await page.user.click(page.screen.getByRole("button", { name: "Overview" }));
	await page.screen.findByRole("heading", { name: "pi-roam-ing" });

	// Work: the board shows all sixteen items, five columns and the filters.
	await page.user.click(page.screen.getByRole("button", { name: "Work" }));
	await page.screen.findByRole("heading", { name: "Work" });
	await page.screen.findByText("16 of 16");
	assert.equal(document.querySelectorAll("[data-executive-hub] [data-work-id]").length, 16, "sixteen cards");
	await page.user.click(page.screen.getByRole("button", { name: "Fix" }));
	await waitFor(() =>
		assert.equal(document.querySelectorAll("[data-executive-hub] [data-work-id]").length, 5, "five fixes"),
	);
	await page.user.click(page.screen.getByRole("button", { name: "All" }));
	await waitFor(() =>
		assert.equal(document.querySelectorAll("[data-executive-hub] [data-work-id]").length, 16, "all again"),
	);

	// A card opens to show its description and acceptance check, without a hover.
	const workCard = document.querySelector<HTMLDetailsElement>('[data-work-id="128"]');
	assert.ok(workCard !== null, "card #128 is on the board");
	await page.user.click(workCard.querySelector("summary")!);
	await waitFor(() => assert.match(workCard.textContent ?? "", /ACCEPTANCE CHECK/, "the card opens its check"));
	assert.equal(workCard.open, true);

	// Organisation: the counts, four departments, and hovering a pattern labels its steps.
	await page.user.click(page.screen.getByRole("button", { name: "Organisation" }));
	await page.screen.findByRole("heading", { name: "Organisation" });
	assert.match(document.body.textContent ?? "", /21\s+agents/, "the counts line");
	assert.equal(document.querySelectorAll("[data-executive-hub] [data-department]").length, 4, "four departments");
	await page.user.hover(page.screen.getByRole("button", { name: /Council pattern/ }));
	await page.screen.findByText("1 · User evidence");
	await page.screen.findByText("2 · Product analysis");
	await page.screen.findByText("3 · Strategy");

	// Search finds a team by its name, not only a person.
	const orgSearch = page.screen.getByLabelText("Find agent or team");
	await page.user.type(orgSearch, "Frontend");
	await waitFor(() =>
		assert.equal(document.querySelectorAll("[data-executive-hub] [data-department]").length, 1, "one department"),
	);
	assert.match(document.body.textContent ?? "", /Frontend/, "the team is shown");
	assert.match(document.body.textContent ?? "", /Nova/, "its members are shown");
	await page.user.clear(orgSearch);
	await waitFor(() =>
		assert.equal(document.querySelectorAll("[data-executive-hub] [data-department]").length, 4, "all departments"),
	);

	// A name opens that agent's assignments on the board.
	await page.user.click(page.screen.getByRole("button", { name: "Sol: see assignments" }));
	await page.screen.findByRole("heading", { name: "Work" });
	await page.screen.findByText("1 of 16");
	await page.screen.findByText("Duplicate messages after mobile sync");
	await page.user.click(page.screen.getByRole("button", { name: "Organisation" }));
	await page.screen.findByRole("heading", { name: "Organisation" });

	// The directory lists the people and the office, and its rows open assignments too.
	await page.user.click(page.screen.getByRole("button", { name: "Directory" }));
	await waitFor(() =>
		assert.equal(document.querySelectorAll("[data-executive-hub] [data-person]").length, 22, "everyone"),
	);
	const tinoRow = document.querySelector<HTMLElement>('[data-person="tino"]');
	assert.match(tinoRow?.textContent ?? "", /Tino Wening/, "the directory lists the CEO");
	assert.equal(tinoRow?.tagName, "BUTTON", "a directory row is a button");
	await page.user.click(page.screen.getByRole("button", { name: "Sol: see assignments" }));
	await page.screen.findByRole("heading", { name: "Work" });
	await page.screen.findByText("1 of 16");

	// Decisions: approving a pending one writes and the card follows.
	await page.user.click(page.screen.getByRole("button", { name: "Decisions" }));
	await page.screen.findByRole("heading", { name: "Decisions" });
	const card = document.querySelector<HTMLElement>('[data-decision="D-121"]');
	assert.ok(card !== null, "D-121 is on the page");
	const approve = [...card.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Approve");
	assert.ok(approve !== undefined, "a pending decision offers Approve");
	await page.user.click(approve);
	await waitFor(() => assert.match(card.textContent ?? "", /Approved/, "the card becomes Approved"));

	// Reset asks once, restores the seeded pending decision, and the row comes back.
	await page.user.click(page.screen.getByRole("button", { name: "Things" }));
	await page.screen.findByRole("heading", { name: "Things" });
	await page.user.click(page.screen.getByRole("button", { name: "Reset demo data" }));
	await page.user.click(page.screen.getByRole("button", { name: "Confirm reset" }));
	await page.screen.findByRole("button", { name: "Reset demo data" });
	await page.user.click(page.screen.getByRole("button", { name: "Decisions" }));
	await page.screen.findByRole("heading", { name: "Decisions" });
	await waitFor(() => {
		const fresh = document.querySelector<HTMLElement>('[data-decision="D-121"]');
		assert.match(fresh?.textContent ?? "", /Pending/, "reset returns D-121 to Pending");
	});

	// An Admin can publish a whole document from Things; every screen follows it.
	await page.user.click(page.screen.getByRole("button", { name: "Things" }));
	await page.screen.findByRole("heading", { name: "Things" });
	await page.user.click(page.screen.getByText("Hub document"));
	const draft = page.screen.getByLabelText("Hub document JSON") as HTMLTextAreaElement;
	const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
	const ledger = {
		window: "Last 7 days to 31 Dec 2026, 14:42 UTC",
		tokens: 321000000,
		runs: 413,
		ms: 61920000,
		profiles: 9,
		rows: [
			{ name: "RTN Mail Lane brief", profile: "default", runs: 66, tokens: 76400000, ms: 32040000, delta: "+538%" },
			{
				name: "RTN: daily-ppc-health-check",
				profile: "rtn",
				runs: 5,
				tokens: 75100000,
				ms: 5160000,
				delta: "+12063%",
			},
		],
		evals: [{ routine: "mail-lane", passed: 36, total: 36, checked: "2026-12-31", prompt: "760807541970" }],
	};
	setter?.call(draft, JSON.stringify({ ...DEMO_HUB, company: "Hermes HQ", ledger }));
	draft.dispatchEvent(new Event("input", { bubbles: true }));
	await page.user.click(page.screen.getByRole("button", { name: "Publish document" }));
	await page.screen.findByText("Published. Every screen now shows this document.");
	await page.user.click(page.screen.getByRole("button", { name: "Overview" }));
	await page.screen.findByRole("heading", { name: "Hermes HQ" });

	// Ledger: the published document's ledger renders its totals, rows and eval line.
	await page.user.click(page.screen.getByRole("button", { name: "Ledger" }));
	await page.screen.findByRole("heading", { name: "Ledger" });
	assert.equal(document.querySelectorAll("[data-executive-hub] [data-ledger-row]").length, 2, "two ledger rows");
	await page.screen.findByText("76.4M");
	await page.screen.findByText("36/36");
	assert.match(document.body.textContent ?? "", /321\.0M/, "the ledger totals line");
});

it("keeps Ask Sage closed on a phone until asked, as a dialog that Escape closes", async () => {
	const page = await componentPage({ as: "admin", viewport: { width: 390, height: 844, phone: true } });
	const hub = await page.make(HubKind, { name: "Executive Hub" });
	page.show(hub, HubView);
	await page.screen.findByRole("heading", { name: "pi-roam-ing" });
	assert.equal(document.querySelector('aside[aria-label="Ask Sage"]'), null, "closed by default on a phone");
	await page.user.click(page.screen.getByRole("button", { name: /Ask Sage/ }));
	await waitFor(() =>
		assert.ok(document.querySelector('[role="dialog"][aria-label="Ask Sage"]') !== null, "the drawer opens"),
	);
	await waitFor(() =>
		assert.ok(
			document.querySelector('[role="dialog"]')?.contains(document.activeElement) === true,
			"focus moves into the dialog",
		),
	);
	const dialog = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Ask Sage"]');
	const close = dialog?.querySelector<HTMLElement>('button[aria-label="Close Ask Sage"]');
	if (!dialog || !close) throw new Error("the dialog has its Close control");
	assert.ok(
		close.getBoundingClientRect().right <= dialog.getBoundingClientRect().right - 48,
		"the Close control keeps clear of Pi's corner button",
	);
	await page.user.keyboard("{Escape}");
	await waitFor(() =>
		assert.equal(document.querySelector('[role="dialog"][aria-label="Ask Sage"]'), null, "Escape closes it"),
	);
	assert.match(document.activeElement?.textContent ?? "", /Ask Sage/, "focus returns to the Ask Sage toggle");
});

it("treats widths up to 1080px as the drawer, like the stylesheet", async () => {
	const page = await componentPage({ as: "admin", viewport: { width: 1000, height: 800, phone: false } });
	const hub = await page.make(HubKind, { name: "Executive Hub" });
	page.show(hub, HubView);
	await page.screen.findByRole("heading", { name: "pi-roam-ing" });
	assert.equal(document.querySelector('aside[aria-label="Ask Sage"]'), null, "the pane is a closed drawer at 1000px");
	await page.user.click(page.screen.getByRole("button", { name: /Ask Sage/ }));
	await waitFor(() =>
		assert.ok(document.querySelector('[role="dialog"][aria-label="Ask Sage"]') !== null, "it opens as a dialog"),
	);
});

it("keeps a reader without Edit or Admin from deciding or resetting", async () => {
	const page = await componentPage({ as: "viewer" });
	const hub = await page.make(HubKind, { name: "Executive Hub" });
	page.show(hub, HubView);
	await page.screen.findByRole("heading", { name: "pi-roam-ing" });
	await page.user.click(page.screen.getByRole("button", { name: "Decisions" }));
	await page.screen.findByRole("heading", { name: "Decisions" });
	assert.equal(
		[...document.querySelectorAll("button")].some((button) => button.textContent?.trim() === "Approve"),
		false,
		"a viewer sees no Approve",
	);
	assert.match(document.body.textContent ?? "", /Read only\./, "the screen says it is read only");
	await page.user.click(page.screen.getByRole("button", { name: "Things" }));
	await page.screen.findByRole("heading", { name: "Things" });
	assert.equal(
		[...document.querySelectorAll("button")].some((button) => button.textContent?.trim() === "Reset demo data"),
		false,
		"a viewer sees no Reset",
	);
});
