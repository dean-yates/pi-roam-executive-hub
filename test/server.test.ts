// The hub kind on the server: the demo document is readable, a person with Edit decides a pending
// decision, an Admin resets the demo, and neither is available to someone without those ticks.
import assert from "node:assert/strict";
import { afterEach, beforeEach, it } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context, until } from "@earendil-works/pi-roam/v1";
import { type KindServer, kindServer, within } from "@earendil-works/pi-roam/v1/testing";
import { HubKind } from "../contract.ts";
import { DEMO_HUB, type HubData, parseHubData, withDecision } from "../data.ts";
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
		const data = parseHubData(ref.data!.value);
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

it("lets an Admin decide and reset, follows on every hold, and refuses repeats and unknown ids", async () => {
	const admin = await k.person("Ada");
	const reader = await k.person("Vic");
	const hub = await k.thingIn(k.pi, "Executive Hub");
	await k.role(k.pi, hub, { kind: "person", person: admin.person }, "admin");
	await k.role(k.pi, hub, { kind: "person", person: reader.person }, "viewer");

	await k.holding(reader, k.pi, hub, async (ref, ctx) => {
		await until(ref.data!, (value) => value.length > 0, within("the reader's document", ctx));
		const read = async () =>
			(JSON.parse(ref.data!.value) as HubData).decisions.find((decision) => decision.id === "D-121");
		assert.equal((await read())?.status, "pending", "pending before the decision");
		await k.holding(admin, k.pi, hub, async (editRef, editCtx) => {
			await editRef.decide!({ id: "D-121", outcome: "approved" }, editCtx);
		});
		await until(
			ref.data!,
			(value) =>
				(JSON.parse(value) as HubData).decisions.find((decision) => decision.id === "D-121")?.status === "approved",
			within("the decision follows for the reader", ctx),
		);

		// A decision is only decided once; an unknown id is refused as an invalid argument.
		await k.holding(admin, k.pi, hub, async (editRef, editCtx) => {
			await assert.rejects(
				async () => {
					await editRef.decide!({ id: "D-121", outcome: "declined" }, editCtx);
				},
				/already approved/,
				"a decided decision cannot be decided again",
			);
			await assert.rejects(
				async () => {
					await editRef.decide!({ id: "D-999", outcome: "approved" }, editCtx);
				},
				/no decision D-999/,
				"an unknown decision is refused",
			);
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

it("gives an Editor decide but not reset, and a viewer neither", async () => {
	const editor = await k.person("Ada");
	const reader = await k.person("Vic");
	const hub = await k.thingIn(k.pi, "Executive Hub");
	await k.role(k.pi, hub, { kind: "person", person: editor.person }, "editor");
	await k.role(k.pi, hub, { kind: "person", person: reader.person }, "viewer");
	await k.holding(editor, k.pi, hub, async (ref) => {
		assert.notEqual(ref.decide, undefined, "an Editor gets decide");
		assert.equal(ref.reset, undefined, "an Editor does not get reset");
		assert.equal(ref.publish, undefined, "an Editor does not get publish");
	});
	await k.holding(reader, k.pi, hub, async (ref) => {
		assert.equal(ref.decide, undefined, "no Edit, no decide");
		assert.equal(ref.reset, undefined, "no Admin, no reset");
	});
});

it("lets an Admin publish a whole hub document and refuses one that is not readable", async () => {
	const admin = await k.person("Ada");
	const hub = await k.thingIn(k.pi, "Executive Hub");
	await k.role(k.pi, hub, { kind: "person", person: admin.person }, "admin");
	await k.holding(admin, k.pi, hub, async (ref, ctx) => {
		await until(ref.data!, (value) => value.length > 0, within("the document", ctx));
		const next: HubData = {
			...DEMO_HUB,
			company: "Hermes HQ",
			assistant: { name: "Hermes", tool: "Hermes Agent", linkHref: null, linkLabel: null, spend: null },
		};
		await ref.publish!({ data: JSON.stringify(next) }, ctx);
		await until(
			ref.data!,
			(value) => (JSON.parse(value) as HubData).company === "Hermes HQ",
			within("the published document", ctx),
		);
		const stored = parseHubData(ref.data!.value);
		assert.equal(stored.assistant?.name, "Hermes");
		assert.equal(stored.assistant?.linkHref, null);
		await assert.rejects(
			async () => {
				await ref.publish!({ data: "{ not json" }, ctx);
			},
			/hub document is not readable/,
			"a document that is not JSON is refused",
		);
		const broken = { ...DEMO_HUB, company: "Hermes HQ", workItems: [null] };
		await assert.rejects(
			async () => {
				await ref.publish!({ data: JSON.stringify(broken) }, ctx);
			},
			/hub document is not readable/,
			"a document with a broken entry is refused",
		);
		assert.equal(
			parseHubData(ref.data!.value).company,
			"Hermes HQ",
			"a refused publish leaves the stored document alone",
		);
	});
});

it("withDecision changes only a pending decision, and only the named one", () => {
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
	assert.throws(() => withDecision(DEMO_HUB, "D-058", "declined"), /already approved/);
	assert.throws(() => withDecision(DEMO_HUB, "D-121", "pending"), /must be approved or declined/);
});

it("reads a stored document only when its shape is right", () => {
	assert.deepEqual(parseHubData(JSON.stringify(DEMO_HUB)), DEMO_HUB);
	assert.throws(() => parseHubData("not json"), /not valid JSON/);
	assert.throws(() => parseHubData("[]"), /not an object/);
	const missing = { ...DEMO_HUB, workItems: undefined };
	assert.throws(() => parseHubData(JSON.stringify(missing)), /missing workItems/);
	const noBriefing = { ...DEMO_HUB, briefing: null };
	assert.throws(() => parseHubData(JSON.stringify(noBriefing)), /missing the briefing/);
	const brokenEmployee = { ...DEMO_HUB, employees: [null] };
	assert.throws(() => parseHubData(JSON.stringify(brokenEmployee)), /employee entry that is not readable/);
	const brokenWork = { ...DEMO_HUB, workItems: [{ ...DEMO_HUB.workItems[0], status: "sideways" }] };
	assert.throws(() => parseHubData(JSON.stringify(brokenWork)), /work item entry that is not readable/);
	const badAttention = { ...DEMO_HUB, attentionIds: [true] };
	assert.throws(() => parseHubData(JSON.stringify(badAttention)), /attentionIds are not work item ids/);
	const brokenBlock = { ...DEMO_HUB, messages: [{ ...DEMO_HUB.messages[0], blocks: [{ kind: "bullets" }] }] };
	assert.throws(() => parseHubData(JSON.stringify(brokenBlock)), /message entry that is not readable/);
	const brokenPattern = { ...DEMO_HUB, departments: [{ ...DEMO_HUB.departments[0], patternKind: "pair" }] };
	assert.throws(() => parseHubData(JSON.stringify(brokenPattern)), /department entry that is not readable/);
	const ledger = {
		window: "Last 7 days to 31 Dec 2026, 14:42 UTC",
		tokens: 321000000,
		runs: 413,
		ms: 61920000,
		profiles: 9,
		rows: [
			{ name: "RTN Mail Lane brief", profile: "default", runs: 66, tokens: 76400000, ms: 32040000, delta: "+538%" },
		],
		evals: [{ routine: "mail-lane", passed: 36, total: 36, checked: "2026-12-31", prompt: "760807541970" }],
	};
	assert.equal(
		parseHubData(JSON.stringify({ ...DEMO_HUB, ledger })).ledger?.rows.length,
		1,
		"a ledger is optional and parsed",
	);
	const badLedger = { ...DEMO_HUB, ledger: { ...ledger, tokens: "many" } };
	assert.throws(() => parseHubData(JSON.stringify(badLedger)), /ledger tokens is not a count/);
	const badRow = { ...DEMO_HUB, ledger: { ...ledger, rows: [{ ...ledger.rows[0], name: undefined }] } };
	assert.throws(() => parseHubData(JSON.stringify(badRow)), /ledger row entry that is not readable/);
});
