// Things: the register behind the hub — what the company is made of and how much of each there is.
import { useState } from "react";
import { agentCount, departmentCount, teamCount, workByStatus } from "./derive.ts";
import styles from "./hub.module.css";
import { ScreenHead } from "./hub-chrome.tsx";
import type { NavigableProps } from "./ui-types.ts";

export function ThingsScreen({
	data,
	onTab,
	onReset,
	onPublish,
	canReset,
	resetting,
	publishing,
	busy,
}: NavigableProps & {
	readonly onReset: () => void;
	readonly onPublish: (json: string) => Promise<boolean>;
	readonly canReset: boolean;
	readonly resetting: boolean;
	readonly publishing: boolean;
	readonly busy: boolean;
}) {
	const [confirming, setConfirming] = useState(false);
	const [docDraft, setDocDraft] = useState("");
	const [docNote, setDocNote] = useState<string | null>(null);

	const downloadDocument = () => {
		const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const anchor = document.createElement("a");
		anchor.href = url;
		anchor.download = "hub-document.json";
		anchor.click();
		URL.revokeObjectURL(url);
	};

	const publishDocument = async () => {
		setDocNote(null);
		const ok = await onPublish(docDraft);
		if (ok) {
			setDocDraft("");
			setDocNote("Published. Every screen now shows this document.");
		} else {
			setDocNote("That document was not accepted; the reason is shown above the screen.");
		}
	};
	const work = workByStatus(data);
	const openWork = work.backlog.length + work.proposed.length + work.progress.length + work.review.length;
	const pendingDecisions = data.decisions.filter((decision) => decision.status === "pending").length;
	const humans = data.employees.filter((employee) => employee.human === true).length;
	const tiles = [
		{
			id: "organisation",
			label: "Organisation",
			count: departmentCount(data),
			unit: "departments",
			detail: `${teamCount(data)} teams · ${agentCount(data)} agents · ${humans} ${humans === 1 ? "human" : "humans"}`,
			go: () => onTab("organisation"),
		},
		{
			id: "work",
			label: "Work",
			count: data.workItems.length,
			unit: "items",
			detail: `${openWork} open · ${work.done.length} done`,
			go: () => onTab("work"),
		},
		{
			id: "decisions",
			label: "Decisions",
			count: data.decisions.length,
			unit: "on record",
			detail: `${pendingDecisions} waiting for a decision`,
			go: () => onTab("decisions"),
		},
		{
			id: "inbox",
			label: "Inbox",
			count: data.inbox.length,
			unit: "updates",
			detail: `${data.inbox.filter((item) => item.kind === "approval").length} approvals`,
			go: () => onTab("inbox"),
		},
	];
	return (
		<>
			<ScreenHead eyebrow={data.company.toUpperCase()} title="Things" />
			<div className={styles.sectionIntro}>
				<span>
					Everything the hub keeps in one place: <b>{data.company}</b>
				</span>
				<span className={styles.mutedSmall}>One JSON document, read by every screen.</span>
			</div>
			<div className={styles.thingGrid}>
				{tiles.map((tile) => (
					<button key={tile.id} type="button" className={styles.thingTile} onClick={tile.go}>
						<div className={styles.thingTileTop}>
							<span className={styles.thingTileLabel}>{tile.label}</span>
							<span className={styles.thingTileGo} aria-hidden="true">
								→
							</span>
						</div>
						<div className={styles.thingTileNumber}>
							{tile.count} <span>{tile.unit}</span>
						</div>
						<div className={styles.thingTileDetail}>{tile.detail}</div>
					</button>
				))}
			</div>

			<section className={styles.card}>
				<div className={styles.cardHead}>
					<h2 className={styles.cardTitle}>Departments and teams</h2>
					<span className={styles.mutedSmall}>The shape of the company</span>
				</div>
				<div className={styles.thingDeptList}>
					{data.departments.map((department) => {
						const teams = data.teams.filter((team) => team.departmentId === department.id);
						return (
							<div key={department.id} className={styles.thingDeptRow}>
								<span className={styles.thingDeptName}>{department.name}</span>
								<span className={styles.thingDeptPattern}>{department.patternName}</span>
								<span className={styles.thingDeptTeams}>{teams.map((team) => team.name).join(" · ")}</span>
							</div>
						);
					})}
				</div>
			</section>

			{canReset && (
				<details className={styles.docPanel}>
					<summary className={styles.docSummary}>Hub document</summary>
					<p className={styles.mutedSmall}>
						Every screen reads this one JSON document. Download it, edit it, or generate it elsewhere and publish
						it here. The hub does not care where a document comes from.
					</p>
					<div className={styles.docTools}>
						<button type="button" className={styles.chip} onClick={downloadDocument}>
							Download current JSON
						</button>
					</div>
					<textarea
						className={styles.docTextarea}
						rows={5}
						value={docDraft}
						onChange={(event) => {
							setDocDraft(event.target.value);
							setDocNote(null);
						}}
						placeholder="Paste a hub document as JSON"
						aria-label="Hub document JSON"
						data-hub-import
					/>
					<div className={styles.docTools}>
						<button
							type="button"
							className={styles.chip}
							onClick={() => void publishDocument()}
							disabled={publishing || docDraft.trim().length === 0}
						>
							{publishing ? "Publishing…" : "Publish document"}
						</button>
						{docNote !== null && <output className={styles.mutedSmall}>{docNote}</output>}
					</div>
				</details>
			)}

			<div className={styles.resetRow}>
				<span>Demo data. Every name, work item and decision above is fictional.</span>
				{canReset && !confirming && (
					<button
						type="button"
						className={styles.chip}
						onClick={() => setConfirming(true)}
						disabled={resetting || busy}
					>
						{resetting ? "Resetting…" : "Reset demo data"}
					</button>
				)}
				{canReset && confirming && (
					<span className={styles.resetConfirm}>
						<span>This restores the seeded demo and discards every decision.</span>
						<button
							type="button"
							className={styles.chip}
							onClick={() => {
								setConfirming(false);
								onReset();
							}}
							disabled={resetting || busy}
						>
							{resetting ? "Resetting…" : "Confirm reset"}
						</button>
						<button
							type="button"
							className={styles.chip}
							onClick={() => setConfirming(false)}
							disabled={resetting}
						>
							Cancel
						</button>
					</span>
				)}
			</div>
		</>
	);
}
