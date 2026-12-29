// Work: the board of everything the company is changing, filtered by type or by a search over
// the title, area, id or assignee. Columns are the five states; cards read top-down by id.
import { useMemo, useState } from "react";
import type { HubWorkItem, WorkStatus, WorkType } from "./data.ts";
import { byId, TYPE_LABELS, WORK_LABELS, WORK_ORDER } from "./derive.ts";
import styles from "./hub.module.css";
import { ScreenHead } from "./hub-chrome.tsx";
import { SearchIcon } from "./icons.tsx";
import type { NavigableProps } from "./ui-types.ts";

type Filter = "all" | WorkType;

const COL_DOT: Record<WorkStatus, string> = {
	backlog: styles.colBacklog,
	proposed: styles.colProposed,
	progress: styles.colProgress,
	review: styles.colReview,
	done: styles.colDone,
};

const TYPE_TONE: Record<WorkType, string> = {
	feature: styles.typeFeature,
	bug: styles.typeBug,
	fix: styles.typeFix,
	task: styles.typeTask,
};

export function WorkScreen({ data, initialQuery = "" }: NavigableProps & { readonly initialQuery?: string }) {
	const [filter, setFilter] = useState<Filter>("all");
	const [query, setQuery] = useState(initialQuery);
	const people = useMemo(() => byId(data), [data]);
	// Only the types this board actually holds get a filter button (All always does).
	const filters: readonly Filter[] = [
		"all",
		...(Object.keys(TYPE_LABELS) as WorkType[]).filter((type) => data.workItems.some((item) => item.type === type)),
	];
	const activeFilter: Filter = filters.includes(filter) ? filter : "all";

	const items = useMemo(() => {
		const needle = query.trim().toLowerCase();
		return data.workItems.filter((item) => {
			if (activeFilter !== "all" && item.type !== activeFilter) return false;
			if (needle.length === 0) return true;
			const haystack = [
				item.title,
				item.area,
				`#${item.id}`,
				people.get(item.assigneeId)?.name ?? "",
				people.get(item.assigneeId)?.role ?? "",
			];
			return haystack.some((text) => text.toLowerCase().includes(needle));
		});
	}, [activeFilter, data.workItems, people, query]);

	const columns: Record<WorkStatus, HubWorkItem[]> = { backlog: [], proposed: [], progress: [], review: [], done: [] };
	for (const item of items) columns[item.status].push(item);

	return (
		<>
			<ScreenHead eyebrow={data.company.toUpperCase()} title="Work" />

			<div className={styles.workBar}>
				<div className={styles.workTopLeft}>
					<span className={styles.boardLabel}>Board</span>
					<span className={styles.boardCount}>
						{items.length} of {data.workItems.length}
					</span>
				</div>
				<div className={styles.workTools}>
					<label className={styles.searchBox}>
						<SearchIcon />
						<input
							type="search"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="Find task or agent"
							aria-label="Find task or agent"
						/>
					</label>
					<fieldset className={styles.filterGroup}>
						<legend className={styles.srOnly}>Filter by type</legend>
						{filters.map((item) => (
							<button
								key={item}
								type="button"
								className={item === activeFilter ? styles.filterActive : styles.filter}
								aria-pressed={item === activeFilter}
								onClick={() => setFilter(item)}
							>
								{item === "all" ? "All" : TYPE_LABELS[item]}
							</button>
						))}
					</fieldset>
				</div>
			</div>

			{items.length === 0 ? (
				<div className={styles.boardEmpty}>No task matches “{query}”. Try a title, an area or an agent’s name.</div>
			) : (
				<div className={styles.board}>
					{WORK_ORDER.map((status) => (
						<section key={status} className={styles.boardCol} aria-labelledby={`col-${status}`}>
							<header className={styles.boardColHead}>
								<span className={`${styles.colDot} ${COL_DOT[status]}`} aria-hidden="true" />
								<h2 id={`col-${status}`} className={styles.boardColName}>
									{WORK_LABELS[status]}
								</h2>
								<span className={styles.boardColCount}>{columns[status].length}</span>
							</header>
							<div className={styles.boardCards}>
								{columns[status].map((item) => (
									<WorkCard
										key={item.id}
										item={item}
										assignee={people.get(item.assigneeId)?.name ?? ""}
										detailLabel={data.workDetailLabel ?? "ACCEPTANCE CHECK"}
									/>
								))}
							</div>
						</section>
					))}
				</div>
			)}
		</>
	);
}

function WorkCard({
	item,
	assignee,
	detailLabel,
}: {
	readonly item: HubWorkItem;
	readonly assignee: string;
	readonly detailLabel: string;
}) {
	return (
		<details className={styles.workCard} data-work-id={item.id}>
			<summary className={styles.workSummary}>
				<span className={styles.workCardTop}>
					<span className={`${styles.workType} ${TYPE_TONE[item.type]}`}>{TYPE_LABELS[item.type]}</span>
					<span className={styles.workId}>#{item.id}</span>
				</span>
				<span className={styles.workTitle}>{item.title}</span>
				<span className={styles.workFoot}>
					<span>{assignee}</span>
					<span>{item.area}</span>
				</span>
			</summary>
			<div className={styles.workDetail}>
				<p>{item.description}</p>
				<div className={styles.workPopLabel}>{detailLabel}</div>
				<p>{item.acceptance}</p>
			</div>
		</details>
	);
}
