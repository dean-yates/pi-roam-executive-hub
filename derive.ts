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
export const TYPE_LABELS: Record<WorkType, string> = { feature: "Feature", bug: "Bug", fix: "Fix" };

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

export function workTypeCounts(data: HubData): { feature: number; bug: number; fix: number } {
	const counts = { feature: 0, bug: 0, fix: 0 };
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
