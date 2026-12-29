// Inbox: what Sage and the team have sent Tino, newest first. A work id opens that item on the
// board; the header link goes to the decisions.
import { useMemo } from "react";
import { byId } from "./derive.ts";
import styles from "./hub.module.css";
import { ScreenHead } from "./hub-chrome.tsx";
import type { NavigableProps } from "./ui-types.ts";

export function InboxScreen({
	data,
	onTab,
	onWorkId,
}: NavigableProps & { readonly onWorkId: (id: string | number) => void }) {
	const people = useMemo(() => byId(data), [data]);
	return (
		<>
			<ScreenHead eyebrow={data.company.toUpperCase()} title="Inbox" />
			<div className={styles.sectionIntro}>
				<span>
					<b>{data.inbox.length}</b> updates from Sage and the team
				</span>
				<button type="button" className={styles.cardLink} onClick={() => onTab("decisions")}>
					Open decisions →
				</button>
			</div>
			<ul className={styles.inboxList}>
				{data.inbox.map((item) => {
					const from = people.get(item.fromId);
					const workId = item.workId;
					return (
						<li key={item.id} className={styles.inboxRow}>
							<span className={styles.inboxAvatar}>{from?.initials ?? "?"}</span>
							<div className={styles.inboxBody}>
								<div className={styles.inboxTop}>
									<span className={styles.inboxFrom}>{from?.name ?? item.fromId}</span>
									<span className={item.kind === "approval" ? styles.inboxApproval : styles.inboxUpdate}>
										{item.kind === "approval" ? "Approval" : "Update"}
									</span>
									<span className={styles.inboxTime}>{item.time}</span>
								</div>
								<p className={styles.inboxText}>{item.text}</p>
							</div>
							{workId !== undefined && (
								<button
									type="button"
									className={styles.inboxWork}
									onClick={() => onWorkId(workId)}
									aria-label={`Open work item ${workId}`}
								>
									#{workId} →
								</button>
							)}
						</li>
					);
				})}
			</ul>
		</>
	);
}
