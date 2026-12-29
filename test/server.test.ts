// The hub kind on the server: the demo document is readable, a person with Edit decides a pending
// decision (and everyone holding the document follows), and a reader without Edit cannot.
import assert from "node:assert/strict";
import { afterEach, beforeEach, it } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context, until } from "@earendil-works/pi-roam/v1";
import { type KindServer, kindServer, within } from "@earendil-works/pi-roam/v1/testing";
import { HubKind } from "../contract.ts";
import { DEMO_HUB, type HubData, withDecision } from "../data.ts";
import { executiveHubPlugin } from "../plugin.ts";
import hubServer from "../server.ts";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

let k: KindServer<typeof HubKind>;
beforeEach(async () => {
	k = await kindServer({ name: executiveHubPlugin.name, root: ROOT, server: hubServer }, HubKind, context);
});
afterEach(() => k.close());

it("serves the demo company as one readable document", async () => {
	const ann = await k.person("Ann");
	const hub = await k.thingIn(k.pi, "Executive Hub");
	await k.role(k.pi, hub, { kind: "person", person: ann.person }, "viewer");
	await k.holding(ann, k.pi, hub, async (ref, ctx) => {
		await until(ref.data!, (value) => value.includes("pi-roam-ing"), within("the document", ctx));
		const data = JSON.parse(ref.data!.value) as HubData;
		assert.equal(data.employees.length, 22, "21 agents and one human");
		assert.equal(data.employees.filter((employee) => employee.human === true).length, 1);
		assert.equal(data.departments.length, 4);
		assert.equal(data.teams.length, 8);
		assert.equal(data.workItems.length, 16);
		assert.deepEqual(data.attentionIds, [121, 118, 122], "the three items that need attention");
		assert.ok(
			data.attentionIds.every((id) => data.workItems.find((item) => item.id === id)?.attention !== undefined),
			"every listed item says why it needs attention",
		);
	});
});

it("lets a person with Edit decide a pending decision and everyone follows", async () => {
	const editor = await k.person("Ada");
	const reader = await k.person("Vic");
	const hub = await k.thingIn(k.pi, "Executive Hub");
	await k.role(k.pi, hub, { kind: "person", person: editor.person }, "editor");
	await k.role(k.pi, hub, { kind: "person", person: reader.person }, "viewer");

	await k.holding(reader, k.pi, hub, async (ref, ctx) => {
		await until(ref.data!, (value) => value.length > 0, within("the reader's document", ctx));
		const read = async () =>
			(JSON.parse(ref.data!.value) as HubData).decisions.find((decision) => decision.id === "D-121");
		assert.equal((await read())?.status, "pending", "pending before the decision");
		await k.holding(editor, k.pi, hub, async (editRef, editCtx) => {
			await editRef.decide!({ id: "D-121", outcome: "approved" }, editCtx);
		});
		await until(
			ref.data!,
			(value) =>
				(JSON.parse(value) as HubData).decisions.find((decision) => decision.id === "D-121")?.status === "approved",
			within("the decision follows for the reader", ctx),
		);
		await k.holding(editor, k.pi, hub, async (editRef, editCtx) => {
			await editRef.reset!(editCtx);
		});
		await until(
			ref.data!,
			(value) =>
				(JSON.parse(value) as HubData).decisions.find((decision) => decision.id === "D-121")?.status === "pending",
			within("reset restores the seed", ctx),
		);
	});
});

it("keeps a reader without Edit from deciding", async () => {
	const reader = await k.person("Vic");
	const hub = await k.thingIn(k.pi, "Executive Hub");
	await k.role(k.pi, hub, { kind: "person", person: reader.person }, "viewer");
	await k.holding(reader, k.pi, hub, async (ref) => {
		assert.equal(ref.decide, undefined, "no Edit, no decide");
	});
});

it("withDecision changes only the named decision", () => {
	const next = withDecision(DEMO_HUB, "D-118", "declined");
	assert.equal(next.decisions.find((decision) => decision.id === "D-118")?.status, "declined");
	assert.equal(
		DEMO_HUB.decisions.find((decision) => decision.id === "D-118")?.status,
		"pending",
		"the input is untouched",
	);
	assert.equal(next.decisions.length, DEMO_HUB.decisions.length);
	assert.equal(next.workItems.length, DEMO_HUB.workItems.length);
	assert.throws(() => withDecision(DEMO_HUB, "D-999", "approved"), /No decision D-999/);
});
