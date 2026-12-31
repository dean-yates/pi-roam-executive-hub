// The top bar every screen sits under, and the screen header with the mountain skyline.
import type { ReactNode } from "react";
import styles from "./hub.module.css";
import { BrandMark, MountainArt } from "./icons.tsx";
import type { HubTab } from "./ui-types.ts";

const TABS: readonly { readonly id: HubTab; readonly label: string }[] = [
	{ id: "overview", label: "Overview" },
	{ id: "work", label: "Work" },
	{ id: "ledger", label: "Ledger" },
	{ id: "things", label: "Things" },
	{ id: "decisions", label: "Decisions" },
	{ id: "organisation", label: "Organisation" },
	{ id: "inbox", label: "Inbox" },
];

export function TopBar({
	tab,
	onTab,
	sageOpen,
	onToggleSage,
	ceoName,
	assistantName,
}: {
	readonly tab: HubTab;
	readonly onTab: (tab: HubTab) => void;
	readonly sageOpen: boolean;
	readonly onToggleSage: () => void;
	readonly ceoName: string;
	readonly assistantName: string;
}) {
	return (
		<header className={styles.topBar}>
			<div className={styles.brand}>
				<BrandMark />
				<span className={styles.brandName}>Executive Hub</span>
			</div>
			<nav className={styles.tabs} aria-label="Hub sections">
				{TABS.map((item) => (
					<button
						key={item.id}
						type="button"
						className={item.id === tab ? styles.tabActive : styles.tab}
						aria-current={item.id === tab ? "page" : undefined}
						onClick={() => onTab(item.id)}
					>
						{item.label}
					</button>
				))}
			</nav>
			<div className={styles.topRight}>
				<button
					type="button"
					className={styles.sageToggle}
					onClick={onToggleSage}
					aria-pressed={sageOpen}
					data-ask-sage
				>
					<span className={styles.sparkle}>✦</span> Ask {assistantName}
				</button>
				<span className={styles.user}>{ceoName}</span>
				<a className={styles.backThings} href="/?app=pi.coding.app">
					Back to Things <span aria-hidden="true">×</span>
				</a>
			</div>
		</header>
	);
}

export function ScreenHead({
	eyebrow,
	title,
	children,
}: {
	readonly eyebrow: string;
	readonly title: string;
	readonly children?: ReactNode;
}) {
	return (
		<div className={styles.screenHead}>
			<div className={styles.art}>
				<MountainArt />
			</div>
			<div className={styles.screenHeadText}>
				<div className={styles.eyebrow}>{eyebrow}</div>
				<h1 className={styles.screenTitle}>{title}</h1>
				{children}
			</div>
		</div>
	);
}
