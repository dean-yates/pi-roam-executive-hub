// Overview: the CEO's briefing, what needs attention now, the shape of work and what the
// departments are doing. Everything is read from the hub document; the only interaction is the
// hover card on an item that needs attention and links into the other screens.
import { useState } from "react";
import type { HubData, HubWorkItem } from "./data.ts";
import {
	byId,
	departmentOf,
	identityOf,
	membersOfDepartment,
	nameOf,
	statusCounts,
	TYPE_LABELS,
	WORK_LABELS,
	WORK_ORDER,
	workByStatus,
	workTypeCounts,
} from "./derive.ts";
import styles from "./hub.module.css";
import { ScreenHead } from "./hub-chrome.tsx";
import type { NavigableProps } from "./ui-types.ts";

export function OverviewScreen({
	data,
	onTab,
	onWorkId,
}: NavigableProps & { readonly onWorkId: (id: string | number) => void }) {
	const agents = byId(data);
	const executiveAgents = data.employees.filter(
		(employee) =>
			employee.human !== true && !data.departments.some((department) => department.id === employee.departmentId),
	);
	const counts = statusCounts(data);
	const attention = data.attentionIds.flatMap((id) => {
		const item = data.workItems.find((candidate) => candidate.id === id);
		return item === undefined ? [] : [item];
	});
	const snapshot = workByStatus(data);
	const typeCounts = workTypeCounts(data);
	const total = data.workItems.length;

	return (
		<>
			<ScreenHead eyebrow="COMPANY" title={data.company} />
			<Briefing data={data} onTab={onTab} />

			<div className={styles.overviewGrid}>
				<div className={styles.overviewCol}>
					<section className={styles.card} aria-labelledby="needs-attention-title">
						<div className={styles.cardHead}>
							<h2 id="needs-attention-title" className={styles.cardTitle}>
								Needs attention
							</h2>
							<button type="button" className={styles.cardLink} onClick={() => onTab("work")}>
								Open board →
							</button>
						</div>
						<ul className={styles.attentionList}>
							{attention.map((item) => (
								<AttentionRow key={item.id} data={data} item={item} onOpen={() => onWorkId(item.id)} />
							))}
						</ul>
					</section>

					<section className={styles.card} aria-labelledby="recent-activity-title">
						<div className={styles.cardHead}>
							<h2 id="recent-activity-title" className={styles.cardTitle}>
								Recent activity
							</h2>
							<button type="button" className={styles.cardLink} onClick={() => onTab("work")}>
								View tasks →
							</button>
						</div>
						<ul className={styles.activityList}>
							{data.activities.map((activity) => {
								const workId = activity.workId;
								return (
									<li key={`${activity.time}-${activity.text}`} className={styles.activityRow}>
										<span className={styles.activityTime}>{activity.time}</span>
										<span className={styles.activityText}>{activity.text}</span>
										{workId !== undefined && (
											<button
												type="button"
												className={styles.activityId}
												onClick={() => onWorkId(workId)}
												aria-label={`Open work item ${workId}`}
											>
												#{workId}
											</button>
										)}
									</li>
								);
							})}
						</ul>
					</section>
				</div>

				<div className={styles.overviewCol}>
					<section className={styles.card} aria-labelledby="work-snapshot-title">
						<div className={styles.cardHead}>
							<h2 id="work-snapshot-title" className={styles.cardTitle}>
								Work snapshot
							</h2>
							<button type="button" className={styles.cardLink} onClick={() => onTab("work")}>
								All {total} tasks →
							</button>
						</div>

						<div className={styles.snapshotBar} aria-hidden="true">
							{WORK_ORDER.map((status) => (
								<span
									key={status}
									className={styles[`bar_${status}`]}
									style={{ flexGrow: Math.max(snapshot[status].length, 1) }}
								/>
							))}
						</div>
						<div className={styles.snapshotCols}>
							{WORK_ORDER.map((status) => (
								<div key={status} className={styles.snapshotCol}>
									<div className={styles.snapshotCount}>{snapshot[status].length}</div>
									<div className={styles.snapshotLabel}>{WORK_LABELS[status]}</div>
								</div>
							))}
						</div>
						<div className={styles.snapshotTypes}>
							{typeCounts.feature} features <span aria-hidden="true">·</span> {typeCounts.bug} bugs{" "}
							<span aria-hidden="true">·</span> {typeCounts.fix} fixes
							{typeCounts.task > 0 && (
								<>
									{" "}
									<span aria-hidden="true">·</span> {typeCounts.task} tasks
								</>
							)}
						</div>

						<div className={styles.divider} />
						<div className={styles.reviewQueue}>
							<span className={styles.qaBadge}>QA</span>
							<div className={styles.reviewQueueText}>
								<div className={styles.reviewQueueTitle}>Review queue</div>
								<div className={styles.mutedSmall}>{data.reviewQueue}</div>
							</div>
							<button
								type="button"
								className={styles.arrowBtn}
								onClick={() => onTab("work")}
								aria-label="Open review queue"
							>
								→
							</button>
						</div>
					</section>

					<section className={styles.card} aria-labelledby="agent-activity-title">
						<div className={styles.cardHead}>
							<h2 id="agent-activity-title" className={styles.cardTitle}>
								Agent activity
							</h2>
							<button type="button" className={styles.cardLink} onClick={() => onTab("organisation")}>
								Org chart →
							</button>
						</div>
						<div className={styles.activityLegend}>
							<span className={styles.legendItem}>
								<span className={`${styles.dot} ${styles.dotWorking}`} aria-hidden="true" /> {counts.working}{" "}
								Working
							</span>
							<span className={styles.legendItem}>
								<span className={`${styles.dot} ${styles.dotReview}`} aria-hidden="true" /> {counts.review}{" "}
								Review
							</span>
							<span className={styles.legendItem}>
								<span className={`${styles.dot} ${styles.dotIdle}`} aria-hidden="true" /> {counts.idle} Idle
							</span>
						</div>

						<ul>
							{data.departments.map((department) => {
								const lead = agents.get(department.leadId);
								const members = membersOfDepartment(data, department.id);
								return (
									<li key={department.id} className={styles.deptActivityRow}>
										<div>
											<div className={styles.deptActivityName}>{department.name}</div>
											<div className={styles.deptActivityLead}>
												{lead?.name ?? department.leadId} · {department.patternName}
											</div>
										</div>
										<div className={styles.deptActivityRight}>
											<span className={styles.bricks} aria-hidden="true">
												{members.map((member) => (
													<span
														key={member.id}
														className={`${styles.brick} ${
															{
																working: styles.brickWorking,
																review: styles.brickReview,
																idle: styles.brickIdle,
															}[member.status]
														}`}
													/>
												))}
											</span>
											<span className={styles.deptActivityCount}>{members.length}</span>
										</div>
									</li>
								);
							})}
							{executiveAgents.length > 0 && (
								<li className={styles.deptActivityRow}>
									<div>
										<div className={styles.deptActivityName}>Executive office</div>
										<div className={styles.deptActivityLead}>
											{executiveAgents.map((member) => `${member.name} · ${member.role}`).join(" · ")}
										</div>
									</div>
									<div className={styles.deptActivityRight}>
										<span className={styles.bricks} aria-hidden="true">
											{executiveAgents.map((member) => (
												<span
													key={member.id}
													className={`${styles.brick} ${
														{
															working: styles.brickWorking,
															review: styles.brickReview,
															idle: styles.brickIdle,
														}[member.status]
													}`}
												/>
											))}
										</span>
										<span className={styles.deptActivityCount}>{executiveAgents.length}</span>
									</div>
								</li>
							)}
						</ul>
					</section>
				</div>
			</div>
		</>
	);
}

function Briefing({ data, onTab }: { readonly data: HubData; readonly onTab: NavigableProps["onTab"] }) {
	const { assistant } = identityOf(data);
	return (
		<div className={styles.briefing}>
			<span className={styles.sageSquare}>{assistant.name.slice(0, 2).toUpperCase()}</span>
			<div className={styles.briefingBody}>
				<div className={styles.briefingHead}>
					<span className={styles.briefingTitle}>Briefing from {assistant.name}</span>
					<span className={styles.releasePill}>{data.release}</span>
				</div>
				<p className={styles.briefingText}>{data.briefing.text}</p>
			</div>
			<button type="button" className={styles.briefingLink} onClick={() => onTab("decisions")}>
				{data.briefing.linkLabel}
			</button>
		</div>
	);
}

function AttentionRow({
	data,
	item,
	onOpen,
}: {
	readonly data: HubData;
	readonly item: HubWorkItem;
	readonly onOpen: () => void;
}) {
	const [shown, setShown] = useState(false);
	const assignee = byId(data).get(item.assigneeId);
	return (
		<li
			className={styles.attentionRow}
			data-work-id={item.id}
			onMouseEnter={() => setShown(true)}
			onMouseLeave={() => setShown(false)}
			onFocus={() => setShown(true)}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setShown(false);
			}}
		>
			<span className={styles.attentionBullet} aria-hidden="true" />
			<div className={styles.attentionBody}>
				<div className={styles.attentionTitle}>{item.title}</div>
				<div className={styles.attentionText}>{item.attention}</div>
				<div className={styles.attentionMeta}>
					{assignee?.name ?? nameOf(data, item.assigneeId)} · {WORK_LABELS[item.status]}
				</div>
			</div>
			<span className={styles.attentionId}>#{item.id}</span>
			<button
				type="button"
				className={styles.attentionHit}
				aria-label={`${item.title}: open on the work board`}
				aria-expanded={shown}
				aria-controls={`work-pop-${item.id}`}
				onClick={onOpen}
			/>
			{shown && (
				<div className={styles.workPop} id={`work-pop-${item.id}`}>
					<div className={styles.workPopHead}>
						<span className={styles.workPopMeta}>
							#{item.id} · {TYPE_LABELS[item.type]} · {item.area}
						</span>
						<span className={styles.workPopStatus}>{WORK_LABELS[item.status]}</span>
					</div>
					<div className={styles.workPopTitle}>{item.title}</div>
					<div className={styles.workPopMetaLine}>
						{assignee?.name ?? ""} · {assignee ? departmentOf(data, assignee) : ""}
					</div>
					<p className={styles.workPopText}>{item.description}</p>
					<div className={styles.workPopLabel}>ACCEPTANCE CHECK</div>
					<p className={styles.workPopText}>{item.acceptance}</p>
					<div className={styles.workPopFoot}>
						<span className={styles.mutedSmall}>Hover to read · click to open the board</span>
						<button type="button" className={styles.cardLink} onClick={onOpen}>
							Open →
						</button>
					</div>
				</div>
			)}
		</li>
	);
}
