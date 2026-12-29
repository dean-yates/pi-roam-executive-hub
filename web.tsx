// The Executive Hub on the page: its kind's title and icon, its one view, its full-screen app,
// its Home tile and its texts.
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { appView, GroupIcon, thingPage } from "@earendil-works/pi-roam/v1/web";
import { homePart } from "@earendil-works/pi-roam/v1/web/home";
import { HubApp, HubKind, HubView } from "./contract.ts";
import { HubTile } from "./home-tile.tsx";
import { HubAppView } from "./hub-app.tsx";
import { HUB_READ, HubScreen } from "./hub-view.tsx";
import { messages } from "./messages.ts";
import { executiveHubPlugin } from "./plugin.ts";

export default defineFacet((_host, self) => {
	thingPage(self, HubKind, {
		title: messages.message("kindTitle"),
		icon: GroupIcon,
		views: [{ id: HubView, title: messages.message("view"), area: "page", component: HubScreen, read: HUB_READ }],
	});
	appView(self, {
		id: HubApp,
		title: messages.message("kindTitle"),
		icon: GroupIcon,
		component: HubAppView,
		chrome: "app",
	});
	homePart(self, { slot: "tile", part: executiveHubPlugin.id("tile"), component: HubTile });
	self.contribute(Translations, messages.translations);
});
