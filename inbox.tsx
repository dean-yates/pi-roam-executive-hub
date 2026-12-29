// Inbox: what Sage and the team have sent Tino, newest first. Approvals lead to Decisions.
import { useMemo } from "react";
import { byId } from "./derive.ts";
import styles from "./hub.module.css";
import { ScreenHead } from "./hub-chrome.tsx";
import type { NavigableProps } from "./ui-types.ts";

export function InboxScreen({ data, onTab }: NavigableProps) {
	const people = useMemo(() => byId(data), [data]);
	return (
		<>
			<ScreenHead eyebrow="PI-ROAM-ING" title="Inbox" />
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
							{item.workId !== undefined && (
								<button
									type="button"
									className={styles.inboxWork}
									onClick={() => (item.kind === "approval" ? onTab("decisions") : onTab("work"))}
								>
									#{item.workId} →
								</button>
							)}
						</li>
					);
				})}
			</ul>
		</>
	);
}
