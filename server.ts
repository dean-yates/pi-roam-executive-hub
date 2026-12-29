// The hub kind on the server: one JSON document, seeded with the demo organisation. Deciding a
// pending decision rewrites the document through the kind's own value, so every reader follows.
import { defineFacet, str } from "@earendil-works/pi-roam/v1";
import { thingServer } from "@earendil-works/pi-roam/v1/server";
import { HubKind } from "./contract.ts";
import { DEMO_HUB, type HubData, withDecision } from "./data.ts";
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
							parsed = JSON.parse(current) as HubData;
						} catch {
							throw new Error("The hub's document is not readable.");
						}
						return JSON.stringify(withDecision(parsed, id, outcome));
					}, ctx),
				reset: (ctx) => data.update(() => JSON.stringify(DEMO_HUB), ctx),
			};
		},
	});
});
