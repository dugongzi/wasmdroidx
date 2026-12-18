// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Aditya Salunkhe
// Android landing page, shared by the wide and stacked layouts.
import { useAndroidUi } from "../../android-ui.ts";
import { FOOT, HEADLINE, LOAD_FILE_HINT, LOAD_FILE_LABEL, REQS, downloadRow, howSteps, leadText, openRelease, otherSavesText } from "../../wasmdroid-text.ts";
import { UploadIcon } from "../icons.tsx";
import { FILE_EXT } from "../../wasmdroid-file.ts";
import { AndroidSwitch } from "./AndroidSwitch.tsx";
import { BrandRow } from "./BrandRow.tsx";
import { ResSwitch } from "./ResSwitch.tsx";

export function Landing() {
	const phase = useAndroidUi((s) => s.phase);
	const has1440 = useAndroidUi((s) => s.has1440);
	const download = useAndroidUi((s) => downloadRow(s.downloadTotal, s.kept));
	const canLoad = useAndroidUi((s) => s.canLoad && !s.loading);
	const loading = useAndroidUi((s) => s.loading);
	const loadNote = useAndroidUi((s) => s.loadNote);
	const asButton = useAndroidUi((s) => s.savedPhone === null && s.unreadableSave === null && (s.canLoad || s.loading));
	const loadRelease = useAndroidUi((s) => s.loadRelease);
	const android = useAndroidUi((s) => s.android);
	const freshNote = useAndroidUi((s) => s.freshNote);
	const otherSaves = useAndroidUi((s) => s.otherSaves);
	const screenRow = phase === "landing" && has1440 && (
		<div className="cc-set"><span className="cc-label">分辨率</span><ResSwitch />{freshNote && <p className="android-pop-note">{freshNote}</p>}</div>
	);
	const androidRow = (
		<div className="cc-set"><span className="cc-label">系统版本</span><AndroidSwitch />{otherSaves.length > 0 && <p className="android-pop-note">{otherSavesText(otherSaves)}</p>}</div>
	);
	return (
		<>
			<header className="android-landing-head">
				<BrandRow how />
				<h1 className="android-headline">{HEADLINE}</h1>
				<p className="android-lead">{leadText(android)}</p>
				<div className="android-save-slot">
					<div className="android-load-row">
						<button id="load-file" type="button" className={asButton ? "btn btn-sm" : "cc-link"} disabled={!canLoad} aria-busy={loading || undefined} aria-describedby={asButton ? "load-file-hint" : undefined}>
							{asButton && <UploadIcon size={16} />}{LOAD_FILE_LABEL}
						</button>
						{asButton && <p id="load-file-hint" className="android-load-hint">{LOAD_FILE_HINT}</p>}
					</div>
					<input id="loadfile" type="file" accept={FILE_EXT} hidden />
					{loadNote && <p role="alert" className="android-welcome-note">{loadNote}</p>}
					{loadRelease && <a id="load-release" className="cc-link" href={loadRelease.path}>{openRelease(loadRelease.id)}</a>}
				</div>
			</header>
			{/* The running phone's switches are in the panel's Phone card: one of each mounted at a time, so their ids stay unique. */}
			<section className="android-col-rows" aria-label="启动配置">
				{/* With more than one version the version comes first: it decides which screens have a set. */}
				{androidRow}{screenRow}
				{download && <div className="cc-set"><span className="cc-label">启动资源</span><span className="android-row-value">{download}</span></div>}
			</section>
			<p id="how" className="android-how">
				{howSteps(android).map((step, i) => <span key={step}>{i > 0 && <i aria-hidden="true">→ </i>}{step}</span>)}
			</p>
			<footer className="android-foot"><span>{REQS}</span><span>{FOOT}</span></footer>
		</>
	);
}
