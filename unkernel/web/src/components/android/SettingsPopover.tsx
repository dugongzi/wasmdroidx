// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Aditya Salunkhe
// The running panel's part beyond the keys (#android-settings, ControlPanel.tsx): on a wide page part of the panel's
// grid (its box `display: contents`, android.css); on a stacked page the popover More (#settings) opens over the slim
// row (style.css .popover; in the light theme its tint opaque, android.css, as the phone under it is black), a bottom
// sheet below 640 px. It stays mounted while closed (hidden), so the controls android.ts takes by id at its load exist
// from the first paint. Top to bottom: the brand row and the state line (its children, ControlPanel.tsx);
// - the card after a save, or the room line of one refused (SaveCards.tsx SaveCard);
// - Save my phone (#row-save, the primary tile on a wide page; shown in a session that can save, its click
//   android.ts's; a starfield and aria-disabled, keeping its focus, while a save runs), which saves the phone into this
//   browser while it runs on, and
//   Download (#row-download, beside it: the same save, then its download as one file); each tile's title says what it does;
// - Restart Android (#restart, a tile on a wide page), with what it does (with a saved phone: that the reload offers it
//   again); it asks first (RestartQuestion.tsx), and waits while a save runs (android-ui.ts reloadWith);
// - the settings (.cc-settings, one item of the wide grid): the group Phone, a card of rows, a label and its control at
//   the end each: on a page that serves more than one version, Android (AndroidSwitch.tsx: a pick asks first,
//   AndroidQuestion.tsx, then reloads the page on that version); CPUs, #cpus, a native select that android-cpus.ts fills and listens to (its options, value and
//   disabled are android.ts's: React renders it once, disabled, and never writes it again); while the phone runs,
//   Screen (ResSwitch.tsx: a change restarts Android at once, after its question); Theme, Auto, Dark or Light, the
//   page's theme (android-theme.ts, unkernel.dev's kw.theme), which Android's night mode follows: three radio inputs
//   drawn as a segmented control (android.css .android-seg); under the card one note, that CPUs and Screen restart
//   Android; then the group Internet (RelayRow.tsx): the Wisp relay the phone's internet goes through, wasmdroid's or
//   a private one, as two choices;
// - the links: Will my app work? (ApkPanel.tsx), Details (its sheet), Report a problem (#android-report-open: the
//   report's two links, which android.ts makes at each click), Advanced, and Close below 640 px (the sheet covers the
//   slim row there);
// - Advanced, closed at first: Save snapshot (#save, which android.ts shows once a snapshot session can save), Sync disk
//   (#sync), Stop (#stop) and Delete download (#delete-download; asks #delete-download-yes or -no first, only for a
//   download kept in storage; the browser's saved phone stays), each with what it does (Save's note says what a Save
//   waits for, while it waits).
// On a stacked page it takes the focus when it opens (Tab goes on into it); Esc, or a press outside it (not on More, not
// in one of the page's dialogs), closes it; a press on the phone that closes it goes no further (Android gets no tap
// from it).
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { THEME_KEY, type ThemePref } from "../../android-theme.ts";
import { androidUi, pageTheme, reloadWith, saveLabel, useAndroidUi } from "../../android-ui.ts";
import { useOutsidePress } from "../../hooks.ts";
import { LOCAL_RUN } from "../../wasmdroid.ts";
import { PHONE_LABEL, SHARE_BETA_HINT, SHARE_BETA_LABEL, SHARE_LABEL, SHARE_TIP, THEME_LABEL, phoneRestartNote } from "../../wasmdroid-text.ts";
import { ChevronIcon, DiskIcon, DownloadIcon, RebootIcon, ShareIcon } from "../icons.tsx";
import {
	CANCEL_LABEL, DELETE_DOWNLOAD_LABEL, DELETE_LABEL, DOWNLOAD_LABEL, NO_STORAGE, REPORT_PROBLEM_LABEL, RESTART_LABEL, SAVE_PHONE_LABEL, canDelete, deleteAsk, deleteDownloadNote,
	DOWNLOAD_TIP, SAVE_PHONE_TIP, restartNote,
} from "../../wasmdroid-text.ts";
import { AndroidSwitch } from "./AndroidSwitch.tsx";
import { ReportLinks } from "./ReportLinks.tsx";
import { RelayRow } from "./RelayRow.tsx";
import { ResSwitch } from "./ResSwitch.tsx";
import { SaveCard } from "./SaveCards.tsx";
import { ShareCard } from "./ShareCards.tsx";
import { StarLabel, Starfield } from "./Starfield.tsx";

const LOOKS: Array<[ThemePref, string]> = [["auto", "自动"], ["dark", "深色"], ["light", "浅色"]];
/** What a Save waits for (the status line save's "waits: <what> (...)"), else null. */
const saveWaits = (line: string | undefined) => /^waits: (.*?) \(the status line /.exec(line ?? "")?.[1] ?? null;

export function SettingsPopover({ children }: { children: ReactNode }) {
	const stack = useAndroidUi((s) => s.layout === "stack");
	// Only a stacked page has the popover (setLayout closes it when the page turns wide).
	const open = useAndroidUi((s) => s.popover && s.layout === "stack");
	const advanced = useAndroidUi((s) => s.advanced);
	const box = useRef<HTMLDivElement>(null);
	const [look, setLook] = useState<ThemePref>(() => pageTheme.pref());
	const [reporting, setReporting] = useState(false);
	const close = (focus: boolean) => {
		androidUi.set({ popover: false });
		if (focus) document.getElementById("settings")?.focus();
	};
	const inside = (t: EventTarget | null) =>
		t instanceof Element && (!!box.current?.contains(t) || !!t.closest("#settings, dialog"));
	useOutsidePress(inside, (e) => {
		if (e.target instanceof Element && e.target.closest("#fb")) e.stopPropagation();
		close(false);
	}, open);
	useEffect(() => {
		if (open) box.current?.focus({ preventScroll: true });
	}, [open]);
	useEffect(() => {
		if (!open) return;
		// A dialog's own keys stop in it (Dialog.tsx), so its Esc does not get here.
		const key = (e: KeyboardEvent) => {
			if (e.key !== "Escape" || e.defaultPrevented) return;
			e.preventDefault();
			close(true);
		};
		document.addEventListener("keydown", key);
		return () => document.removeEventListener("keydown", key);
	}, [open]);
	// The choice made in another tab (unkernel.dev's Settings).
	useEffect(() => {
		const f = (e: StorageEvent) => { if (e.key === THEME_KEY || e.key === null) setLook(pageTheme.pref()); };
		addEventListener("storage", f);
		return () => removeEventListener("storage", f);
	}, []);
	const pick = (e: ChangeEvent<HTMLInputElement>) => {
		pageTheme.set(e.currentTarget.value as ThemePref);
		setLook(pageTheme.pref());
	};
	const sheet = (s: "about" | "details") => androidUi.set({ popover: false, sheet: s });
	const phase = useAndroidUi((s) => s.phase);
	const has1440 = useAndroidUi((s) => s.has1440);
	const screen = phase === "phone" && has1440;
	const versionRow = useAndroidUi((s) => s.phase === "phone" && s.versions.length > 1);
	const kept = useAndroidUi((s) => s.kept);
	const confirm = useAndroidUi((s) => s.confirmDelete === "settings");
	const noStorage = useAndroidUi((s) => s.noStorage);
	const waits = useAndroidUi((s) => saveWaits(s.status.save));
	const apkPanel = useAndroidUi((s) => s.apkPanel);
	const report = useAndroidUi((s) => s.report);
	const canSave = useAndroidUi((s) => s.canSave);
	const saving = useAndroidUi((s) => s.saving);
	const saveProgress = useAndroidUi((s) => s.saveProgress);
	const save = saveLabel(saving, saveProgress);
	const ended = useAndroidUi((s) => s.ended);
	const note = useAndroidUi((s) => restartNote(!!s.savedPhone || !!s.unreadableSave));
	return (
		<div ref={box} id="android-settings" role={stack ? "dialog" : undefined} aria-label={stack ? "设置" : undefined} hidden={stack && !open} tabIndex={stack ? -1 : undefined}
			className="popover">
			{children}
			<ShareCard />
			<SaveCard />
			<div className="cc-save" hidden={!canSave}>
				<button id="row-save" type="button" className="btn btn-sm btn-primary android-key cc-tile" data-help={SAVE_PHONE_TIP} disabled={ended} aria-disabled={saving || undefined} aria-busy={saving || undefined}>
					{saving && <Starfield value={saveProgress} />}<DiskIcon size={16} />{save ? <StarLabel label={save} /> : SAVE_PHONE_LABEL}</button>
				<button id="row-download" type="button" className="btn btn-sm android-key cc-tile" data-help={DOWNLOAD_TIP} disabled={ended} aria-busy={saving || undefined}><DownloadIcon size={16} />{DOWNLOAD_LABEL}</button>
				{!LOCAL_RUN && (
					<button id="row-share" type="button" className="btn btn-sm android-key cc-tile" data-help={`${SHARE_BETA_HINT} ${SHARE_TIP}`} aria-description={SHARE_BETA_HINT}
						disabled={ended}><ShareIcon size={16} /><span className="cc-tile-name">{SHARE_LABEL}<span className="cc-beta" aria-hidden="true">{SHARE_BETA_LABEL}</span></span></button>
				)}
			</div>
			<hr className="cc-rule cc-rule-1" />
			<div className="cc-restart">
				<button id="restart" type="button" className="btn btn-sm android-key cc-tile" title={note} onClick={() => androidUi.set({ restartAsk: {} })}><RebootIcon size={16} />{RESTART_LABEL}</button>
				<p className="android-pop-note">{note}</p>
			</div>
			<p className="android-pop-note cc-nostore" role="status" hidden={!noStorage || confirm}>{NO_STORAGE}</p>
			<hr className="cc-rule cc-rule-2" />
			<div className="cc-settings">
				<h3 className="cc-group">{PHONE_LABEL}</h3>
				<div className="cc-card">
					{versionRow && <div className="cc-card-row"><span>Android</span><AndroidSwitch running /></div>}
					<div className="cc-card-row">
						<label htmlFor="cpus">CPU 核心数</label>
						<select id="cpus" className="field h-7 px-2" disabled />
					</div>
					{/* The landing has its own switch: one mounted at a time, so its ids stay unique. */}
					{screen && <div className="cc-card-row"><span>分辨率</span><ResSwitch running /></div>}
					<div role="radiogroup" aria-labelledby="look-label" className="cc-card-row">
						<span id="look-label">{THEME_LABEL}</span>
						<span className="android-seg">
							{LOOKS.map(([value, label]) => (
								<label key={value} className="android-seg-item">
									<input id={`look-${value}`} name="look" type="radio" value={value} checked={look === value} onChange={pick} className="sr-only" />
									{label}
								</label>
							))}
						</span>
					</div>
				</div>
				<p className="android-pop-note cc-card-note">{phoneRestartNote(screen)}</p>
				<DeveloperPanel />
				<RelayRow />
			</div>
			<hr className="cc-rule cc-rule-3" />
			<nav className="cc-links" aria-label="详情与选项">
				<button type="button" className="cc-link" aria-expanded={apkPanel} aria-controls="apk-panel"
					onClick={() => androidUi.set((s) => ({ popover: false, apkPanel: !s.apkPanel }))}>应用兼容性</button>
				<button id="android-details" type="button" className="cc-link" onClick={() => sheet("details")}>运行详情</button>
				<button id="android-report-open" type="button" className="cc-link" aria-expanded={reporting} aria-controls="android-report" onClick={() => setReporting(!reporting)}>{REPORT_PROBLEM_LABEL}</button>
				<button id="advanced" type="button" className="cc-link" aria-expanded={advanced} aria-controls="android-advanced"
					onClick={() => androidUi.set((s) => ({ advanced: !s.advanced }))}>
					高级设置
					<ChevronIcon size={12} className={`flex-none transition-transform ${advanced ? "rotate-90" : ""}`} />
				</button>
				<button id="android-settings-close" type="button" className="cc-link android-pop-close" onClick={() => close(true)}>关闭</button>
			</nav>
			<div id="android-report" className="cc-report" hidden={!reporting}>{report && <ReportLinks links={report} />}</div>
			<div id="android-advanced" hidden={!advanced} className="cc-advanced">
				<div className="android-pop-item">
					<button id="save" type="button" className="btn btn-sm" hidden>保存快照</button>
					<p className="android-pop-note">{waits ? `Waits until Android's look is in place: ${waits}` : "Downloads the machine as three files (about 300 MB) and ends this session"}</p>
				</div>
				<div className="android-pop-item">
					<button id="sync" type="button" className="btn btn-sm">同步磁盘</button>
					<p className="android-pop-note">立即将 Android 的更改写入浏览器中的虚拟磁盘。</p>
				</div>
				<div className="android-pop-item">
					<button id="stop" type="button" className="btn btn-sm">停止</button>
					<p className="android-pop-note">立即停止 Android，刷新页面后可重新启动。</p>
				</div>
				{canDelete(kept) && (
					<div className="android-pop-item">
						{confirm ? (
							<>
								<p className="android-pop-note" role="status">{noStorage ? NO_STORAGE : deleteAsk(kept!.bytes)}</p>
								<span className="flex gap-2">
									{!noStorage && <button id="delete-download-yes" type="button" className="btn btn-sm" onClick={() => reloadWith("delete-download")}>{DELETE_LABEL}</button>}
									<button id="delete-download-no" type="button" className="btn btn-sm" onClick={() => androidUi.set({ confirmDelete: null, noStorage: false })}>{CANCEL_LABEL}</button>
								</span>
							</>
						) : (
							<>
								<button id="delete-download" type="button" className="btn btn-sm" onClick={() => androidUi.set({ confirmDelete: "settings", noStorage: false })}>{DELETE_DOWNLOAD_LABEL}</button>
								<p className="android-pop-note">{deleteDownloadNote(kept!.bytes)}</p>
							</>
						)}
					</div>
				)}
			</div>
		</div>
	);
}

function DeveloperPanel() {
	const read = useAndroidUi((s) => s.readDeveloperStatus);
	const progress = useAndroidUi((s) => s.developerProgress);
	const ended = useAndroidUi((s) => s.ended);
	const saving = useAndroidUi((s) => s.saving);
	const [attempt, retry] = useState(0);
	const [values, setValues] = useState<string[] | null>(null);
	useEffect(() => {
		if (!read || ended || saving) return;
		let active = true;
		setValues(null);
		void read().then(
			(next) => { if (active) setValues(next); },
			() => { if (active) setValues([]); },
		);
		return () => { active = false; };
	}, [read, ended, saving, attempt]);
	const pending = ended ? "已停止" : saving ? "正在保存" : !read ? "等待启动" : !values ? "检测中…" : "检测失败";
	return (
		<section className="android-dev-panel" aria-label="开发者工具">
			<div className="cc-card-row">
				<h3 className="cc-group">开发者工具</h3>
				<button type="button" className="cc-link" disabled={!read || ended || saving || !values} onClick={() => retry(attempt + 1)}>重新检测</button>
			</div>
			<div className="cc-card" aria-live="polite">
				{["终端权限", "Magisk", "Zygisk 原生桥", "LSPosed"].map((label, i) => (
					<div key={label} className="cc-card-row"><span>{label}</span>
						<span>{(!ended && !saving && read && values?.[i]) || pending}</span>
					</div>
				))}
			</div>
			<p className="android-pop-note">{progress ?? "显示当前手机的状态"}</p>
		</section>
	);
}
