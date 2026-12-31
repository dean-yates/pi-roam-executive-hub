// Shared shapes and the demo dataset.
//
// The hub's state is one JSON document, held as a string in the hub thing's state: a seed can be read
// anywhere, the view parses it once, and a later migration is a new document version. All names, work
// items, decisions and times below are fictional demo data, modelled on Tino Wening's "pi-roam-ing"
// organisation demo.

export type HubStatus = "working" | "review" | "idle";
export type WorkStatus = "backlog" | "proposed" | "progress" | "review" | "done";
export type WorkType = "feature" | "bug" | "fix" | "task";
export type PatternKind = "council" | "maker-checker" | "pipeline" | "orchestrator-worker" | "direct";
export type DecisionStatus = "pending" | "approved" | "declined";

export interface HubEmployee {
	readonly id: string;
	readonly name: string;
	readonly initials: string;
	readonly role: string;
	readonly departmentId: string;
	readonly teamId: string | null;
	readonly status: HubStatus;
	readonly lead?: boolean;
	readonly human?: boolean;
}

export interface HubTeam {
	readonly id: string;
	readonly departmentId: string;
	readonly name: string;
}

export interface HubDepartment {
	readonly id: string;
	readonly name: string;
	readonly leadId: string;
	readonly patternName: string;
	readonly patternKind: PatternKind;
}

/** One agent's part in its department's pattern: an optional step number and a short label. */
export interface HubPatternMember {
	readonly departmentId: string;
	readonly employeeId: string;
	readonly step?: number;
	readonly label: string;
}

export interface HubWorkItem {
	readonly id: string | number;
	readonly type: WorkType;
	readonly title: string;
	readonly status: WorkStatus;
	readonly assigneeId: string;
	readonly area: string;
	readonly description: string;
	readonly acceptance: string;
	/** Why the CEO should look at this now; the Overview lists items that have this. */
	readonly attention?: string;
}

export interface HubActivity {
	readonly time: string;
	readonly text: string;
	readonly workId?: string | number;
}

export type MessageBlock =
	| { readonly kind: "p"; readonly text: string }
	| { readonly kind: "bullets"; readonly items: readonly string[] }
	| { readonly kind: "rec"; readonly label: string; readonly text: string }
	| { readonly kind: "next"; readonly text: string };

export interface HubMessage {
	readonly id: string;
	readonly from: string;
	readonly blocks: readonly MessageBlock[];
}

export interface HubDecision {
	readonly id: string;
	readonly title: string;
	readonly status: DecisionStatus;
	readonly ownerId: string;
	readonly date: string;
	readonly summary: string;
	readonly workId?: string | number;
}

export interface HubInboxItem {
	readonly id: string;
	readonly kind: "approval" | "update";
	readonly fromId: string;
	readonly text: string;
	readonly time: string;
	readonly workId?: string | number;
}

/** Who the hub speaks for and through. Every field is optional; the demo's names are the defaults. */
export interface HubAssistant {
	/** The assistant the briefing and Ask pane are named for, e.g. "Hermes". */
	readonly name?: string;
	/** The product or tool line, e.g. "Pi-Agent-Suite" or "Hermes Agent". */
	readonly tool?: string;
	/** The link at the top of the Ask pane; null hides it. */
	readonly linkLabel?: string | null;
	readonly linkHref?: string | null;
	/** The short state line, e.g. "Idle" or "Snapshot"; null hides it. */
	readonly state?: string | null;
	/** The footer's model and spend; null hides either. */
	readonly model?: string | null;
	readonly spend?: string | null;
	/** What the composer says when someone tries to send. */
	readonly note?: string;
}

/** One routine's line in the cost ledger: what it ran and what it cost in the window. */
export interface HubLedgerRow {
	readonly name: string;
	readonly profile: string;
	readonly runs: number;
	readonly tokens: number;
	readonly ms: number;
	/** Change against the previous window, e.g. "+12%"; absent or null when unknown. */
	readonly delta?: string | null;
}

/** One routine's latest eval result: a contract check passed N of M runs. */
export interface HubEvalRow {
	readonly routine: string;
	readonly passed: number;
	readonly total: number;
	readonly checked?: string;
	readonly prompt?: string;
}

/** The cost ledger block: routines by spend for one window, plus what is evaluated. */
export interface HubLedger {
	/** Plain text window label, e.g. "Last 7 days to 31 Dec 2026, 14:42 UTC". */
	readonly window: string;
	readonly tokens: number;
	readonly runs: number;
	readonly ms: number;
	readonly profiles: number;
	readonly rows: readonly HubLedgerRow[];
	readonly evals?: readonly HubEvalRow[];
}

export interface HubData {
	readonly company: string;
	readonly release: string;
	/** The human CEO's employee id (defaults to the human employee). */
	readonly ceoId?: string;
	/** The chief of staff's employee id (defaults to the executive office's agent). */
	readonly chiefId?: string;
	readonly assistant?: HubAssistant;
	/** Optional cost ledger; the Ledger screen explains itself when it is absent. */
	readonly ledger?: HubLedger;
	readonly briefing: { readonly text: string; readonly linkLabel: string };
	readonly reviewQueue: string;
	/** The label above a work card's second paragraph (defaults to "ACCEPTANCE CHECK"). */
	readonly workDetailLabel?: string;
	/** The items the Overview lists under Needs attention, in display order. */
	readonly attentionIds: readonly (string | number)[];
	readonly departments: readonly HubDepartment[];
	readonly teams: readonly HubTeam[];
	readonly employees: readonly HubEmployee[];
	readonly patternMembers: readonly HubPatternMember[];
	readonly workItems: readonly HubWorkItem[];
	readonly activities: readonly HubActivity[];
	readonly messages: readonly HubMessage[];
	readonly decisions: readonly HubDecision[];
	readonly inbox: readonly HubInboxItem[];
}

export const DEMO_HUB: HubData = {
	company: "pi-roam-ing",
	release: "RELEASE 2.4",
	briefing: {
		text: "Tino, keep the mobile pilot to three teams. Sol is tracing duplicate sends, and Onyx still needs to verify that search results stay inside the selected workspace.",
		linkLabel: "Pilot decision →",
	},
	reviewQueue: "Onyx, Vela and Luma have updates.",
	attentionIds: [121, 118, 122],

	departments: [
		{ id: "product", name: "Product", leadId: "iris", patternName: "Council", patternKind: "council" },
		{
			id: "engineering",
			name: "Engineering",
			leadId: "atlas",
			patternName: "Maker-checker",
			patternKind: "maker-checker",
		},
		{ id: "operations", name: "Operations", leadId: "ember", patternName: "Pipeline", patternKind: "pipeline" },
		{
			id: "growth",
			name: "Growth",
			leadId: "cedar",
			patternName: "Orchestrator-worker",
			patternKind: "orchestrator-worker",
		},
	],

	teams: [
		{ id: "discovery", departmentId: "product", name: "Discovery" },
		{ id: "strategy", departmentId: "product", name: "Strategy" },
		{ id: "frontend", departmentId: "engineering", name: "Frontend" },
		{ id: "backend", departmentId: "engineering", name: "Backend" },
		{ id: "ui", departmentId: "engineering", name: "UI" },
		{ id: "reliability", departmentId: "operations", name: "Reliability" },
		{ id: "assurance", departmentId: "operations", name: "Assurance" },
		{ id: "adoption", departmentId: "growth", name: "Adoption" },
	],

	employees: [
		{
			id: "tino",
			name: "Tino Wening",
			initials: "TW",
			role: "Founder & CEO",
			departmentId: "executive",
			teamId: null,
			status: "working",
			human: true,
		},
		{
			id: "sage",
			name: "Sage",
			initials: "SA",
			role: "Founding Partner",
			departmentId: "executive",
			teamId: null,
			status: "working",
		},

		{
			id: "iris",
			name: "Iris",
			initials: "IR",
			role: "Product Director",
			departmentId: "product",
			teamId: null,
			status: "idle",
			lead: true,
		},
		{
			id: "nori",
			name: "Nori",
			initials: "NO",
			role: "User Researcher",
			departmentId: "product",
			teamId: "discovery",
			status: "working",
		},
		{
			id: "quill",
			name: "Quill",
			initials: "QU",
			role: "Product Analyst",
			departmentId: "product",
			teamId: "discovery",
			status: "working",
		},
		{
			id: "vale",
			name: "Vale",
			initials: "VA",
			role: "Product Strategist",
			departmentId: "product",
			teamId: "strategy",
			status: "working",
		},

		{
			id: "atlas",
			name: "Atlas",
			initials: "AT",
			role: "Engineering Director",
			departmentId: "engineering",
			teamId: null,
			status: "idle",
			lead: true,
		},
		{
			id: "nova",
			name: "Nova",
			initials: "NO",
			role: "Web Engineer",
			departmentId: "engineering",
			teamId: "frontend",
			status: "working",
		},
		{
			id: "sol",
			name: "Sol",
			initials: "SO",
			role: "Mobile Engineer",
			departmentId: "engineering",
			teamId: "frontend",
			status: "working",
		},
		{
			id: "rune",
			name: "Rune",
			initials: "RU",
			role: "Runtime Engineer",
			departmentId: "engineering",
			teamId: "backend",
			status: "working",
		},
		{
			id: "pico",
			name: "Pico",
			initials: "PI",
			role: "API Engineer",
			departmentId: "engineering",
			teamId: "backend",
			status: "working",
		},
		{
			id: "delta",
			name: "Delta",
			initials: "DE",
			role: "Data Engineer",
			departmentId: "engineering",
			teamId: "backend",
			status: "working",
		},
		{
			id: "vela",
			name: "Vela",
			initials: "VE",
			role: "UI Designer",
			departmentId: "engineering",
			teamId: "ui",
			status: "review",
		},
		{
			id: "kite",
			name: "Kite",
			initials: "KI",
			role: "Design Systems Engineer",
			departmentId: "engineering",
			teamId: "ui",
			status: "working",
		},

		{
			id: "ember",
			name: "Ember",
			initials: "EM",
			role: "Operations Director",
			departmentId: "operations",
			teamId: null,
			status: "idle",
			lead: true,
		},
		{
			id: "echo",
			name: "Echo",
			initials: "EC",
			role: "Site Reliability Engineer",
			departmentId: "operations",
			teamId: "reliability",
			status: "working",
		},
		{
			id: "cloud",
			name: "Cloud",
			initials: "CL",
			role: "Infrastructure Engineer",
			departmentId: "operations",
			teamId: "reliability",
			status: "working",
		},
		{
			id: "onyx",
			name: "Onyx",
			initials: "ON",
			role: "Security Reviewer",
			departmentId: "operations",
			teamId: "assurance",
			status: "review",
		},
		{
			id: "luma",
			name: "Luma",
			initials: "LU",
			role: "QA Engineer",
			departmentId: "operations",
			teamId: "assurance",
			status: "review",
		},

		{
			id: "cedar",
			name: "Cedar",
			initials: "CE",
			role: "Growth Director",
			departmentId: "growth",
			teamId: null,
			status: "idle",
			lead: true,
		},
		{
			id: "finn",
			name: "Finn",
			initials: "FI",
			role: "Customer Success",
			departmentId: "growth",
			teamId: "adoption",
			status: "working",
		},
		{
			id: "moss",
			name: "Moss",
			initials: "MO",
			role: "Technical Writer",
			departmentId: "growth",
			teamId: "adoption",
			status: "working",
		},
	],

	patternMembers: [
		{ departmentId: "product", employeeId: "nori", step: 1, label: "User evidence" },
		{ departmentId: "product", employeeId: "quill", step: 2, label: "Product analysis" },
		{ departmentId: "product", employeeId: "vale", step: 3, label: "Strategy" },
		{ departmentId: "engineering", employeeId: "nova", step: 1, label: "Maker" },
		{ departmentId: "engineering", employeeId: "luma", step: 2, label: "Checker" },
		{ departmentId: "operations", employeeId: "cloud", step: 1, label: "Stage" },
		{ departmentId: "operations", employeeId: "onyx", step: 2, label: "Check" },
		{ departmentId: "operations", employeeId: "echo", step: 3, label: "Verify" },
		{ departmentId: "growth", employeeId: "finn", label: "Pilot" },
		{ departmentId: "growth", employeeId: "moss", label: "Guide" },
	],

	workItems: [
		{
			id: 128,
			type: "feature",
			title: "Compare two agent runs side by side",
			status: "backlog",
			assigneeId: "iris",
			area: "Session history",
			description: "Two runs of the same session are hard to compare when they open one after the other.",
			acceptance:
				"Show both runs in one view with their inputs, tool calls and outcomes aligned; highlight a difference in status.",
		},
		{
			id: 127,
			type: "bug",
			title: "Long branch names hide the sync status",
			status: "backlog",
			assigneeId: "kite",
			area: "Mobile",
			description: "On narrow phones a long branch name pushes the sync indicator off the card.",
			acceptance: "Truncate the branch name first; keep the sync status visible at 320 px.",
		},
		{
			id: 126,
			type: "feature",
			title: "Pin a workspace to the sidebar",
			status: "backlog",
			assigneeId: "nova",
			area: "Navigation",
			description: "Frequently used workspaces get buried as the tree grows.",
			acceptance: "A pinned workspace stays at the top of the sidebar; unpinning restores its place.",
		},
		{
			id: 125,
			type: "feature",
			title: "Show agent handoffs on the org chart",
			status: "proposed",
			assigneeId: "vale",
			area: "Organisation",
			description: "The org chart shows who reports to whom, but not who hands work to whom.",
			acceptance:
				"A selected pattern highlights every handoff with its step; the chart stays readable with Leads only.",
		},
		{
			id: 124,
			type: "fix",
			title: "Restore the last open tab after reconnect",
			status: "proposed",
			assigneeId: "rune",
			area: "Runtime",
			description: "A dropped connection reopens the app on its start screen instead of the tab that was open.",
			acceptance: "Reconnect on the same tab; a fresh visit still opens the start screen.",
		},
		{
			id: 123,
			type: "feature",
			title: "Add keyboard shortcuts for board navigation",
			status: "proposed",
			assigneeId: "kite",
			area: "Work",
			description: "Moving between columns on the work board takes too many clicks.",
			acceptance: "Arrow keys move focus between columns and cards; Enter opens the focused card.",
		},
		{
			id: 122,
			type: "feature",
			title: "Switch workspaces without losing drafts",
			status: "progress",
			assigneeId: "nova",
			area: "Frontend",
			description: "Switching workspaces can drop an unsent draft.",
			acceptance: "A draft follows its workspace; switching back restores it exactly.",
			attention: "Nova is building the switcher. Luma will check that drafts stay in the right workspace.",
		},
		{
			id: 121,
			type: "bug",
			title: "Duplicate messages after mobile sync",
			status: "progress",
			assigneeId: "sol",
			area: "Mobile",
			description: "Send a message offline, reconnect twice and reopen the conversation. The message appears twice.",
			acceptance: "Reconcile queued messages by ID. Verify a single delivery on a slow connection.",
			attention: "Hold the wider rollout until reconnecting twice delivers only one message.",
		},
		{
			id: 120,
			type: "feature",
			title: "Version the session event API",
			status: "progress",
			assigneeId: "pico",
			area: "Backend",
			description: "Session events change shape without a version, leaving older clients guessing.",
			acceptance: "Every event carries a version; an older client ignores unknown fields.",
		},
		{
			id: 119,
			type: "fix",
			title: "Keep the activity dot in sync with agent state",
			status: "progress",
			assigneeId: "echo",
			area: "Observability",
			description: "The dot can stay green after an agent has stopped.",
			acceptance: "The dot follows status within one update; idle shows within two seconds of the last event.",
		},
		{
			id: 118,
			type: "fix",
			title: "Prevent cross-workspace search results",
			status: "review",
			assigneeId: "onyx",
			area: "Security",
			description: "A slow response can show results from the previous workspace.",
			acceptance: "Drop late results from another workspace; prove it with a delayed response.",
			attention: "A slow response can show results from the previous workspace. Check the fix before release.",
		},
		{
			id: 117,
			type: "feature",
			title: "Preview a workspace before switching",
			status: "review",
			assigneeId: "vela",
			area: "UI",
			description: "Switching blind costs a round trip when it is the wrong workspace.",
			acceptance:
				"Hovering a workspace shows its open sessions and recent activity; the preview does not switch to it.",
		},
		{
			id: 116,
			type: "bug",
			title: "Reopened sessions lose scroll position",
			status: "review",
			assigneeId: "luma",
			area: "Quality",
			description: "Reopening a session jumps to the newest message instead of where the reader left it.",
			acceptance: "Reopen at the last read position; a new message still shows the new-message marker.",
		},
		{
			id: 115,
			type: "fix",
			title: "Keep approval notices after restart",
			status: "done",
			assigneeId: "rune",
			area: "Inbox",
			description: "Approval notices disappear from the inbox after a restart.",
			acceptance: "A notice survives a restart; resolving it removes it once.",
		},
		{
			id: 114,
			type: "feature",
			title: "Add compact department views",
			status: "done",
			assigneeId: "kite",
			area: "Organisation",
			description: "Departments with many teams push the rest of the org chart out of view.",
			acceptance: "A department folds to its lead and pattern; folding all shows the Expand all control.",
		},
		{
			id: 113,
			type: "fix",
			title: "Reduce motion for active agent indicators",
			status: "done",
			assigneeId: "nova",
			area: "Accessibility",
			description: "The pulsing activity dot keeps animating for readers who asked for reduced motion.",
			acceptance: "No pulse under prefers-reduced-motion; state is still readable from the static dot.",
		},
	],

	activities: [
		{ time: "10:42", text: "Onyx started the workspace isolation review.", workId: 118 },
		{ time: "10:18", text: "Vela shared the mobile workspace preview.", workId: 117 },
		{ time: "09:56", text: "Rune verified approval notices survive a restart.", workId: 115 },
		{ time: "09:24", text: "Kite shipped collapsible department views.", workId: 114 },
	],

	messages: [
		{
			id: "sage-58-request",
			from: "Sage",
			blocks: [
				{
					kind: "p",
					text: "#58 passed the additional verification. I've submitted the activation request.",
				},
				{
					kind: "p",
					text: "Two independent upgrade and rollback rehearsals preserved all register records, assignments, permissions and disabled tools.",
				},
				{
					kind: "p",
					text: "The code-only rollout requires no database migration or new offline backup. Existing partner tools will remain available. Enabling the new independent Organisation tools is a separate decision.",
				},
				{
					kind: "rec",
					label: "Recommendation:",
					text: "Approve #58 activation in Work.",
				},
			],
		},
		{
			id: "sage-58-done",
			from: "Sage",
			blocks: [
				{ kind: "p", text: "#58 is complete and live. Activation approval verified." },
				{
					kind: "bullets",
					items: [
						"Executive Hub rollout 105 succeeded.",
						"All 60 Work cards, 32 Decisions and employee associations were preserved.",
						"Existing permissions and partner tools remain unchanged.",
						"No reported plugin errors.",
						"Clean commit 8d936f2.",
					],
				},
				{
					kind: "p",
					text: "Organisation now operates independently of Work. The new dedicated agent tools remain disabled pending separate approval.",
				},
				{ kind: "next", text: "Next: #59 — Flexible employee identities and roles." },
			],
		},
	],

	decisions: [
		{
			id: "D-058",
			title: "Activate the independent Organisation tools",
			status: "approved",
			ownerId: "sage",
			date: "Dec 29",
			summary: "Approved after rollout 105 and two independent upgrade and rollback rehearsals.",
			workId: 58,
		},
		{
			id: "D-104",
			title: "Keep the mobile pilot to three teams",
			status: "approved",
			ownerId: "tino",
			date: "Dec 29",
			summary: "Hold the wider rollout until reconnecting twice delivers only one message.",
			workId: 121,
		},
		{
			id: "D-121",
			title: "Hold the wider mobile rollout",
			status: "pending",
			ownerId: "sol",
			date: "Dec 29",
			summary: "Keep the pilot to three teams until the duplicate-send fix is verified on a slow connection.",
			workId: 121,
		},
		{
			id: "D-118",
			title: "Release 2.4 only after workspace isolation is verified",
			status: "pending",
			ownerId: "onyx",
			date: "Dec 29",
			summary: "A delayed search response must not return results from the previous workspace.",
			workId: 118,
		},
		{
			id: "D-122",
			title: "Approve the workspace switcher design",
			status: "pending",
			ownerId: "nova",
			date: "Dec 29",
			summary: "Luma will check that drafts stay with their workspace before the change leaves Review.",
			workId: 122,
		},
		{
			id: "D-059",
			title: "Flexible employee identities and roles",
			status: "pending",
			ownerId: "sage",
			date: "Dec 29",
			summary: "Next after #58: let one agent hold roles in more than one team without sharing a session.",
			workId: 59,
		},
		{
			id: "D-125",
			title: "Put agent handoffs on the org chart",
			status: "approved",
			ownerId: "vale",
			date: "Dec 28",
			summary: "Go ahead for 2.4; patterns highlight their collaborators and step labels.",
			workId: 125,
		},
		{
			id: "D-114",
			title: "Fold departments to their lead and pattern",
			status: "approved",
			ownerId: "kite",
			date: "Dec 28",
			summary: "Compact department views shipped in 2.4.",
			workId: 114,
		},
		{
			id: "D-115",
			title: "Keep approval notices after restart",
			status: "approved",
			ownerId: "rune",
			date: "Dec 28",
			summary: "Verified in Review; the notice survives a restart and resolves once.",
			workId: 115,
		},
		{
			id: "D-113",
			title: "Reduce motion for active agent indicators",
			status: "approved",
			ownerId: "nova",
			date: "Dec 28",
			summary: "Activity dots stay static under prefers-reduced-motion.",
			workId: 113,
		},
		{
			id: "D-120",
			title: "Version the session event API",
			status: "pending",
			ownerId: "pico",
			date: "Dec 28",
			summary: "Add a version to every event so older clients can ignore unknown fields safely.",
			workId: 120,
		},
	],

	inbox: [
		{
			id: "in-1",
			kind: "approval",
			fromId: "onyx",
			text: "Workspace isolation review is ready. Check the fix before release.",
			time: "10:42",
			workId: 118,
		},
		{
			id: "in-2",
			kind: "update",
			fromId: "sage",
			text: "#58 activation approved. Rollout 105 is live; all records and permissions were preserved.",
			time: "10:20",
		},
		{
			id: "in-3",
			kind: "approval",
			fromId: "sol",
			text: "Mobile sync fix is ready for a decision on the wider pilot.",
			time: "10:06",
			workId: 121,
		},
		{
			id: "in-4",
			kind: "update",
			fromId: "luma",
			text: "Requested a second check of the mobile sync fix on a slow connection.",
			time: "09:58",
			workId: 121,
		},
		{
			id: "in-5",
			kind: "update",
			fromId: "iris",
			text: "Council reviewed the 2.4 scope; three items moved to Proposed.",
			time: "09:30",
		},
		{
			id: "in-6",
			kind: "update",
			fromId: "atlas",
			text: "Maker-checker queue has one item waiting on Luma.",
			time: "09:12",
		},
	],
};

/**
 * Returns the document with one pending decision's status changed. Pure, so the server can test
 * it. Unknown decisions and decisions that already have an outcome are refused.
 */
export function withDecision(data: HubData, id: string, status: DecisionStatus): HubData {
	const current = data.decisions.find((decision) => decision.id === id);
	if (current === undefined) throw new Error(`No decision ${id}.`);
	if (current.status !== "pending") throw new Error(`Decision ${id} is already ${current.status}.`);
	if (status === "pending") throw new Error("A decision's outcome must be approved or declined.");
	const decisions = data.decisions.map((decision) => (decision.id === id ? { ...decision, status } : decision));
	return { ...data, decisions };
}

const COLLECTIONS = [
	"departments",
	"teams",
	"employees",
	"patternMembers",
	"workItems",
	"activities",
	"messages",
	"decisions",
	"inbox",
] as const;

/** Reads a stored document and checks the shape every screen depends on. Throws a readable message. */
export function parseHubData(raw: string): HubData {
	let value: unknown;
	try {
		value = JSON.parse(raw);
	} catch {
		throw new Error("The hub's document is not valid JSON.");
	}
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		throw new Error("The hub's document is not an object.");
	}
	const record = value as Record<string, unknown>;
	for (const key of COLLECTIONS) {
		if (!Array.isArray(record[key])) throw new Error(`The hub's document is missing ${key}.`);
	}
	if (typeof record.company !== "string" || typeof record.release !== "string") {
		throw new Error("The hub's document is missing the company details.");
	}
	if (!Array.isArray(record.attentionIds)) throw new Error("The hub's document is missing attentionIds.");
	if (
		!(record.attentionIds as unknown[]).every(
			(id) => typeof id === "number" || (typeof id === "string" && id.length > 0),
		)
	) {
		throw new Error("The hub's attentionIds are not work item ids.");
	}
	if (record.ceoId !== undefined && typeof record.ceoId !== "string")
		throw new Error("The hub's ceoId is not a name.");
	if (record.chiefId !== undefined && typeof record.chiefId !== "string") {
		throw new Error("The hub's chiefId is not a name.");
	}
	if (record.assistant !== undefined) checkAssistant(record.assistant);
	if (record.ledger !== undefined) checkLedger(record.ledger);
	if (record.workDetailLabel !== undefined && typeof record.workDetailLabel !== "string") {
		throw new Error("The hub's workDetailLabel is not readable.");
	}
	if (!isRecord(record.briefing) || typeof record.briefing.text !== "string") {
		throw new Error("The hub's document is missing the briefing.");
	}
	checkCollection(
		"department",
		record.departments as unknown[],
		(item) =>
			hasStrings(item, ["id", "name", "leadId", "patternName"]) && PATTERN_KINDS.includes(String(item.patternKind)),
	);
	checkCollection("team", record.teams as unknown[], (item) => hasStrings(item, ["id", "departmentId", "name"]));
	checkCollection(
		"employee",
		record.employees as unknown[],
		(item) =>
			hasStrings(item, ["id", "name", "initials", "role", "departmentId"]) &&
			(item.teamId === null || typeof item.teamId === "string") &&
			HUB_STATUSES.includes(String(item.status)),
	);
	checkCollection("pattern member", record.patternMembers as unknown[], (item) =>
		hasStrings(item, ["departmentId", "employeeId", "label"]),
	);
	checkCollection(
		"work item",
		record.workItems as unknown[],
		(item) =>
			((typeof item.id === "number" && Number.isFinite(item.id)) ||
				(typeof item.id === "string" && item.id.length > 0)) &&
			WORK_TYPES.includes(String(item.type)) &&
			WORK_STATUSES.includes(String(item.status)) &&
			hasStrings(item, ["title", "assigneeId", "area", "description", "acceptance"]),
	);
	checkCollection("activity", record.activities as unknown[], (item) => hasStrings(item, ["time", "text"]));
	checkCollection(
		"message",
		record.messages as unknown[],
		(item) => hasStrings(item, ["id", "from"]) && Array.isArray(item.blocks) && item.blocks.every(readableBlock),
	);
	checkCollection(
		"decision",
		record.decisions as unknown[],
		(item) =>
			hasStrings(item, ["id", "title", "ownerId", "date", "summary"]) &&
			DECISION_STATUSES.includes(String(item.status)),
	);
	checkCollection(
		"inbox item",
		record.inbox as unknown[],
		(item) => hasStrings(item, ["id", "fromId", "text", "time"]) && INBOX_KINDS.includes(String(item.kind)),
	);
	return value as HubData;
}

const HUB_STATUSES: readonly string[] = ["working", "review", "idle"];
const WORK_STATUSES: readonly string[] = ["backlog", "proposed", "progress", "review", "done"];
const WORK_TYPES: readonly string[] = ["feature", "bug", "fix", "task"];
const DECISION_STATUSES: readonly string[] = ["pending", "approved", "declined"];
const INBOX_KINDS: readonly string[] = ["approval", "update"];
const PATTERN_KINDS: readonly string[] = ["council", "maker-checker", "pipeline", "orchestrator-worker", "direct"];

/** The optional assistant block: each field, when present, has the right type. */
function checkAssistant(value: unknown): void {
	if (!isRecord(value)) throw new Error("The hub's assistant details are not readable.");
	for (const key of ["name", "tool", "note"]) {
		if (value[key] !== undefined && typeof value[key] !== "string") {
			throw new Error(`The hub's assistant ${key} is not readable.`);
		}
	}
	for (const key of ["linkLabel", "linkHref", "state", "model", "spend"]) {
		if (value[key] !== undefined && value[key] !== null && typeof value[key] !== "string") {
			throw new Error(`The hub's assistant ${key} is not readable.`);
		}
	}
}

/** The optional cost ledger: window, totals and every row must be readable before rendering. */
function checkLedger(value: unknown): void {
	if (!isRecord(value)) throw new Error("The hub's ledger is not readable.");
	if (typeof value.window !== "string") throw new Error("The hub's ledger has no window.");
	for (const key of ["tokens", "runs", "ms", "profiles"]) {
		const count = value[key];
		if (typeof count !== "number" || !Number.isFinite(count) || count < 0) {
			throw new Error(`The hub's ledger ${key} is not a count.`);
		}
	}
	if (!Array.isArray(value.rows)) throw new Error("The hub's ledger has no rows.");
	checkCollection(
		"ledger row",
		value.rows,
		(item) =>
			hasStrings(item, ["name", "profile"]) &&
			["runs", "tokens", "ms"].every((key) => {
				const count = item[key];
				return typeof count === "number" && Number.isFinite(count) && count >= 0;
			}) &&
			(item.delta === undefined || item.delta === null || typeof item.delta === "string"),
	);
	if (value.evals !== undefined) {
		if (!Array.isArray(value.evals)) throw new Error("The hub's ledger evals are not readable.");
		checkCollection(
			"ledger eval",
			value.evals,
			(item) =>
				hasStrings(item, ["routine"]) &&
				typeof item.passed === "number" &&
				typeof item.total === "number" &&
				(item.checked === undefined || typeof item.checked === "string") &&
				(item.prompt === undefined || typeof item.prompt === "string"),
		);
	}
}

/** One message block: each kind has its own fields, checked here so rendering cannot throw on it. */
function readableBlock(block: unknown): boolean {
	if (!isRecord(block)) return false;
	if (block.kind === "p" || block.kind === "next") return typeof block.text === "string";
	if (block.kind === "rec") return typeof block.label === "string" && typeof block.text === "string";
	if (block.kind === "bullets") {
		return Array.isArray(block.items) && block.items.every((line) => typeof line === "string");
	}
	return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasStrings(item: Record<string, unknown>, keys: readonly string[]): boolean {
	return keys.every((key) => typeof item[key] === "string");
}

function checkCollection(
	name: string,
	items: readonly unknown[],
	ok: (item: Record<string, unknown>) => boolean,
): void {
	if (!items.every((item) => isRecord(item) && ok(item))) {
		throw new Error(`The hub's document has a ${name} entry that is not readable.`);
	}
}
