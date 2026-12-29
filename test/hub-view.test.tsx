// The hub view in a page of a real browser on a real Pi: the overview reads the demo, the tabs
// switch screens, a pattern lights its collaborators and writes their steps, the directory lists
// everyone, and approving a pending decision writes through the hub's own method.
import assert from "node:assert/strict";
import { it } from "node:test";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { waitFor } from "@testing-library/dom";
import { HubKind, HubView } from "../contract.ts";

it("shows the briefing, the board, the org chart and decides a pending decision", async () => {
	const page = await componentPage({ as: "editor" });
	const hub = await page.make(HubKind, { name: "Executive Hub" });
	page.show(hub, HubView);

	await page.screen.findByRole("heading", { name: "pi-roam-ing" });
	await page.screen.findByText("Briefing from Sage");
	assert.equal(document.querySelectorAll("[data-executive-hub] [data-work-id]").length, 3, "three need attention");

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

	// Organisation: the counts, four departments, and hovering a pattern labels its steps.
	await page.user.click(page.screen.getByRole("button", { name: "Organisation" }));
	await page.screen.findByRole("heading", { name: "Organisation" });
	assert.match(document.body.textContent ?? "", /21\s+agents/, "the counts line");
	assert.equal(document.querySelectorAll("[data-executive-hub] [data-department]").length, 4, "four departments");
	await page.user.hover(page.screen.getByRole("button", { name: /Council pattern/ }));
	await page.screen.findByText("1 · User evidence");
	await page.screen.findByText("2 · Product analysis");
	await page.screen.findByText("3 · Strategy");

	// A name opens that agent's assignments on the board.
	await page.user.click(page.screen.getByRole("button", { name: "Sol: see assignments" }));
	await page.screen.findByRole("heading", { name: "Work" });
	await page.screen.findByText("1 of 16");
	await page.screen.findByText("Duplicate messages after mobile sync");
	await page.user.click(page.screen.getByRole("button", { name: "Organisation" }));
	await page.screen.findByRole("heading", { name: "Organisation" });

	// The directory lists the people and the office.
	await page.user.click(page.screen.getByRole("button", { name: "Directory" }));
	await waitFor(() =>
		assert.equal(document.querySelectorAll("[data-executive-hub] [data-person]").length, 22, "everyone"),
	);
	const tinoRow = document.querySelector<HTMLElement>('[data-person="tino"]');
	assert.match(tinoRow?.textContent ?? "", /Tino Wening/, "the directory lists the CEO");

	// Decisions: approving a pending one writes and the card follows.
	await page.user.click(page.screen.getByRole("button", { name: "Decisions" }));
	await page.screen.findByRole("heading", { name: "Decisions" });
	const card = document.querySelector<HTMLElement>('[data-decision="D-121"]');
	assert.ok(card !== null, "D-121 is on the page");
	const approve = [...card.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Approve");
	assert.ok(approve !== undefined, "a pending decision offers Approve");
	await page.user.click(approve);
	await waitFor(() => assert.match(card.textContent ?? "", /Approved/, "the card becomes Approved"));
});
