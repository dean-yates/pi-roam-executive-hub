// The full-screen Executive Hub app: it hides Pi's chrome only once the hub is ready, finds the
// seeded hub thing and draws the same hub the thing's own view draws. Open it from the Home tile,
// Switch app or the address `/?app=dean.executive-hub.hub`. A missing or unreadable hub shows a
// short message with Pi's chrome (and a link home) rather than a blank page with no way out.
import { idOf, PI_WORKSPACE } from "@earendil-works/pi-roam/v1";
import { type AppProps, useThing, useThings } from "@earendil-works/pi-roam/v1/web";
import { useChrome } from "@earendil-works/pi-roam/v1/web/chrome";
import type { ComponentProps } from "react";
import { HubKind } from "./contract.ts";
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
			<div className={styles.eyebrow}>EXECUTIVE HUB</div>
			<p>{text}</p>
			<p>
				<a href="/">Back to Pi home</a>
			</p>
		</output>
	);
}
