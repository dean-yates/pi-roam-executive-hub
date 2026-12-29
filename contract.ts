// The Executive Hub kind (dean.executive-hub.hub): one seeded thing in Pi whose state is the hub's
// JSON document. People with Edit may decide a pending decision; readers see the same document.
import { editor, method, obj, oneOf, str, viewer } from "@earendil-works/pi-roam/v1";
import { messages } from "./messages.ts";
import { executiveHubPlugin } from "./plugin.ts";

/** The hub's one view (`dean.executive-hub.hub`). */
export const HubView = executiveHubPlugin.view("hub");

/** The hub's full-screen app (`dean.executive-hub.hub`): hides Pi's chrome while it draws. */
export const HubApp = executiveHubPlugin.app("hub");

/** What a decision may become. */
export const DecisionOutcome = oneOf("approved", "declined");

/** The hub: a single seeded document, plus the one write the view offers people. */
export const HubKind = executiveHubPlugin.thing("hub", {
	version: 1,
	state: { data: str() },
	methods: {
		/** Sets a decision's outcome: approved or declined. */
		decide: method(obj({ id: str(), outcome: DecisionOutcome })),
		/** Puts the demo document back to its seeded state. */
		reset: method(),
	},
	ticks: {
		read: { label: messages.message("tickRead"), gives: ["data"], atLeast: viewer },
		edit: {
			label: messages.message("tickEdit"),
			for: "people",
			gives: ["read", "decide", "reset"],
			atLeast: editor,
		},
	},
	seed: { name: "Executive Hub", input: {} },
});
