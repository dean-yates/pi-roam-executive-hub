// The full-screen Executive Hub app: it hides Pi's chrome while it draws, finds the seeded hub
// thing and draws the same hub the thing's own view draws. Open it from the Home tile, Switch app
// or the address `/?app=dean.executive-hub.hub`.
import { idOf, PI_WORKSPACE } from "@earendil-works/pi-roam/v1";
import { type AppProps, ErrorLine, useThing, useThings } from "@earendil-works/pi-roam/v1/web";
import { useChrome } from "@earendil-works/pi-roam/v1/web/chrome";
import { HubKind } from "./contract.ts";
import { HubScreen } from "./hub-view.tsx";

export function HubAppView(_props: AppProps<undefined>) {
	useChrome(false);

	const listed = useThings(PI_WORKSPACE, { kind: HubKind, from: "here" });
	const hubId = listed.kind === "ready" ? listed.rows.map((row) => idOf(HubKind, row)).find(Boolean) : undefined;
	const hold = useThing(HubKind, PI_WORKSPACE, hubId, ["data"]);

	if (listed.kind === "failed") return <ErrorLine text={listed.error} />;
	if (listed.kind === "unavailable") return <p>Executive Hub is not available.</p>;
	if (hold.kind === "failed") return <ErrorLine text={hold.error} />;
	if (hold.kind === "unavailable") return <p>Executive Hub is not available.</p>;
	if (hold.kind !== "ready") return null;
	return <HubScreen held={hold.held} />;
}
