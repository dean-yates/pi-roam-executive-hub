// The Executive Hub kind (dean.executive-hub.hub): one seeded thing in Pi whose state is the hub's
// JSON document. People who are at least Editors may decide a pending decision; only Admins may
// reset the demo; every reader sees the same document.
import { admin, editor, method, obj, oneOf, str, viewer } from "@earendil-works/pi-roam/v1";
import { messages } from "./messages.ts";
import { executiveHubPlugin } from "./plugin.ts";

/** The hub's one view (`dean.executive-hub.hub`). */
export const HubView = executiveHubPlugin.view("hub");

/** The hub's full-screen app (`dean.executive-hub.hub`): hides Pi's chrome while it draws. */
export const HubApp = executiveHubPlugin.app("hub");

/** What a decision may become. */
export const DecisionOutcome = oneOf("approved", "declined");

/** The hub: a single seeded document, plus the two writes it offers people. */
export const HubKind = executiveHubPlugin.thing("hub", {
	version: 1,
	state: { data: str() },
	methods: {
		/** Sets a pending decision's outcome: approved or declined. */
		decide: method(obj({ id: str(), outcome: DecisionOutcome })),
		/** Puts the demo document back to its seeded state. */
		reset: method(),
		/** Replaces the whole hub document with one a producer supplies (validated before it is stored). */
		publish: method(obj({ data: str() })),
	},
	ticks: {
		read: { label: messages.message("tickRead"), gives: ["data"], atLeast: viewer },
		edit: {
			label: messages.message("tickEdit"),
			for: "people",
			gives: ["read", "decide"],
			atLeast: editor,
		},
		manage: {
			label: messages.message("tickManage"),
			for: "people",
			gives: ["read", "reset", "publish"],
			atLeast: admin,
		},
	},
	seed: { name: "Executive Hub", input: {} },
});
