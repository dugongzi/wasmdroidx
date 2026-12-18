// SPDX-License-Identifier: MIT
import { useState } from "react";
import { useAndroidUi } from "../../android-ui.ts";
import magiskIcon from "../../assets/magisk.svg?url";
import lsposedIcon from "../../assets/lsposed.png?url";
import jsxIcon from "../../assets/jsxposedx.png?url";

export function DeveloperShortcuts() {
	const ended = useAndroidUi((s) => s.ended);
	const saving = useAndroidUi((s) => s.saving);
	const launch = useAndroidUi((s) => s.openDeveloperApp);
	const busy = useAndroidUi((s) => s.developerBusy);
	const [opening, setOpening] = useState("");
	const [error, setError] = useState("");
	const apps = [["JsxposedX", jsxIcon], ["Magisk", magiskIcon], ["LSPosed", lsposedIcon]] as const;
	const ready = !ended && !saving && !busy && launch;
	async function open(app: typeof apps[number][0]) {
		if (!ready || opening) return;
		setOpening(app);
		setError("");
		try {
			await ready(app);
			document.getElementById("fb")?.focus({ preventScroll: true });
		} catch (e) {
			setError(e instanceof Error ? e.message : "无法打开 " + app);
		} finally {
			setOpening("");
		}
	}
	return (
		<>
			<div className="dev-apps">
				{apps.map(([name, icon]) => (
					<button type="button" key={name} disabled={!ready || !!opening} aria-busy={opening === name}
						title={"打开 " + name} aria-label={"打开 " + name} onClick={() => void open(name)}>
						<img src={icon} alt="" width={38} height={38} />
					</button>
				))}
			</div>
			{error && <button type="button" className="dock-error" onClick={() => setError("")} aria-live="polite">{error} ×</button>}
		</>
	);
}
