// The Executive Hub's root: the top bar, the selected screen, and the Ask Sage pane beside it.
// Everything is read from the hub's one JSON document; deciding a decision writes through the
// kind's own method, so the value follows on every open page. The document is parsed in an outer
// component so a malformed value shows a message instead of throwing in render.
import { type ThingViewProps, useAction } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useMemo, useRef, useState } from "react";
import type { HubKind } from "./contract.ts";
import { type HubData, parseHubData } from "./data.ts";
import { DecisionsScreen } from "./decisions.tsx";
import { identityOf } from "./derive.ts";
import styles from "./hub.module.css";
import { TopBar } from "./hub-chrome.tsx";
import { InboxScreen } from "./inbox.tsx";
import { LedgerScreen } from "./ledger.tsx";
import { OrganisationScreen } from "./organisation.tsx";
import { OverviewScreen } from "./overview.tsx";
import { SagePanel } from "./sage-panel.tsx";
import { ThingsScreen } from "./things-screen.tsx";
import type { HubTab } from "./ui-types.ts";
import { WorkScreen } from "./work.tsx";

/** What the hub view reads of its thing: the one document. */
export const HUB_READ = ["data"] as const;

type HubHeld = ThingViewProps<typeof HubKind, typeof HUB_READ>["held"];

/** Matches the stylesheet's Ask Sage drawer breakpoint (max-width: 1080px). */
function useDrawerLayout(): boolean {
	const query = "(max-width: 1080px)";
	const [drawer, setDrawer] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
	useEffect(() => {
		const media = window.matchMedia(query);
		const onChange = () => setDrawer(media.matches);
		onChange();
		media.addEventListener("change", onChange);
		return () => media.removeEventListener("change", onChange);
	}, []);
	return drawer;
}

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
					<p className={styles.mutedSmall}>Remove and reinstall the plugin to restore the demo seed.</p>
					<p>
						<a className={styles.problemLink} href="/">
							Back to Pi home
						</a>
					</p>
				</div>
			</div>
		);
	}
	return <HubLoaded held={held} data={parsed.data} />;
}

function HubLoaded({ held, data }: { readonly held: HubHeld; readonly data: HubData }) {
	const drawer = useDrawerLayout();
	const [tab, setTab] = useState<HubTab>("overview");
	const [workQuery, setWorkQuery] = useState("");
	const [sageOpen, setSageOpen] = useState(!drawer);
	const [pendingDecision, setPendingDecision] = useState<string | null>(null);
	const [resetting, setResetting] = useState(false);
	const [publishing, setPublishing] = useState(false);
	const [actionError, setActionError] = useState<string | null>(null);
	const dialogRef = useRef<HTMLDivElement | null>(null);
	const mainRef = useRef<HTMLDivElement | null>(null);
	const action = useAction(held);
	const edit = held.can.edit;
	const manage = held.can.manage;
	const busy = pendingDecision !== null || resetting || publishing;
	const identity = identityOf(data);

	// At the drawer breakpoint Ask Sage is modal: focus moves into it, Tab stays inside it,
	// Escape closes it and focus returns to the control that opened it.
	useEffect(() => {
		if (!sageOpen || !drawer) return;
		const active = document.activeElement;
		const previous = active instanceof HTMLElement && active !== document.body ? active : null;
		const dialog = dialogRef.current;
		const focusables = (): HTMLElement[] =>
			dialog === null
				? []
				: [
						...dialog.querySelectorAll<HTMLElement>(
							"a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])",
						),
					].filter((element) => element.getClientRects().length > 0);
		(focusables()[0] ?? dialog)?.focus();
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setSageOpen(false);
				return;
			}
			if (event.key !== "Tab") return;
			const items = focusables();
			const first = items[0];
			const last = items[items.length - 1];
			if (first === undefined || last === undefined) {
				event.preventDefault();
				dialog?.focus();
				return;
			}
			const active = document.activeElement;
			if (event.shiftKey && (active === first || active === dialog)) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && active === last) {
				event.preventDefault();
				first.focus();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("keydown", onKey);
			// WebKit does not focus a button on a pointer click, so fall back to the toggle itself.
			(previous ?? document.querySelector<HTMLElement>("[data-ask-sage]"))?.focus();
		};
	}, [sageOpen, drawer]);

	// A new screen (or a new work filter) starts at its top, not where the last one was left.
	// biome-ignore lint/correctness/useExhaustiveDependencies: tab and workQuery are the triggers
	useEffect(() => {
		mainRef.current?.scrollTo(0, 0);
	}, [tab, workQuery]);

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

	const openWorkId = (id: string | number) => {
		openWork(`#${id}`);
	};

	/** Replaces the hub document with one someone handed in (validated by the kind's method). */
	const publishDocument = async (json: string): Promise<boolean> => {
		if (manage === undefined || busy) return false;
		setPublishing(true);
		setActionError(null);
		const result = await action.run((ctx) => manage.publish({ data: json }, ctx));
		setPublishing(false);
		if (result.kind === "failed") {
			setActionError(result.error);
			return false;
		}
		return true;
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
			<TopBar
				tab={tab}
				onTab={goTab}
				sageOpen={sageOpen}
				onToggleSage={() => setSageOpen((open) => !open)}
				ceoName={identity.ceo?.name ?? ""}
				assistantName={identity.assistant.name}
			/>
			<div className={styles.shell}>
				{/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable pane must be reachable by keyboard */}
				<section className={styles.main} ref={mainRef} tabIndex={0} aria-label="Hub content">
					{actionError !== null && (
						<div className={styles.errorLine} role="alert">
							{actionError}
						</div>
					)}
					{tab === "overview" && <OverviewScreen data={data} onTab={goTab} onWorkId={openWorkId} />}
					{tab === "work" && <WorkScreen key={workQuery} data={data} onTab={goTab} initialQuery={workQuery} />}
					{tab === "ledger" && <LedgerScreen data={data} />}
					{tab === "things" && (
						<ThingsScreen
							data={data}
							onTab={goTab}
							onReset={resetDemo}
							onPublish={publishDocument}
							canReset={manage !== undefined}
							resetting={resetting}
							publishing={publishing}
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
				</section>
				{sageOpen && (
					<>
						{drawer && (
							<button
								type="button"
								className={styles.sageScrim}
								tabIndex={-1}
								aria-label="Close Ask Sage"
								onClick={() => setSageOpen(false)}
							/>
						)}
						<SagePanel
							data={data}
							modal={drawer}
							dialogRef={dialogRef}
							onClose={() => setSageOpen(false)}
							onApprovals={() => goTab("decisions")}
						/>
					</>
				)}
			</div>
		</div>
	);
}
