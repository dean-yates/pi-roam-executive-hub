// Ask Sage: the pane beside every screen. The two messages are the demo's record of #58; the
// composer is deliberately not wired to a session, and says so when someone tries to send.
import type { RefObject } from "react";
import { useState } from "react";
import type { HubData, HubMessage } from "./data.ts";
import { identityOf } from "./derive.ts";
import styles from "./hub.module.css";
import { MicIcon } from "./icons.tsx";

export function SagePanel({
	data,
	onClose,
	onApprovals,
	modal = false,
	dialogRef,
}: {
	readonly data: HubData;
	readonly onClose: () => void;
	readonly onApprovals: () => void;
	/** Narrow screens show the pane as a fixed drawer: announce it as a dialog. */
	readonly modal?: boolean;
	/** Attached to the dialog when it is modal, so focus can move into and stay inside it. */
	readonly dialogRef?: RefObject<HTMLDivElement | null>;
}) {
	const [draft, setDraft] = useState("");
	const [sent, setSent] = useState(false);
	const { assistant } = identityOf(data);
	const askName = `Ask ${assistant.name}`;

	const body = (
		<>
			<div className={styles.sageHead}>
				<div className={styles.sageTitle}>
					<span className={styles.sparkle}>✦</span> {askName}
				</div>
				<button type="button" className={styles.sageClose} onClick={onClose} aria-label={`Close ${askName}`}>
					Close <span aria-hidden="true">×</span>
				</button>
			</div>

			<div className={styles.sageMeta}>
				{assistant.linkHref !== null && assistant.linkLabel !== null && (
					<a className={styles.sageLink} href={assistant.linkHref}>
						{assistant.linkLabel}
					</a>
				)}
				<div className={styles.sageMetaRow}>
					<span className={styles.sageAgent}>
						{assistant.tool} · <b>{assistant.name}</b>
					</span>
					<button type="button" className={styles.sageApprovals} onClick={onApprovals}>
						Approvals
					</button>
				</div>
				{assistant.state !== null && <div className={styles.sageState}>{assistant.state}</div>}
			</div>

			<div className={styles.sageScroll}>
				{data.messages.map((message) => (
					<MessageCard key={message.id} message={message} />
				))}
			</div>

			<form
				className={styles.sageComposerWrap}
				onSubmit={(event) => {
					event.preventDefault();
					if (draft.trim().length > 0) setSent(true);
				}}
			>
				{sent && <output className={styles.sageNote}>{assistant.note}</output>}
				<div className={styles.sageComposer}>
					<button
						type="button"
						className={styles.sagePlus}
						aria-label="Attach a file (demo only)"
						title="Demo only: attachments are not connected"
						onClick={() => setSent(true)}
					>
						+
					</button>
					<input
						className={styles.sageInput}
						value={draft}
						onChange={(event) => {
							setDraft(event.target.value);
							setSent(false);
						}}
						placeholder={`Message ${assistant.name}...`}
						aria-label={`Message ${assistant.name}`}
					/>
					<span className={styles.sageWeek}>Wk 1%</span>
					<button
						type="button"
						className={styles.sageMic}
						aria-label="Dictate (demo only)"
						title="Demo only: dictation is not connected"
						onClick={() => setSent(true)}
					>
						<MicIcon />
					</button>
					<button
						type="submit"
						className={styles.sageSend}
						aria-label="Send"
						title="Send"
						disabled={draft.trim().length === 0}
					>
						↑
					</button>
				</div>
				<div className={styles.sageFoot}>
					{assistant.model !== null && (
						<span>
							<b className={styles.gpt}>{assistant.model}</b>
						</span>
					)}
					{assistant.spend !== null && <span className={styles.sageCost}>↗ {assistant.spend}</span>}
				</div>
			</form>
		</>
	);
	return modal ? (
		<div
			ref={dialogRef}
			className={styles.sagePanel}
			role="dialog"
			aria-modal="true"
			aria-label={askName}
			tabIndex={-1}
		>
			{body}
		</div>
	) : (
		<aside className={styles.sagePanel} aria-label={askName}>
			{body}
		</aside>
	);
}

function MessageCard({ message }: { readonly message: HubMessage }) {
	return (
		<article className={styles.sageMsg}>
			<div className={styles.sageMsgFrom}>{message.from}</div>
			{message.blocks.map((block) => {
				const key =
					block.kind === "bullets"
						? block.items.join("\u0000")
						: block.kind === "rec"
							? `${block.label}${block.text}`
							: block.text;
				if (block.kind === "p") {
					return (
						<p key={key} className={styles.sageP}>
							{block.text}
						</p>
					);
				}
				if (block.kind === "bullets") {
					return (
						<ul key={key} className={styles.sageUl}>
							{block.items.map((item) => (
								<li key={item}>{item}</li>
							))}
						</ul>
					);
				}
				if (block.kind === "rec") {
					return (
						<p key={key} className={styles.sageRec}>
							<strong>{block.label}</strong> {block.text}
						</p>
					);
				}
				return (
					<p key={key} className={styles.sageNext}>
						{block.text}
					</p>
				);
			})}
		</article>
	);
}
