// The small drawn marks the hub uses. Everything else is a text glyph so it inherits the type.

export function BrandMark({ size = 18 }: { readonly size?: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
				<path d="M4 18 L11 5" />
				<path d="M9 19 L16 6" />
				<path d="M14 20 L21 7" />
			</g>
		</svg>
	);
}

export function MicIcon() {
	return (
		<svg width="12" height="13" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<rect x="5.8" y="1.6" width="4.4" height="8" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
			<path
				d="M3.4 8.2a4.6 4.6 0 0 0 9.2 0M8 12.8v2"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.3"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function SearchIcon() {
	return (
		<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<circle cx="7" cy="7" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
			<path d="M10.4 10.4 L14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
		</svg>
	);
}

export function MountainArt() {
	return (
		<svg
			className="hub-art"
			viewBox="0 0 1200 260"
			preserveAspectRatio="xMaxYMid slice"
			aria-hidden="true"
			focusable="false"
		>
			<defs>
				<linearGradient id="hub-sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#17141a" stopOpacity="0" />
					<stop offset="0.45" stopColor="#c0714a" stopOpacity="0.22" />
					<stop offset="1" stopColor="#6d3b2e" stopOpacity="0.08" />
				</linearGradient>
				<radialGradient id="hub-glow" cx="0.72" cy="0.28" r="0.46">
					<stop offset="0" stopColor="#f8c98f" stopOpacity="0.55" />
					<stop offset="0.45" stopColor="#e9915c" stopOpacity="0.18" />
					<stop offset="1" stopColor="#e9915c" stopOpacity="0" />
				</radialGradient>
			</defs>

			<rect x="0" y="0" width="1200" height="260" fill="url(#hub-sky)" />
			<rect x="0" y="0" width="1200" height="260" fill="url(#hub-glow)" />

			<g fill="none" stroke="#f1c792" opacity="0.16">
				<circle cx="835" cy="82" r="54" />
				<circle cx="835" cy="82" r="80" />
				<circle cx="835" cy="82" r="112" />
				<circle cx="835" cy="82" r="150" />
			</g>
			<circle cx="835" cy="82" r="31" fill="#f7d3a2" opacity="0.9" />

			{/* stars */}
			<g fill="#f3d7b1" opacity="0.35">
				<circle cx="410" cy="48" r="1.2" />
				<circle cx="520" cy="70" r="1" />
				<circle cx="640" cy="34" r="1.3" />
				<circle cx="960" cy="38" r="1.1" />
				<circle cx="1090" cy="60" r="1.2" />
				<circle cx="1180" cy="30" r="1" />
			</g>

			{/* ridgelines, back to front */}
			<path
				d="M0 190 L110 148 L190 170 L300 108 L380 152 L470 86 L560 150 L650 118 L760 176 L860 142 L960 186 L1070 126 L1200 178 L1200 260 L0 260 Z"
				fill="#51312c"
				opacity="0.62"
			/>
			<path
				d="M0 210 L90 176 L200 196 L310 142 L420 188 L520 152 L640 200 L760 166 L880 208 L1010 158 L1110 192 L1200 170 L1200 260 L0 260 Z"
				fill="#332221"
				opacity="0.9"
			/>
			<path
				d="M0 232 L140 208 L260 226 L380 196 L500 230 L640 204 L780 236 L920 206 L1060 232 L1200 210 L1200 260 L0 260 Z"
				fill="#1b1619"
			/>
			<path d="M0 250 L200 240 L420 250 L640 240 L880 252 L1100 242 L1200 248 L1200 260 L0 260 Z" fill="#0f1115" />

			{/* contour hints on the near ridge */}
			<g fill="none" stroke="#f0b98a" strokeWidth="1" opacity="0.09">
				<path d="M80 206 C 220 186, 300 204, 420 184" />
				<path d="M360 212 C 500 196, 620 220, 760 198" />
				<path d="M760 222 C 880 204, 1010 224, 1150 202" />
				<path d="M0 224 C 160 208, 280 232, 440 214" />
			</g>
		</svg>
	);
}
