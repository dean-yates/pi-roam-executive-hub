// The coordination patterns drawn as small flow diagrams, with the same people the org chart
// lists. Each diagram is self-contained SVG in a 320 x 118 box. The drawings follow the members
// each department actually names, so a department with one worker or none still draws truthfully.
import type { HubData, PatternKind } from "./data.ts";
import { nameOf, patternMembersOf } from "./derive.ts";
import styles from "./hub.module.css";

const GAP = 14;

/** A row of boxes across the 320-wide box: width, start and centres for n labels. */
function row(n: number, maxWidth: number) {
	const count = Math.max(n, 1);
	const width = Math.min(maxWidth, (312 - GAP * (count - 1)) / count);
	const total = width * count + GAP * (count - 1);
	const start = (320 - total) / 2;
	return Array.from({ length: count }, (_, index) => ({
		x: start + index * (width + GAP),
		cx: start + index * (width + GAP) + width / 2,
		w: width,
	}));
}

export function PatternDiagram({
	kind,
	data,
	departmentId,
}: {
	readonly kind: PatternKind;
	readonly data: HubData;
	readonly departmentId: string;
}) {
	const members = patternMembersOf(data, departmentId);
	const name = (employeeId: string) => nameOf(data, employeeId);
	const department = data.departments.find((item) => item.id === departmentId);
	const lead = department === undefined ? "Lead" : name(department.leadId);
	// One marker per department: several diagrams on one page must not share an id.
	const arrowId = `hub-arrow-${departmentId}`;

	if (kind === "council") {
		const advisers = members.length === 0 ? [lead] : members.map((member) => name(member.employeeId));
		const boxes = row(advisers.length, 96);
		const first = boxes[0];
		const last = boxes[boxes.length - 1];
		return (
			<svg
				className={styles.patternSvg}
				viewBox="0 0 320 118"
				role="img"
				aria-label={`Council: ${advisers.join(", ")} advise ${lead}`}
			>
				<ArrowDefs id={arrowId} />
				{boxes.map((box, index) => (
					<path key={`stem-${advisers[index]}`} className={styles.patLine} d={`M${box.cx} 30 V58`} />
				))}
				{boxes.length > 1 && first !== undefined && last !== undefined && (
					<path className={styles.patLine} d={`M${first.cx} 58 H${last.cx}`} />
				)}
				<path className={styles.patArrow} markerEnd={`url(#${arrowId})`} d="M160 58 V82" />
				{boxes.map((box, index) => (
					<PBox
						key={`adviser-${advisers[index]}`}
						x={box.x}
						y={6}
						w={box.w}
						label={advisers[index] ?? ""}
						tone="worker"
					/>
				))}
				<PBox x={112} y={86} w={96} label={lead} tone="lead" />
			</svg>
		);
	}

	if (kind === "maker-checker") {
		const maker = members[0] === undefined ? lead : name(members[0].employeeId);
		const checker = members[1] === undefined ? lead : name(members[1].employeeId);
		return (
			<svg
				className={styles.patternSvg}
				viewBox="0 0 320 118"
				role="img"
				aria-label={`Maker-checker: ${maker} submits, ${checker} reviews, feedback returns`}
			>
				<ArrowDefs id={arrowId} />
				<text x={160} y={13} textAnchor="middle" className={styles.patLabel}>
					Submit
				</text>
				<path className={styles.patLine} d="M56 42 V20 H264 V38" />
				<path className={styles.patArrow} markerEnd={`url(#${arrowId})`} d="M264 32 V42" />
				<text x={160} y={61} textAnchor="middle" className={styles.patLabelAccent}>
					QA review
				</text>
				<path className={styles.patLine} d="M264 66 V98 H56 V72" />
				<path className={styles.patArrow} markerEnd={`url(#${arrowId})`} d="M56 82 V72" />
				<text x={160} y={114} textAnchor="middle" className={styles.patLabel}>
					Feedback
				</text>
				<PBox x={6} y={42} w={100} label={maker} tone="lead" />
				<PBox x={214} y={42} w={100} label={checker} tone="worker" />
			</svg>
		);
	}

	if (kind === "pipeline") {
		const stages = members.map((member) => ({ label: name(member.employeeId), caption: member.label }));
		const boxes = row(stages.length, 96);
		return (
			<svg
				className={styles.patternSvg}
				viewBox="0 0 320 118"
				role="img"
				aria-label={`Pipeline: ${stages.map((stage) => stage.label).join(" → ")}`}
			>
				<ArrowDefs id={arrowId} />
				{boxes.map((box, index) => (
					<PBox
						key={`stage-${stages[index]?.label ?? index}`}
						x={box.x}
						y={30}
						w={box.w}
						label={stages[index]?.label ?? ""}
						tone="worker"
					/>
				))}
				{boxes.slice(0, -1).map((box, index) => (
					<path
						key={`arrow-${stages[index]?.label ?? index}`}
						className={styles.patArrow}
						markerEnd={`url(#${arrowId})`}
						d={`M${box.x + box.w} 42 H${box.x + box.w + GAP - 2}`}
					/>
				))}
				{boxes.map((box, index) => (
					<text
						key={`caption-${stages[index]?.label ?? index}`}
						x={box.cx}
						y={76}
						textAnchor="middle"
						className={styles.patLabel}
					>
						{stages[index]?.caption ?? ""}
					</text>
				))}
			</svg>
		);
	}

	if (kind === "direct") {
		return (
			<svg
				className={styles.patternSvg}
				viewBox="0 0 320 118"
				role="img"
				aria-label={`Direct: ${lead} works as this department's only agent`}
			>
				<text x={160} y={34} textAnchor="middle" className={styles.patLabel}>
					Direct
				</text>
				<PBox x={100} y={46} w={120} label={lead} tone="lead" />
			</svg>
		);
	}

	// Orchestrator-worker: the lead (not listed in members) hands work to the members.
	const workers = members.map((member) => name(member.employeeId));
	const boxes = workers.length === 0 ? [] : row(workers.length, 96);
	const first = boxes[0];
	const last = boxes[boxes.length - 1];
	return (
		<svg
			className={styles.patternSvg}
			viewBox="0 0 320 118"
			role="img"
			aria-label={`Orchestrator-worker: ${lead} hands work to ${workers.join(", ") || "no one"}`}
		>
			<ArrowDefs id={arrowId} />
			<PBox x={112} y={6} w={96} label="Orchestrator" tone="lead" />
			{boxes.length > 0 && (
				<>
					<path
						className={styles.patLine}
						d={`M160 30 V56 ${boxes.length > 1 ? `M${first?.cx} 56 H${last?.cx}` : ""}`}
					/>
					{boxes.map((box, index) => (
						<path
							key={`arrow-${workers[index]}`}
							className={styles.patArrow}
							markerEnd={`url(#${arrowId})`}
							d={`M${box.cx} 52 V86`}
						/>
					))}
					{boxes.map((box, index) => (
						<PBox
							key={`worker-${workers[index]}`}
							x={box.x}
							y={88}
							w={box.w}
							label={workers[index] ?? ""}
							tone="worker"
						/>
					))}
				</>
			)}
		</svg>
	);
}

function ArrowDefs({ id }: { readonly id: string }) {
	return (
		<defs>
			<marker
				id={id}
				viewBox="0 0 8 8"
				refX="6.5"
				refY="4"
				markerWidth="5.5"
				markerHeight="5.5"
				orient="auto-start-reverse"
			>
				<path d="M0 0 L8 4 L0 8 Z" fill="var(--muted)" />
			</marker>
		</defs>
	);
}

function PBox({
	x,
	y,
	w,
	label,
	tone,
}: {
	readonly x: number;
	readonly y: number;
	readonly w: number;
	readonly label: string;
	readonly tone: "lead" | "worker";
}) {
	const h = 24;
	return (
		<g>
			<rect
				x={x}
				y={y}
				width={w}
				height={h}
				rx={4}
				className={tone === "lead" ? styles.patLead : styles.patWorker}
			/>
			<text x={x + w / 2} y={y + h / 2} textAnchor="middle" dominantBaseline="central" className={styles.patText}>
				{label}
			</text>
		</g>
	);
}
