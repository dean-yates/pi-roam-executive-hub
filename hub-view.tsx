// The Executive Hub's root: the top bar, the selected screen, and the Ask Sage pane beside it.
// Everything is read from the hub's one JSON document; deciding a decision writes through the
// kind's own method, so the value follows on every open page. The document is parsed in an outer
// component so a malformed value shows a message instead of throwing in render.
import { type ThingViewProps, useAction, useNarrowViewport } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useMemo, useState } from "react";
import type { HubKind } from "./contract.ts";
import { type HubData, parseHubData } from "./data.ts";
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
	const parsed = useMemo((): { readonly data: HubData } | { readonly problem: string } => {
		try {
			return { data: parseHubData(held.data.data) };
		} catch (error) {
			return { problem: error instanceof Error ? error.message : "The hub's document is not readable." };
		}
	}, [held.data.data]);

	if ("problem" in parsed) {
		return (
			<div className={styles.page} data-executive-hub>
				<div className={styles.problem} role="alert">
					<div className={styles.eyebrow}>EXECUTIVE HUB</div>
					<p>{parsed.problem}</p>
					<p className={styles.mutedSmall}>Reset the demo data from Things, or remove and reinstall the plugin.</p>
				</div>
			</div>
		);
	}
	return <HubLoaded held={held} data={parsed.data} />;
}

function HubLoaded({ held, data }: { readonly held: HubHeld; readonly data: HubData }) {
	const narrow = useNarrowViewport();
	const [tab, setTab] = useState<HubTab>("overview");
	const [workQuery, setWorkQuery] = useState("");
	const [sageOpen, setSageOpen] = useState(!narrow);
	const [pendingDecision, setPendingDecision] = useState<string | null>(null);
	const [resetting, setResetting] = useState(false);
	const [actionError, setActionError] = useState<string | null>(null);
	const action = useAction(held);
	const edit = held.can.edit;
	const manage = held.can.manage;
	const busy = pendingDecision !== null || resetting;

	// The Ask Sage pane becomes a drawer on narrow screens; Escape closes it.
	useEffect(() => {
		if (!sageOpen || !narrow) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") setSageOpen(false);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [sageOpen, narrow]);

	const decide = async (id: string, outcome: "approved" | "declined") => {
		if (edit === undefined || busy) return;
		setPendingDecision(id);
		setActionError(null);
		const result = await action.run((ctx) => edit.decide({ id, outcome }, ctx));
		setPendingDecision(null);
		if (result.kind === "failed") setActionError(result.error);
	};

	const goTab = (next: HubTab) => {
		setWorkQuery("");
		setTab(next);
	};

	const openWork = (query: string) => {
		setWorkQuery(query);
		setTab("work");
	};

	const openWorkId = (id: number) => {
		openWork(`#${id}`);
	};

	const resetDemo = async () => {
		if (manage === undefined || busy) return;
		setResetting(true);
		setActionError(null);
		const result = await action.run((ctx) => manage.reset(ctx));
		setResetting(false);
		if (result.kind === "failed") setActionError(result.error);
	};

	return (
		<div className={styles.page} data-executive-hub data-hub-tab={tab}>
			<TopBar tab={tab} onTab={goTab} sageOpen={sageOpen} onToggleSage={() => setSageOpen((open) => !open)} />
			<div className={styles.shell}>
				<div className={styles.main}>
					{actionError !== null && (
						<div className={styles.errorLine} role="alert">
							{actionError}
						</div>
					)}
					{tab === "overview" && <OverviewScreen data={data} onTab={goTab} onWorkId={openWorkId} />}
					{tab === "work" && <WorkScreen data={data} onTab={goTab} initialQuery={workQuery} />}
					{tab === "things" && (
						<ThingsScreen
							data={data}
							onTab={goTab}
							onReset={resetDemo}
							canReset={manage !== undefined}
							resetting={resetting}
							busy={busy}
						/>
					)}
					{tab === "decisions" && (
						<DecisionsScreen
							data={data}
							onTab={goTab}
							onDecide={decide}
							pendingDecision={pendingDecision}
							canDecide={edit !== undefined}
							busy={busy}
						/>
					)}
					{tab === "organisation" && (
						<OrganisationScreen data={data} onTab={goTab} onAssignments={(name) => openWork(name)} />
					)}
					{tab === "inbox" && <InboxScreen data={data} onTab={goTab} onWorkId={openWorkId} />}
				</div>
				{sageOpen && (
					<>
						{narrow && (
							<button
								type="button"
								className={styles.sageScrim}
								aria-label="Close Ask Sage"
								onClick={() => setSageOpen(false)}
							/>
						)}
						<SagePanel
							data={data}
							modal={narrow}
							onClose={() => setSageOpen(false)}
							onApprovals={() => goTab("decisions")}
						/>
					</>
				)}
			</div>
		</div>
	);
}
