// Organisation: the company as a chart and as a directory. Departments carry a named
// coordination pattern with numbered steps; hovering a pattern lights its collaborators and
// writes each one's step on their row. A department header folds every other team away.
import { type Dispatch, type SetStateAction, useState } from "react";
import type { HubData, HubEmployee } from "./data.ts";
import {
	agentCount,
	byId,
	departmentCount,
	identityOf,
	membersOfDepartment,
	membersOfTeam,
	patternLabelOf,
	statusCounts,
	teamCount,
} from "./derive.ts";
import styles from "./hub.module.css";
import { ScreenHead } from "./hub-chrome.tsx";
import { SearchIcon } from "./icons.tsx";
import { PatternDiagram } from "./patterns.tsx";
import { StatusDot } from "./status.tsx";
import type { OrganisationProps } from "./ui-types.ts";

type OpenDepartment = "all" | string | null;

export function OrganisationScreen({ data, onAssignments }: OrganisationProps) {
	const [view, setView] = useState<"chart" | "directory">("chart");
	const [query, setQuery] = useState("");
	const [leadsOnly, setLeadsOnly] = useState(false);
	const [openDepartment, setOpenDepartment] = useState<OpenDepartment>("all");
	const [activePattern, setActivePattern] = useState<string | null>(null);
	const counts = statusCounts(data);
	const needle = query.trim().toLowerCase();
	const matches = (employee: HubEmployee) => matchesPerson(data, employee, needle);
	const humans = data.employees.filter((employee) => employee.human === true).length;

	const departmentHasMatch = (departmentId: string) =>
		needle.length === 0 || membersOfDepartment(data, departmentId).some(matches);

	const visibleDepartments = data.departments.filter((department) => departmentHasMatch(department.id));
	// The connector's prongs line up with however many department columns are showing.
	const busCount = visibleDepartments.length;
	const busXs = Array.from({ length: busCount }, (_, index) => ((index + 0.5) / busCount) * 1200);
	const busPath =
		busCount === 0
			? ""
			: `M600 0 V10 ${busCount > 1 ? `M${busXs[0]} 10 H${busXs[busCount - 1]} ` : ""}${busXs
					.map((x) => `M${x} 10 V26`)
					.join(" ")}`;

	return (
		<>
			<ScreenHead eyebrow={data.company.toUpperCase()} title="Organisation">
				<div className={styles.orgBar}>
					<div className={styles.statLine}>
						<span>
							<b>{departmentCount(data)}</b> departments
						</span>
						<span>
							<b>{teamCount(data)}</b> teams
						</span>
						<span>
							<b>{agentCount(data)}</b> agents
						</span>
						<span>
							<b>{humans}</b> {humans === 1 ? "human" : "humans"}
						</span>
					</div>
					<div className={styles.orgTools}>
						<label className={styles.searchBox}>
							<SearchIcon />
							<input
								type="search"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder="Find agent or team"
								aria-label="Find agent or team"
							/>
						</label>
						<fieldset className={styles.segmented}>
							<legend className={styles.srOnly}>Organisation view</legend>
							<button
								type="button"
								className={view === "chart" ? styles.segOn : styles.segOff}
								aria-pressed={view === "chart"}
								onClick={() => setView("chart")}
							>
								Org chart
							</button>
							<button
								type="button"
								className={view === "directory" ? styles.segOn : styles.segOff}
								aria-pressed={view === "directory"}
								onClick={() => setView("directory")}
							>
								Directory
							</button>
						</fieldset>
					</div>
				</div>
			</ScreenHead>

			{view === "chart" ? (
				<>
					<div className={styles.orgLegendRow}>
						<div className={styles.legend}>
							<span className={styles.legendItem}>
								<span className={`${styles.dot} ${styles.dotWorking}`} aria-hidden="true" /> Working
							</span>
							<span className={styles.legendItem}>
								<span className={`${styles.dot} ${styles.dotReview}`} aria-hidden="true" /> Review
							</span>
							<span className={styles.legendItem}>
								<span className={`${styles.dot} ${styles.dotIdle}`} aria-hidden="true" /> Idle
							</span>
						</div>
						<div className={styles.orgLegendTools}>
							<button
								type="button"
								className={leadsOnly ? styles.chipOn : styles.chip}
								aria-pressed={leadsOnly}
								onClick={() => setLeadsOnly((value) => !value)}
							>
								Leads only
							</button>
							{openDepartment !== "all" && (
								<button type="button" className={styles.chip} onClick={() => setOpenDepartment("all")}>
									Expand all
								</button>
							)}
						</div>
					</div>

					<div className={styles.chart}>
						<div className={styles.execBlock}>
							<ExecCard person={identityOf(data).ceo} />
							<div className={styles.execStem} aria-hidden="true" />
							<ExecCard person={identityOf(data).chief} />
						</div>
						{busCount > 0 && (
							<div className={styles.bus} aria-hidden="true">
								<svg viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true" focusable="false">
									<path d={busPath} />
								</svg>
							</div>
						)}

						<div className={styles.deptGrid} data-dept-count={visibleDepartments.length}>
							{visibleDepartments.map((department) => (
								<DepartmentCard
									key={department.id}
									data={data}
									departmentId={department.id}
									openDepartment={openDepartment}
									setOpenDepartment={setOpenDepartment}
									activePattern={activePattern}
									setActivePattern={setActivePattern}
									leadsOnly={leadsOnly}
									query={needle}
									matches={matches}
									onAssignments={onAssignments}
								/>
							))}
						</div>
						{visibleDepartments.length === 0 && (
							<div className={styles.boardEmpty}>No agent or team matches “{query}”.</div>
						)}
					</div>

					<p className={styles.orgHint}>
						Select a pattern to highlight collaborators, a name for assignments or a department to collapse its
						teams.
					</p>
					<div className={styles.srOnly} aria-live="polite">
						{counts.working} working, {counts.review} in review, {counts.idle} idle
					</div>
				</>
			) : (
				<Directory data={data} query={needle} onAssignments={onAssignments} />
			)}
		</>
	);
}

function ExecCard({ person }: { readonly person: HubEmployee | undefined }) {
	if (person === undefined) return null;
	return (
		<div className={styles.execCard}>
			<span className={styles.execInitials}>{person.initials}</span>
			<div className={styles.execText}>
				<div className={styles.personName}>{person.name}</div>
				<div className={styles.personRole}>{person.role}</div>
			</div>
			<StatusDot status={person.status} />
		</div>
	);
}

function DepartmentCard({
	data,
	departmentId,
	openDepartment,
	setOpenDepartment,
	activePattern,
	setActivePattern,
	leadsOnly,
	query,
	matches,
	onAssignments,
}: {
	readonly data: HubData;
	readonly departmentId: string;
	readonly openDepartment: OpenDepartment;
	readonly setOpenDepartment: (value: OpenDepartment) => void;
	readonly activePattern: string | null;
	readonly setActivePattern: Dispatch<SetStateAction<string | null>>;
	readonly leadsOnly: boolean;
	readonly query: string;
	readonly matches: (employee: HubEmployee) => boolean;
	readonly onAssignments: (name: string) => void;
}) {
	const department = data.departments.find((item) => item.id === departmentId);
	if (department === undefined) return null;
	const people = byId(data);
	const lead = people.get(department.leadId);
	const members = membersOfDepartment(data, department.id);
	const teams = data.teams.filter((team) => team.departmentId === department.id);
	const isOpen = openDepartment === "all" || openDepartment === department.id;
	const searchOpen = query.length > 0;
	const showTeams = !leadsOnly && (isOpen || searchOpen);
	const patternOn = activePattern === department.id;
	const dimmed = activePattern !== null && activePattern !== department.id;
	const visibleTeams = teams
		.map((team) => ({ team, members: membersOfTeam(data, team.id).filter(matches) }))
		.filter(({ members: teamMembers }) => teamMembers.length > 0 || query.length === 0);
	const leadVisible = lead === undefined || query.length === 0 || matches(lead);

	return (
		<article
			className={[styles.dept, patternOn ? styles.deptActive : "", dimmed ? styles.deptDim : ""]
				.filter(Boolean)
				.join(" ")}
			data-department={department.id}
		>
			<button
				type="button"
				className={styles.deptHead}
				aria-expanded={isOpen}
				title={isOpen ? `Collapse ${department.name}` : `Show ${department.name}'s teams`}
				onClick={() => setOpenDepartment(openDepartment === department.id ? null : department.id)}
			>
				<span className={styles.deptName}>{department.name}</span>
				<span className={styles.deptHeadRight}>
					<span className={styles.deptCount}>{members.length}</span>
					<span className={styles.deptChevron} aria-hidden="true">
						{isOpen ? "−" : "+"}
					</span>
				</span>
			</button>

			{lead !== undefined && (
				<button
					type="button"
					className={styles.leadRow}
					style={{ display: leadVisible || query.length === 0 ? undefined : "none" }}
					aria-label={`${lead.name}: see assignments`}
					onClick={() => onAssignments(lead.name)}
				>
					<span className={styles.leadInitials}>{lead.initials}</span>
					<div className={styles.leadText}>
						<div className={styles.personName}>{lead.name}</div>
						<div className={styles.personRole}>{lead.role}</div>
					</div>
					<StatusDot status={lead.status} />
				</button>
			)}

			<button
				type="button"
				className={styles.patternBlock}
				aria-label={`${department.patternName} pattern: highlight collaborators`}
				aria-pressed={patternOn}
				onClick={() => setActivePattern(department.id)}
				onMouseEnter={() => setActivePattern(department.id)}
				onMouseLeave={() => setActivePattern((current) => (current === department.id ? null : current))}
				onFocus={() => setActivePattern(department.id)}
				onBlur={(event) => {
					if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
						setActivePattern((current) => (current === department.id ? null : current));
					}
				}}
			>
				<span className={styles.patternName}>{department.patternName}</span>
				<PatternDiagram kind={department.patternKind} data={data} departmentId={department.id} />
			</button>

			{showTeams &&
				visibleTeams.map(({ team, members: teamMembers }) => (
					<div key={team.id} className={styles.teamBlock}>
						<div className={styles.teamLabel}>{team.name}</div>
						{teamMembers.map((employee) => {
							const member =
								activePattern === null ? undefined : patternLabelOf(data, activePattern, employee.id);
							const inPattern = member !== undefined;
							const dimRow = activePattern !== null && !inPattern && activePattern !== department.id;
							return (
								<button
									type="button"
									key={employee.id}
									className={[styles.empRow, member ? styles.empRowOn : "", dimRow ? styles.empRowDim : ""]
										.filter(Boolean)
										.join(" ")}
									title={`${employee.name} · ${employee.role}`}
									aria-label={`${employee.name}: see assignments`}
									onClick={() => onAssignments(employee.name)}
								>
									<div className={styles.empText}>
										<div className={styles.personName}>{employee.name}</div>
										<div className={styles.personRole}>{employee.role}</div>
										{member !== undefined && (
											<div className={styles.empStep}>
												{member.step !== undefined ? `${member.step} · ` : ""}
												{member.label}
											</div>
										)}
									</div>
									<StatusDot status={employee.status} />
								</button>
							);
						})}
					</div>
				))}
		</article>
	);
}

/** One predicate for both views: a person matches on their name, role, team or department. */
function matchesPerson(data: HubData, employee: HubEmployee, needle: string): boolean {
	if (needle.length === 0) return true;
	const team = employee.teamId === null ? undefined : data.teams.find((item) => item.id === employee.teamId);
	const department = data.departments.find((item) => item.id === employee.departmentId);
	return [employee.name, employee.role, employee.departmentId, team?.name ?? "", department?.name ?? ""].some((text) =>
		text.toLowerCase().includes(needle),
	);
}

function Directory({
	data,
	query,
	onAssignments,
}: {
	readonly data: HubData;
	readonly query: string;
	readonly onAssignments: (name: string) => void;
}) {
	const rows = data.employees.filter((employee) => matchesPerson(data, employee, query));
	return (
		<div className={styles.directory}>
			{rows.length === 0 ? (
				<div className={styles.boardEmpty}>No one matches “{query}”.</div>
			) : (
				<ul>
					{rows.map((employee) => {
						const department = data.departments.find((item) => item.id === employee.departmentId);
						return (
							<li key={employee.id}>
								<button
									type="button"
									className={styles.directoryRow}
									data-person={employee.id}
									aria-label={`${employee.name}: see assignments`}
									onClick={() => onAssignments(employee.name)}
								>
									<span className={styles.directoryInitials}>{employee.initials}</span>
									<span className={styles.directoryName}>{employee.name}</span>
									<span className={styles.directoryRole}>{employee.role}</span>
									<span className={styles.directoryDept}>{department?.name ?? "Executive office"}</span>
									<span className={styles.directoryChevron} aria-hidden="true">
										›
									</span>
								</button>
							</li>
						);
					})}
				</ul>
			)}
		</div>
	);
}
