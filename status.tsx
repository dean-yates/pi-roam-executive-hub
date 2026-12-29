// The three-state activity dot the org chart, directory and legend share.

import type { HubStatus } from "./data.ts";
import styles from "./hub.module.css";

export const STATUS_LABEL: Record<HubStatus, string> = {
	working: "Working",
	review: "Review",
	idle: "Idle",
};

export function StatusDot({ status, label }: { readonly status: HubStatus; readonly label?: boolean }) {
	const dot = { working: styles.dotWorking, review: styles.dotReview, idle: styles.dotIdle }[status];
	return (
		<span className={styles.status}>
			<span className={`${styles.dot} ${dot}`} aria-hidden="true" />
			{label === true && <span className={styles.statusLabel}>{STATUS_LABEL[status]}</span>}
			<span className={styles.srOnly}>{STATUS_LABEL[status]}</span>
		</span>
	);
}
