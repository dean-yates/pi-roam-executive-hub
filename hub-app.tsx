// The full-screen Executive Hub app: it hides Pi's chrome only once the hub is ready, finds the
// seeded hub thing and draws the same hub the thing's own view draws. Open it from the Home tile,
// Switch app or the address `/?app=dean.executive-hub.hub`. A missing or unreadable hub shows a
// short message with Pi's chrome (and a link home) rather than a blank page with no way out.
import { idOf, PI_WORKSPACE } from "@earendil-works/pi-roam/v1";
import { type AppProps, useThing, useThings } from "@earendil-works/pi-roam/v1/web";
import { useChrome } from "@earendil-works/pi-roam/v1/web/chrome";
import type { ComponentProps } from "react";
import { HubKind } from "./contract.ts";
import { parseHubData } from "./data.ts";
import styles from "./hub.module.css";
import { HubScreen } from "./hub-view.tsx";

type HubHeld = ComponentProps<typeof HubScreen>["held"];

export function HubAppView(_props: AppProps<undefined>) {
	const listed = useThings(PI_WORKSPACE, { kind: HubKind, from: "here" });
	const hubId = listed.kind === "ready" ? listed.rows.map((row) => idOf(HubKind, row)).find(Boolean) : undefined;
	const hold = useThing(HubKind, PI_WORKSPACE, hubId, ["data"]);

	if (listed.kind === "failed") return <AppProblem text={listed.error} />;
	if (listed.kind === "unavailable") return <AppProblem text="This Pi has no Executive Hub you can open." />;
	if (listed.kind === "ready" && hubId === undefined) {
		return (
			<AppProblem text="The Executive Hub thing is not here yet. Give the plugin a moment and reload; if it stays missing, reinstall the plugin." />
		);
	}
	if (hold.kind === "failed") return <AppProblem text={hold.error} />;
	if (hold.kind === "unavailable") return <AppProblem text="This Executive Hub is not available to you." />;
	if (hold.kind !== "ready") return null;
	// Read the document before hiding Pi's chrome, so an unreadable one still gets the way home.
	try {
		parseHubData(hold.held.data.data);
	} catch (error) {
		return (
			<AppProblem
				text={`The Executive Hub document is not readable: ${
					error instanceof Error ? error.message : "unknown problem"
				} Reinstall the plugin to restore the demo seed.`}
			/>
		);
	}
	return <HubReady held={hold.held} />;
}

/** Hides Pi's chrome while the hub draws; mounted only once the hub's document is ready. */
function HubReady({ held }: { readonly held: HubHeld }) {
	useChrome(false);
	return <HubScreen held={held} />;
}

/** Shown with Pi's chrome when the hub cannot draw, so there is a way home. */
function AppProblem({ text }: { readonly text: string }) {
	useChrome(true);
	return (
		<output className={styles.appProblem}>
			<span className={styles.appEyebrow}>EXECUTIVE HUB</span>
			<span className={styles.appText}>{text}</span>
			<span className={styles.appLink}>
				<a href="/">Back to Pi home</a>
			</span>
		</output>
	);
}
