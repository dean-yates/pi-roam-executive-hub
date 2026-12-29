// The four coordination patterns drawn as small flow diagrams, with the same people the org
// chart lists. Each diagram is self-contained SVG in a 320 x 118 box, so it spans its card.
import type { HubData, PatternKind } from "./data.ts";
import { nameOf, patternMembersOf } from "./derive.ts";
import styles from "./hub.module.css";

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
	// One marker per department: four diagrams on one page must not share an id.
	const arrowId = `hub-arrow-${departmentId}`;

	if (kind === "council") {
		const [nori, quill, vale] = members.map((member) => name(member.employeeId));
		return (
			<svg
				className={styles.patternSvg}
				viewBox="0 0 320 118"
				role="img"
				aria-label="Council: three advisers feed the lead"
			>
				<ArrowDefs id={arrowId} />
				<path className={styles.patLine} d="M50 30 V58 M160 30 V58 M270 30 V58 M50 58 H270" />
				<path className={styles.patArrow} markerEnd={`url(#${arrowId})`} d="M160 58 V82" />
				<PBox x={8} y={6} w={84} label={nori ?? "Nori"} tone="worker" />
				<PBox x={118} y={6} w={84} label={quill ?? "Quill"} tone="worker" />
				<PBox x={228} y={6} w={84} label={vale ?? "Vale"} tone="worker" />
				<PBox x={118} y={86} w={84} label={lead} tone="lead" />
			</svg>
		);
	}

	if (kind === "maker-checker") {
		const [maker, checker] = members.map((member) => name(member.employeeId));
		return (
			<svg
				className={styles.patternSvg}
				viewBox="0 0 320 118"
				role="img"
				aria-label="Maker-checker: the maker submits, the checker reviews, feedback returns"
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
				<PBox x={8} y={42} w={96} label={maker ?? "Maker"} tone="lead" />
				<PBox x={216} y={42} w={96} label={checker ?? "Checker"} tone="worker" />
			</svg>
		);
	}

	if (kind === "pipeline") {
		const [cloud, onyx, echo] = members.map((member) => name(member.employeeId));
		return (
			<svg
				className={styles.patternSvg}
				viewBox="0 0 320 118"
				role="img"
				aria-label="Pipeline: stage, check, verify"
			>
				<ArrowDefs id={arrowId} />
				<PBox x={4} y={30} w={90} label={cloud ?? "Cloud"} tone="worker" />
				<PBox x={115} y={30} w={90} label={onyx ?? "Onyx"} tone="lead" />
				<PBox x={226} y={30} w={90} label={echo ?? "Echo"} tone="worker" />
				<path className={styles.patArrow} markerEnd={`url(#${arrowId})`} d="M94 42 H112" />
				<path className={styles.patArrow} markerEnd={`url(#${arrowId})`} d="M205 42 H223" />
				<text x={49} y={76} textAnchor="middle" className={styles.patLabel}>
					Stage
				</text>
				<text x={160} y={76} textAnchor="middle" className={styles.patLabelAccent}>
					Check
				</text>
				<text x={271} y={76} textAnchor="middle" className={styles.patLabel}>
					Verify
				</text>
			</svg>
		);
	}

	const [finn, moss] = members.map((member) => name(member.employeeId));
	return (
		<svg
			className={styles.patternSvg}
			viewBox="0 0 320 118"
			role="img"
			aria-label="Orchestrator-worker: the lead hands work to two workers"
		>
			<ArrowDefs id={arrowId} />
			<PBox x={112} y={6} w={96} label="Orchestrator" tone="lead" />
			<path className={styles.patLine} d="M160 30 V56 M88 56 H232 M88 56 V82 M232 56 V82" />
			<path className={styles.patArrow} markerEnd={`url(#${arrowId})`} d="M88 78 V86" />
			<path className={styles.patArrow} markerEnd={`url(#${arrowId})`} d="M232 78 V86" />
			<PBox x={40} y={88} w={96} label={finn ?? "Finn"} tone="worker" />
			<PBox x={184} y={88} w={96} label={moss ?? "Moss"} tone="worker" />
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
				<path d="M0 0 L8 4 L0 8 Z" fill="#8c999b" />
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
