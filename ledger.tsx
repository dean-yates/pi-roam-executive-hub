// Ledger: what the routines cost and how they are evaluated. Everything is read from the hub
// document's optional ledger block; a document without one says so instead of showing zeros.
import type { HubEvalRow, HubLedgerRow } from "./data.ts";
import styles from "./hub.module.css";
import { ScreenHead } from "./hub-chrome.tsx";
import type { ScreenBaseProps } from "./ui-types.ts";

/** 76400000 -> "76.4M". */
function fmtTokens(n: number): string {
	if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
	if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
	if (n >= 1e3) return `${Math.round(n / 1e3)}k`;
	return String(Math.round(n));
}

/** Milliseconds -> "8.9h" / "34m" / "17s". */
function fmtTime(ms: number): string {
	const seconds = ms / 1000;
	if (seconds >= 3600) return `${(seconds / 3600).toFixed(1)}h`;
	if (seconds >= 60) return `${Math.round(seconds / 60)}m`;
	return `${Math.round(seconds)}s`;
}

export function LedgerScreen({ data }: ScreenBaseProps) {
	const ledger = data.ledger;
	if (ledger === undefined) {
		return (
			<>
				<ScreenHead eyebrow={data.company.toUpperCase()} title="Ledger" />
				<p className={styles.ledgerEmpty}>
					This hub document has no cost ledger yet. A producer adds one as a <code>ledger</code> block in the hub
					document: the window, the totals, and one row per routine with its runs, tokens and time.
				</p>
			</>
		);
	}
	const top = Math.max(1, ...ledger.rows.map((row) => row.tokens));
	const evals = ledger.evals ?? [];

	return (
		<>
			<ScreenHead eyebrow={data.company.toUpperCase()} title="Ledger" />
			<div className={styles.sectionIntro}>
				<span>
					<b>{fmtTokens(ledger.tokens)}</b> tokens · <b>{fmtTime(ledger.ms)}</b> runtime · <b>{ledger.runs}</b>{" "}
					runs across <b>{ledger.profiles}</b> profiles
				</span>
				<span className={styles.mutedSmall}>{ledger.window}</span>
			</div>

			<div className={styles.ledgerPanel}>
				<table className={styles.ledgerTable}>
					<caption className={styles.srOnly}>Routine cost for the window, largest first</caption>
					<thead>
						<tr>
							<th scope="col" className={styles.ledgerRank}>
								#
							</th>
							<th scope="col">Routine</th>
							<th scope="col">Profile</th>
							<th scope="col" className={styles.num}>
								Runs
							</th>
							<th scope="col" className={styles.num}>
								Tokens
							</th>
							<th scope="col" className={styles.num}>
								Time
							</th>
							<th scope="col" className={styles.num}>
								Avg/run
							</th>
							<th scope="col" className={styles.num}>
								vs prior 7d
							</th>
						</tr>
					</thead>
					<tbody>
						{ledger.rows.map((row, index) => (
							<LedgerRow key={`${row.profile}:${row.name}`} row={row} rank={index + 1} top={top} />
						))}
					</tbody>
				</table>
			</div>
			<p className={styles.ledgerNote}>
				Tokens sum every model call inside a run — compare a routine with itself over time, not against another
				routine. A model change inside the window makes the delta not like-for-like.
			</p>

			<section className={styles.ledgerEvals} aria-labelledby="ledger-evals-title">
				<div className={styles.cardHead}>
					<h2 id="ledger-evals-title" className={styles.cardTitle}>
						Evals
					</h2>
					<span className={styles.mutedSmall}>contract checks over stored runs</span>
				</div>
				{evals.length === 0 ? (
					<p className={styles.mutedSmall}>No routine has an eval result in this ledger yet.</p>
				) : (
					<ul className={styles.ledgerEvalList}>
						{evals.map((item) => (
							<EvalRow key={item.routine} item={item} />
						))}
					</ul>
				)}
			</section>
		</>
	);
}

function LedgerRow({ row, rank, top }: { readonly row: HubLedgerRow; readonly rank: number; readonly top: number }) {
	const share = Math.max(2, Math.round((row.tokens / top) * 100));
	const avg = row.tokens / Math.max(1, row.runs);
	return (
		<tr data-ledger-row={row.name}>
			<td className={styles.ledgerRank}>{rank}</td>
			<td className={styles.ledgerName}>{row.name}</td>
			<td className={styles.ledgerProfile}>{row.profile}</td>
			<td className={styles.num}>{row.runs}</td>
			<td className={styles.num}>
				<span className={styles.ledgerTokens}>{fmtTokens(row.tokens)}</span>
				<span className={styles.ledgerBar} aria-hidden="true">
					<span style={{ width: `${share}%` }} />
				</span>
			</td>
			<td className={styles.num}>{fmtTime(row.ms)}</td>
			<td className={styles.num}>{fmtTokens(avg)}</td>
			<td className={styles.num}>{row.delta ?? "—"}</td>
		</tr>
	);
}

function EvalRow({ item }: { readonly item: HubEvalRow }) {
	return (
		<li className={styles.ledgerEvalRow} data-eval-row={item.routine}>
			<span className={styles.ledgerEvalName}>{item.routine}</span>
			<span className={styles.ledgerEvalScore}>
				{item.passed}/{item.total}
			</span>
			<span className={styles.mutedSmall}>
				contract{item.checked === undefined ? "" : ` · checked ${item.checked}`}
				{item.prompt === undefined ? "" : ` · prompt ${item.prompt}`}
			</span>
		</li>
	);
}
