// The Home tile for the Executive Hub app: a little org chart on the brand's pixel grid.
import { homePath } from "@earendil-works/pi-roam/v1/web";
import type { HomeTileProps, PixelGlyph } from "@earendil-works/pi-roam/v1/web/home";
import { useLayoutEffect } from "react";
import { HubApp } from "./contract.ts";

/** One seat at the top, two teams below: each cell its row, column and colour. */
const ORG_CHART: PixelGlyph = {
	columns: 5,
	cells: [
		[0, 2, "coral"],
		[1, 2, "coral"],
		[2, 0, "blue"],
		[2, 1, "blue"],
		[2, 3, "blue"],
		[2, 4, "blue"],
		[3, 0, "cyan"],
		[3, 4, "cyan"],
		[4, 0, "yellow"],
		[4, 4, "yellow"],
	],
};

/** Tells Home the tile before the page paints, and draws nothing itself. */
export function HubTile({ onTile }: HomeTileProps) {
	useLayoutEffect(() => {
		onTile({ title: "Executive Hub", glyph: ORG_CHART, path: homePath([], HubApp) });
	}, [onTile]);
	return null;
}
