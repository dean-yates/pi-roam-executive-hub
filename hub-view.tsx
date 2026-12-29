// The Executive Hub's root: the top bar, the selected screen, and the Ask Sage pane beside it.
// Everything is read from the hub's one JSON document; deciding a decision writes through the
// kind's own method, so the value follows on every open page.

import { type ThingViewProps, useAction } from "@earendil-works/pi-roam/v1/web";
import { useMemo, useState } from "react";
import type { HubKind } from "./contract.ts";
import type { HubData } from "./data.ts";
import { DecisionsScreen } from "./decisions.tsx";
import styles from "./hub.module.css";
import { TopBar } from "./hub-chrome.tsx";
import { InboxScreen } from "./inbox.tsx";
import { OrganisationScreen } from "./organisation.tsx";
import { OverviewScreen } from "./overview.tsx";
import { SagePanel } from "./sage-panel.tsx";
import { ThingsScreen } from "./things-screen.tsx";
import type { HubTab } from "./ui-types.ts";
import { WorkScreen } from "./work.tsx";

/** What the hub view reads of its thing: the one document. */
export const HUB_READ = ["data"] as const;

type HubHeld = ThingViewProps<typeof HubKind, typeof HUB_READ>["held"];

export function HubScreen({ held }: { readonly held: HubHeld }) {
	const data = useMemo(() => JSON.parse(held.data.data) as HubData, [held.data.data]);
	const [tab, setTab] = useState<HubTab>("overview");
	const [workQuery, setWorkQuery] = useState("");
	const [sageOpen, setSageOpen] = useState(true);
	const [pendingDecision, setPendingDecision] = useState<string | null>(null);
	const [resetting, setResetting] = useState(false);
	const [decisionError, setDecisionError] = useState<string | null>(null);
	const action = useAction(held);
	const edit = held.can.edit;

	const decide = async (id: string, outcome: "approved" | "declined") => {
		if (edit === undefined) return;
		setPendingDecision(id);
		setDecisionError(null);
		const result = await action.run((ctx) => edit.decide({ id, outcome }, ctx));
		setPendingDecision(null);
		if (result.kind === "failed") setDecisionError(result.error);
	};

	const goTab = (next: HubTab) => {
		setWorkQuery("");
		setTab(next);
	};

	const resetDemo = async () => {
		if (edit === undefined) return;
		setResetting(true);
		setDecisionError(null);
		const result = await action.run((ctx) => edit.reset(ctx));
		setResetting(false);
		if (result.kind === "failed") setDecisionError(result.error);
	};

	return (
		<div className={styles.page} data-executive-hub data-hub-tab={tab}>
			<TopBar tab={tab} onTab={goTab} sageOpen={sageOpen} onToggleSage={() => setSageOpen((open) => !open)} />
			<div className={styles.shell}>
				<main className={styles.main}>
					{decisionError !== null && (
						<div className={styles.errorLine} role="alert">
							{decisionError}
						</div>
					)}
					{tab === "overview" && <OverviewScreen data={data} onTab={goTab} />}
					{tab === "work" && <WorkScreen data={data} onTab={goTab} initialQuery={workQuery} />}
					{tab === "things" && (
						<ThingsScreen
							data={data}
							onTab={goTab}
							onReset={resetDemo}
							canReset={edit !== undefined}
							resetting={resetting}
						/>
					)}
					{tab === "decisions" && (
						<DecisionsScreen
							data={data}
							onTab={goTab}
							onDecide={decide}
							pendingDecision={pendingDecision}
							canDecide={edit !== undefined}
						/>
					)}
					{tab === "organisation" && (
						<OrganisationScreen
							data={data}
							onTab={goTab}
							onAssignments={(name) => {
								setWorkQuery(name);
								setTab("work");
							}}
						/>
					)}
					{tab === "inbox" && <InboxScreen data={data} onTab={goTab} />}
				</main>
				{sageOpen && (
					<SagePanel data={data} onClose={() => setSageOpen(false)} onApprovals={() => goTab("decisions")} />
				)}
			</div>
		</div>
	);
}
