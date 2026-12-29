// Decisions: what the company has decided and what is waiting for Tino. Pending decisions can be
// approved or declined here by someone with Edit; the write goes through the hub's own method.
import { useMemo } from "react";
import type { HubDecision } from "./data.ts";
import { byId } from "./derive.ts";
import styles from "./hub.module.css";
import { ScreenHead } from "./hub-chrome.tsx";
import type { WithDecide } from "./ui-types.ts";

const STATUS_LABEL = { pending: "Pending", approved: "Approved", declined: "Declined" } as const;

export function DecisionsScreen({ data, onDecide, pendingDecision, canDecide, busy }: WithDecide) {
	const people = useMemo(() => byId(data), [data]);
	const ordered = useMemo(() => {
		const pending = data.decisions.filter((decision) => decision.status === "pending");
		const decided = data.decisions.filter((decision) => decision.status !== "pending");
		return [...pending, ...decided];
	}, [data.decisions]);
	const waiting = ordered.filter((decision) => decision.status === "pending").length;

	return (
		<>
			<ScreenHead eyebrow={data.company.toUpperCase()} title="Decisions" />
			<div className={styles.sectionIntro}>
				<span>
					<b>{waiting}</b> waiting for a decision · <b>{data.decisions.length}</b> on record
				</span>
				<span className={styles.mutedSmall}>
					{canDecide ? "Your decision is written to the hub and follows on every screen." : "Read only."}
				</span>
			</div>
			<div className={styles.decGrid}>
				{ordered.map((decision) => (
					<DecisionCard
						key={decision.id}
						decision={decision}
						owner={people.get(decision.ownerId)?.name ?? decision.ownerId}
						onDecide={onDecide}
						pendingDecision={pendingDecision}
						canDecide={canDecide}
						busy={busy}
					/>
				))}
			</div>
		</>
	);
}

function DecisionCard({
	decision,
	owner,
	onDecide,
	pendingDecision,
	canDecide,
	busy,
}: {
	readonly decision: HubDecision;
	readonly owner: string;
	readonly onDecide: WithDecide["onDecide"];
	readonly pendingDecision: string | null;
	readonly canDecide: boolean;
	readonly busy: boolean;
}) {
	const statusClass = {
		pending: styles.decPending,
		approved: styles.decApproved,
		declined: styles.decDeclined,
	}[decision.status];
	return (
		<article className={styles.decCard} data-decision={decision.id}>
			<div className={styles.decTop}>
				<span className={styles.decId}>{decision.id}</span>
				<span className={`${styles.decStatus} ${statusClass}`}>{STATUS_LABEL[decision.status]}</span>
			</div>
			<h2 className={styles.decTitle}>{decision.title}</h2>
			<p className={styles.decSummary}>{decision.summary}</p>
			<div className={styles.decFoot}>
				<span className={styles.mutedSmall}>
					{owner} · {decision.date}
					{decision.workId !== undefined ? ` · #${decision.workId}` : ""}
				</span>
				{decision.status === "pending" && canDecide && (
					<span className={styles.decActions}>
						<button
							type="button"
							className={styles.approveBtn}
							disabled={busy}
							onClick={() => void onDecide(decision.id, "approved")}
						>
							{pendingDecision === decision.id ? "Saving…" : "Approve"}
						</button>
						<button
							type="button"
							className={styles.declineBtn}
							disabled={busy}
							onClick={() => void onDecide(decision.id, "declined")}
						>
							Decline
						</button>
					</span>
				)}
			</div>
		</article>
	);
}
