// Props the hub's screens share.
import type { HubData } from "./data.ts";

export type HubTab = "overview" | "work" | "ledger" | "things" | "decisions" | "organisation" | "inbox";

export type DecideFn = (id: string, outcome: "approved" | "declined") => Promise<void> | void;

export interface ScreenBaseProps {
	readonly data: HubData;
}

export interface NavigableProps extends ScreenBaseProps {
	readonly onTab: (tab: HubTab) => void;
}

export interface WithDecide extends NavigableProps {
	readonly onDecide: DecideFn;
	readonly pendingDecision: string | null;
	readonly canDecide: boolean;
	/** Another write (a decision or a reset) is out: every action waits. */
	readonly busy: boolean;
}

export interface OrganisationProps extends NavigableProps {
	/** Open the Work board filtered to one agent's assignments. */
	readonly onAssignments: (name: string) => void;
}
