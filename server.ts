// The hub kind on the server: one JSON document, seeded with the demo organisation. Deciding a
// pending decision rewrites the document through the kind's own value, so every reader follows.
// A decision that already has an outcome and an unknown id are refused as invalid arguments.
import { defineFacet, invalid, str } from "@earendil-works/pi-roam/v1";
import { thingServer } from "@earendil-works/pi-roam/v1/server";
import { HubKind } from "./contract.ts";
import { DEMO_HUB, type HubData, parseHubData, withDecision } from "./data.ts";
import { executiveHubPlugin } from "./plugin.ts";

/** The hub's document: the demo until a decision changes it. */
const HubDataValue = executiveHubPlugin.thingValue(HubKind, "data", {
	version: 1,
	schema: str(),
	empty: JSON.stringify(DEMO_HUB),
});

export default defineFacet((host) => {
	thingServer(host, HubKind, {
		values: [HubDataValue],
		implement: ({ thing, self }) => {
			const data = HubDataValue.at(self, thing);
			return {
				data: () => data.value,
				decide: ({ id, outcome }, ctx) =>
					data.update((current) => {
						let parsed: HubData;
						try {
							parsed = parseHubData(current);
						} catch (error) {
							throw invalid("args", "dean.executive-hub: the hub document is not readable", {
								message: error instanceof Error ? error.message : "The hub's document is not readable.",
							});
						}
						const decision = parsed.decisions.find((item) => item.id === id);
						if (decision === undefined) {
							throw invalid("args", `dean.executive-hub: no decision ${id}`, {
								message: `There is no decision ${id}.`,
							});
						}
						if (decision.status !== "pending") {
							throw invalid("args", `dean.executive-hub: decision ${id} is already ${decision.status}`, {
								message: `Decision ${id} is already ${decision.status}.`,
							});
						}
						return JSON.stringify(withDecision(parsed, id, outcome));
					}, ctx),
				reset: (ctx) => data.update(() => JSON.stringify(DEMO_HUB), ctx),
				publish: ({ data: next }, ctx) =>
					data.update(() => {
						try {
							return JSON.stringify(parseHubData(next));
						} catch (error) {
							throw invalid("args", "dean.executive-hub: the hub document is not readable", {
								message: error instanceof Error ? error.message : "The hub's document is not readable.",
							});
						}
					}, ctx),
			};
		},
	});
});
