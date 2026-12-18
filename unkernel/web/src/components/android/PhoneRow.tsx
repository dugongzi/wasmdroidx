// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Aditya Salunkhe
// Android's keys and the page's quick actions once the phone runs (#android-row, in the panel: ControlPanel.tsx): first
// the phone's state dot (StageDot.tsx; shown only while a narrow phone runs edge to edge, in the stage corner's place), Back,
// Home, Apps, Install APK (#apkfile is its hidden file input; its title says what files work: .apk, and the bundles .apks, .xapk and .apkm; a starfield while it installs) with "?" (应用兼容性, on a stacked page only: the
// wide panel has the link), Files (#row-files: the Files sheet; the wide panel has the tiles Add files and Get files instead, with #filesinput the portal's picker; below 640 px its icon only), Terminal (#row-term: the root terminal, the panel over the column on a wide page, the line
// console's sheet on a stacked one; off until a shell can start: termOff; below 640 px its icon only), Theme (a moon on the dark theme, a sun on the light; below 640 px its icon only), Full screen, Off, and More (#settings), which opens the rest of the panel as a sheet
// on a stacked page. android.ts wires #row-back, #row-home, #row-apps, #row-apk
// and #row-off and alone sets their .disabled; Terminal, Theme and Full screen are the page's own. android.css lays these same
// buttons out: on a wide page in the panel's grid (Install APK, Full screen and Theme as tiles, Terminal a tile row of
// its own under them, Back, Home and Apps as rows, Off at its foot, More not shown), on a stacked one as the slim row
// under the phone. One sheet at a time on a stacked page: opening More's popover closes Files and hides the terminal's
// sheet, and Files and Terminal close the popover and each other (uiFiles, showTerm). A click on Back, Home or Apps leaves the focus
// where it was, so a focused screen keeps Esc (Back) and typing.
import type { ChangeEvent, MouseEvent } from "react";
import { flushSync } from "react-dom";
import {
	androidUi, apkLabel, closePortal, filesApi, filesOff, filesPicked, hideTerm, openMore, openPortal, pageTheme, showTerm, termApi, termOff, termShapeFor, termStartNeeded, uiApkPanel,
	uiFiles, useAndroidUi,
} from "../../android-ui.ts";
import { ADD_FILES_LABEL, ADD_FILES_TIP, FILES_LABEL, GET_FILES_LABEL, GET_FILES_TIP, INSTALL_APK_TIP, TERM_LABEL, TERM_TIP, THEME_LABEL } from "../../wasmdroid-text.ts";
import { BackIcon, FullscreenIcon, GridIcon, HomeIcon, LogIcon, PlusIcon, MoonIcon, PortalIcon, PowerIcon, PromptIcon, SunIcon, UploadIcon } from "../icons.tsx";
import { DeveloperShortcuts } from "./DeveloperShortcuts.tsx";
import { StarLabel, Starfield } from "./Starfield.tsx";

/** Theme: the other of dark and light (the panel's Theme row has Auto too). */
const look = () => pageTheme.set(androidUi.get().theme === "dark" ? "light" : "dark");
const full = () => void (document.fullscreenElement ? document.exitFullscreen() : document.getElementById("left")?.requestFullscreen())?.catch(() => {});
/**
 * Terminal: hides it when it shows. Else, on a wide page, the column scrolls to its top first (the panel covers the
 * column's box, which does not scroll while it shows); then it shows, and a shell of the layout's shape starts when none
 * ran yet (termStartNeeded); after an end it shows that end's line and New shell. Both in one flushSync, so the sheet's
 * input takes the focus in the tap (a phone raises its keyboard).
 */
function toggleTerm() {
	const { term, layout } = androidUi.get();
	if (term.shown) return hideTerm();
	if (layout === "wide") document.getElementById("android-column")?.scrollTo(0, 0);
	flushSync(() => {
		showTerm();
		if (termStartNeeded(term, layout)) void termApi()?.open(termShapeFor(layout));
	});
}
/** More: opens or closes its popover; opening it closes Files and hides the terminal's sheet (openMore). */
const more = () => (androidUi.get().popover ? androidUi.set({ popover: false }) : openMore());

const B = "btn btn-sm android-key";
/** Opens or closes Files; opening reads the open tab. On a wide page the column scrolls to its top first, as for Terminal. */
const toggleFiles = () => {
	const s = androidUi.get();
	if (!s.filesOpen && s.layout === "wide") document.getElementById("android-column")?.scrollTo(0, 0);
	uiFiles({ filesOpen: !s.filesOpen });
	if (!s.filesOpen) filesApi()?.list(s.filesTab);
};
/** Add files: opens the portal and focuses it, or closes the one this tile opened; a transfer's portal is left alone. */
const toggleAdd = () => {
	const p = androidUi.get().portal;
	if (p.kind === "closed" || (p.kind === "open" && p.by === "drag")) {
		flushSync(() => openPortal("tile"));
		document.getElementById("files-portal")?.focus();
	} else if (p.kind === "open") closePortal();
};
/** Files chosen with the portal's picker go in (filesPicked); the input is emptied so the same file can be chosen again. */
const picked = (e: ChangeEvent<HTMLInputElement>) => {
	const input = e.currentTarget, files = [...(input.files ?? [])];
	input.value = "";
	filesPicked(files);
};

/** Android's keys take no focus from a click (keys still reach them). */
const keepFocus = (e: MouseEvent) => e.preventDefault();

export function PhoneRow() {
	const termShown = useAndroidUi((s) => s.term.shown);
	const termIsOff = useAndroidUi(termOff);
	const open = useAndroidUi((s) => s.popover && s.layout === "stack");
	return (
		<nav id="android-row" aria-label="手机操作" className="android-cc-keys">
			<button id="settings" type="button" className={B} aria-label="更多" title="更多操作与手机设置" aria-haspopup="dialog"
				aria-expanded={open} aria-controls="android-settings" onClick={more}>
				<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
					<circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
				</svg>
			</button>
			<DeveloperShortcuts />
			<span className="dock-divider" aria-hidden="true" />
			<button id="row-back" aria-label="返回" type="button" className={`${B} cc-item`} title="返回（屏幕聚焦时按 Esc，或右键点击屏幕）" aria-keyshortcuts="Escape"
				onMouseDown={keepFocus}><BackIcon size={16} /><kbd className="cc-kbd" aria-hidden="true">Esc</kbd></button>
			<button id="row-home" aria-label="主页" title="主页" type="button" className={`${B} cc-item`} onMouseDown={keepFocus}><HomeIcon size={16} /></button>
			<button id="row-apps" aria-label="应用" title="应用" type="button" className={`${B} cc-item`} onMouseDown={keepFocus}><GridIcon size={16} /></button>
			<span className="dock-divider" aria-hidden="true" />
			<button id="android-details" type="button" className={B} aria-label="运行日志" title="运行日志" aria-haspopup="dialog" aria-controls="details"
				onClick={() => androidUi.set({ popover: false, sheet: "details" })}><LogIcon size={18} /></button>
			<button id="row-term" type="button" className={B} title={TERM_LABEL} data-help={TERM_TIP} aria-label={TERM_LABEL} aria-expanded={termShown} disabled={termIsOff}
				onClick={toggleTerm}><PromptIcon size={18} /></button>
			<button id="row-off" type="button" className={`${B} cc-off`} aria-label="关机" title="关机"><PowerIcon size={18} /></button>
		</nav>
	);
}

export function PhoneActions() {
	const apkBusy = useAndroidUi((s) => s.apkBusy);
	const apk = apkLabel(apkBusy);
	const apkPanel = useAndroidUi((s) => s.apkPanel);
	const theme = useAndroidUi((s) => s.theme);
	const filesOpen = useAndroidUi((s) => s.filesOpen);
	const portal = useAndroidUi((s) => s.portal.kind);
	const tile = useAndroidUi((s) => s.filesTile);
	const off = useAndroidUi(filesOff);
	const sending = portal === "in" || portal === "out";
	return (
		<div className="dock-actions">
			<button id="row-apk" type="button" className={`${B} cc-tile`} data-help={INSTALL_APK_TIP} aria-busy={apkBusy ? true : undefined}>
				{apkBusy && <Starfield value={apkBusy.progress} />}<PlusIcon size={16} />{apk ? <StarLabel label={apk} /> : "安装 APK"}</button>
			<button type="button" className={`${B} cc-apk-q`} aria-label="应用兼容性" title="应用兼容性" aria-expanded={apkPanel} aria-controls="apk-panel"
				onClick={() => uiApkPanel(!apkPanel)}>?</button>
			<button id="row-addfiles" type="button" className={`${B} cc-tile`} data-help={ADD_FILES_TIP} disabled={off} aria-busy={sending || undefined} data-on={portal !== "closed" || undefined}
				onClick={toggleAdd}><PortalIcon size={16} />{tile ?? ADD_FILES_LABEL}</button>
			<button id="row-getfiles" type="button" className={`${B} cc-tile`} data-help={GET_FILES_TIP} disabled={off} aria-expanded={filesOpen}
				onClick={toggleFiles}><UploadIcon size={16} />{GET_FILES_LABEL}</button>
			<button id="row-files" type="button" className={`${B} cc-files`} aria-label={FILES_LABEL} disabled={off} aria-expanded={filesOpen} aria-controls="files-sheet"
				onClick={toggleFiles}><PortalIcon size={16} /><span className="cc-files-name">{FILES_LABEL}</span></button>
			<input id="filesinput" type="file" multiple hidden onChange={picked} />
			<input id="apkfile" type="file" accept=".apk,.apks,.xapk,.apkm,application/vnd.android.package-archive,application/zip,application/octet-stream" hidden />
			<button id="row-look" type="button" className={`${B} cc-tile`} aria-label={THEME_LABEL} onClick={look}>{theme === "dark" ? <MoonIcon size={16} /> : <SunIcon size={16} />}<span className="cc-look-name">{THEME_LABEL}</span></button>
			<button id="row-full" type="button" className={`${B} cc-tile`} onClick={() => { androidUi.set({ popover: false }); full(); }}><FullscreenIcon on={!!document.fullscreenElement} size={16} />全屏</button>
		</div>
	);
}
