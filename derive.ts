// Small pure helpers over the hub document: derived counts and lookups the screens share.
import type { HubData, HubEmployee, HubWorkItem, WorkStatus, WorkType } from "./data.ts";

export const WORK_ORDER: readonly WorkStatus[] = ["backlog", "proposed", "progress", "review", "done"];
export const WORK_LABELS: Record<WorkStatus, string> = {
	backlog: "Backlog",
	proposed: "Proposed",
	progress: "In progress",
	review: "Review",
	done: "Done",
};
export const TYPE_LABELS: Record<WorkType, string> = {
	feature: "Feature",
	bug: "Bug",
	fix: "Fix",
	task: "Task",
};

export interface HubIdentity {
	readonly ceo: HubEmployee | undefined;
	readonly chief: HubEmployee | undefined;
	readonly assistant: {
		readonly name: string;
		readonly tool: string;
		readonly linkLabel: string | null;
		readonly linkHref: string | null;
		readonly state: string | null;
		readonly model: string | null;
		readonly spend: string | null;
		readonly note: string;
	};
}

function optional(value: string | null | undefined, fallback: string | null): string | null {
	return value === undefined ? fallback : value;
}

/** The people and names the screens use: the document's identity, or the demo's defaults. */
export function identityOf(data: HubData): HubIdentity {
	const ceo =
		(data.ceoId === undefined ? undefined : data.employees.find((employee) => employee.id === data.ceoId)) ??
		data.employees.find((employee) => employee.human === true);
	const chief =
		(data.chiefId === undefined ? undefined : data.employees.find((employee) => employee.id === data.chiefId)) ??
		data.employees.find((employee) => employee.id === "sage") ??
		data.employees.find(
			(employee) =>
				employee.human !== true && !data.departments.some((department) => department.id === employee.departmentId),
		);
	const assistant = data.assistant ?? {};
	const name = assistant.name ?? "Sage";
	return {
		ceo,
		chief,
		assistant: {
			name,
			tool: assistant.tool ?? "Pi-Agent-Suite",
			linkLabel: optional(assistant.linkLabel, "Open in Coding ↗"),
			linkHref: optional(assistant.linkHref, "/?app=pi.coding.app"),
			state: optional(assistant.state, "Idle"),
			model: optional(assistant.model, "GPT-6.3 Astra med"),
			spend: optional(assistant.spend, "$152"),
			note: assistant.note ?? `This hub is not connected to a live ${name} session yet.`,
		},
	};
}

export function agentCount(data: HubData): number {
	return data.employees.filter((employee) => !employee.human).length;
}

export function teamCount(data: HubData): number {
	return data.teams.length;
}

export function departmentCount(data: HubData): number {
	return data.departments.length;
}

export function byId(data: HubData): Map<string, HubEmployee> {
	return new Map(data.employees.map((employee) => [employee.id, employee]));
}

export function nameOf(data: HubData, employeeId: string): string {
	return byId(data).get(employeeId)?.name ?? employeeId;
}

export function departmentOf(data: HubData, employee: HubEmployee): string {
	const department = data.departments.find((item) => item.id === employee.departmentId);
	return department?.name ?? "Executive office";
}

export function membersOfDepartment(data: HubData, departmentId: string): HubEmployee[] {
	return data.employees.filter((employee) => employee.departmentId === departmentId && !employee.human);
}

export function membersOfTeam(data: HubData, teamId: string): HubEmployee[] {
	return data.employees.filter((employee) => employee.teamId === teamId);
}

export function statusCounts(data: HubData): { working: number; review: number; idle: number } {
	const counts = { working: 0, review: 0, idle: 0 };
	for (const employee of data.employees) {
		if (employee.human) continue;
		counts[employee.status] += 1;
	}
	return counts;
}

export function workByStatus(data: HubData): Record<WorkStatus, HubWorkItem[]> {
	const result: Record<WorkStatus, HubWorkItem[]> = { backlog: [], proposed: [], progress: [], review: [], done: [] };
	for (const item of data.workItems) result[item.status].push(item);
	return result;
}

export function workTypeCounts(data: HubData): Record<WorkType, number> {
	const counts: Record<WorkType, number> = { feature: 0, bug: 0, fix: 0, task: 0 };
	for (const item of data.workItems) counts[item.type] += 1;
	return counts;
}

/** The members of a department's pattern, in step order. */
export function patternMembersOf(data: HubData, departmentId: string) {
	return data.patternMembers
		.filter((member) => member.departmentId === departmentId)
		.slice()
		.sort((a, b) => (a.step ?? 99) - (b.step ?? 99));
}

/** The pattern label for one employee in one department's pattern, if they take part in it. */
export function patternLabelOf(data: HubData, departmentId: string, employeeId: string) {
	return data.patternMembers.find(
		(member) => member.departmentId === departmentId && member.employeeId === employeeId,
	);
}
