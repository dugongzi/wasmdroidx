// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Aditya Salunkhe
// wasmdroid.dev's words: what the circle says for each state, and the landing's, the footer's, the APK panel's, the
// relay's, the root terminal's and What's new's copy, without a DOM.

import type { CpuCount } from "./android-manifest.ts";
import { FRESH_BOOT_MIN, VERSIONS, type AndroidVersion, type VersionFacts } from "./android-versions.ts";
import type { SharedCircle } from "./shared-circle.ts";
import type { EndWhy, Side } from "./share-signal.ts";
import type { RelayUse } from "./wasmdroid-relay.ts";
import { RES, defaultRestore, type Circle, type Res } from "./wasmdroid-visit.ts";
import { LOCAL_RUN } from "./wasmdroid.ts";

export const HEADLINE = "在浏览器里运行 Android";
/** The landing's lead, for the visit's version. */
export const leadText = (v: AndroidVersion) =>
	`无需安装应用。Android ${v} 通过 WebAssembly 在本机运行，关闭页面前请保存进度。`;
/** The line of how it works (#how, in the column), as its steps, for the visit's version. */
export const howSteps = (v: AndroidVersion) => ["浏览器", "WebAssembly 上的 Linux", `Android ${v}`, "屏幕"] as const;
export const REQS = "建议在电脑上使用 Chrome 或 Edge，安卓手机请使用 Chrome。";
/** The Android row of the landing's column when the page serves 17 alone. */
export const ANDROID_VERSION = "17 · LineageOS 24";
/** The note under the Android switch (AndroidSwitch.tsx): the version's LineageOS and patch month, and where Google sign-in fails. */
export const versionNote = (f: Pick<VersionFacts, "lineage" | "patch" | "signIn">) =>
	`LineageOS ${f.lineage} · 安全补丁 ${f.patch.replace(/(October|November) (\d{4})/, (_, month, year) => year + " 年 " + (month === "October" ? 10 : 11) + " 月")}${f.signIn ? "" : " · 不支持 Google 登录"}`;
/** The Screen note of a version whose saved phone is 1440p at 4 CPUs, at the visit's `cpus`; `min`: a fresh boot's minutes, where measured. */
export const freshBootNote = (cpus: number, min: number | undefined) => {
	const about = min === undefined ? "" : `（约 ${min} 分钟）`;
	return cpus === 8 ? `预设存档使用 1440p 和 4 核，8 核需冷启动${about}。` : `预设存档使用 1440p，1080p 需冷启动${about}。`;
};
/** The landing's Screen note: a version without a set of every screen size at `cpus` (defaultRestore: 15, 16) says what boots fresh; else none. */
export const setNote = (v: AndroidVersion, cpus: CpuCount): string | null =>
	(Object.keys(RES) as Res[]).every((r) => defaultRestore(v, r, cpus) !== null) ? null : freshBootNote(cpus, FRESH_BOOT_MIN[v]);
/** The question a pick of another version asks while a phone runs (AndroidQuestion.tsx), its note and its buttons (and CANCEL_LABEL). */
export const switchAsk = (v: AndroidVersion) => `切换到 Android ${v}？`;
export const SWITCH_NOTE = "切换后当前手机将停止运行，未保存的更改会丢失。";
export const SAVE_AND_SWITCH = "保存并切换";
export const SWITCH_LABEL = "切换";
/** Save and switch's dialog (AndroidQuestion.tsx): its title, then its title once the save and the download ended; its note; Switch now. */
export const switchingTitle = (v: AndroidVersion) => `正在切换至 Android ${v}`;
export const openingTitle = (v: AndroidVersion) => `正在打开 Android ${v}…`;
export const switchingNote = (v: AndroidVersion) => `This phone runs on until it is saved. Then the page opens Android ${v} after the download, or at once with Switch now.`;
export const SWITCH_NOW = "立即切换";
/** Its two rows' words: the save of version `v`'s phone, and the download of version `v`'s files (until the switch when it did not run). */
export const savingRow = (v: AndroidVersion) => `Saving your Android ${v} phone…`;
export const savedRow = (v: AndroidVersion) => `Your Android ${v} phone is saved`;
export const gettingRow = (v: AndroidVersion) => `Getting Android ${v} ready…`;
export const readyRow = (v: AndroidVersion) => `Android ${v} is ready`;
export const AFTER_SWITCH = "after the switch";
/** About's first line (AboutSheet.tsx), for the visit's version. */
export const aboutText = (v: AndroidVersion) =>
	`LineageOS ${VERSIONS[v].lineage} (Android ${v}) on a real Linux kernel compiled to WebAssembly. It runs here, in this browser tab.`;
export const FOOT = "基于 unkernel 构建 · 开源项目";
/** The footer on every page: who wasmdroid is not. */
export const LEGAL_FOOT = "wasmdroidx 是独立开源项目，与 Google LLC、LineageOS 项目及 microG 无关联，亦未获其背书或赞助。Android 和 Google Play 是 Google LLC 的商标。";
export const LEGAL_LINK = "法律声明";
export const LICENCES_LINK = "开源许可";
export const REPORT_LABEL = "邮件发送报告";
/** The running panel's link that shows the report's two links (REPORT_LABEL, GMAIL_LABEL). */
export const REPORT_PROBLEM_LABEL = "反馈问题";
export const GMAIL_LABEL = "使用 Gmail 打开";
export const GPU_TEXT = "此设备的图形处理器暂不支持运行 wasmdroidx。";
export const BRAVE_TEXT = "请在 Brave 中关闭此站点的防护功能，然后刷新页面，以便正确检测显卡。";
/** The landing's notice after a start that never finished: the device ran out of memory. */
export const lastStoppedText = (mobile: boolean): string =>
	mobile
		? "上次启动时内存不足，请关闭其他应用和标签页后重试。"
		: "上次启动时内存不足，请关闭其他应用和标签页后重试。";
/** The warning before Start on a device with 2 GB of memory or less (navigator.deviceMemory); null otherwise. */
export const lowMemoryText = (memory: number | undefined, mobile: boolean): string | null => {
	if (memory === undefined || !Number.isFinite(memory) || memory <= 0 || memory > 2) return null;
	return mobile
		? "设备内存不超过 2 GB，启动前请关闭其他应用和标签页。"
		: "设备内存不超过 2 GB，启动前请关闭其他应用和标签页。";
};
/** What the circle says in an app's built-in browser. */
export const INAPP_TEXT = "当前应用内置浏览器无法运行 wasmdroidx，请用 Chrome 打开。";
export const PHONES_TEXT = "暂不支持 iPhone 和 iPad。请使用电脑或安卓手机上的 Chrome。";

/** What About says about the phone's internet (its Wisp server). */
export const INTERNET_TEXT = "The phone's internet goes through wasmdroid's server in Finland. Each visitor gets up to 3 MB/s.";

/** What About says about a local run's internet: its relay is on the person's own computer (`host`). */
export const localInternetText = (host: string): string => `手机通过本机中继 ${host} 联网，不限速。`;

/** The circle's title while the session starts: the human check on the site, nothing of the kind on a local run. */
export const checkingText = (local: boolean): string => (local ? "正在准备…" : "正在进行人机验证…");

/** "Will my app work?": what works, and what does not. */
export const APK_WORKS = [
	"Single .apk files built for 64-bit ARM phones (arm64-v8a), or apps with no native code, such as most open-source apps from F-Droid.",
	"App bundles: .apks (from SAI or bundletool), .xapk with its game data, and .apkm. Only the parts for 64-bit ARM are installed.",
	"Many apps that use Google Play services, through microG. Sign in with your Google account in Android's settings.",
] as const;
export const APK_DOES_NOT = [
	// Aurora's token dispenser answers 403 to the Wisp server's address (measured 2026-12-09).
	"Aurora Store's anonymous login: Aurora's server refuses wasmdroid's network. Sign in with your Google account instead.",
	"Apps that need Google Play Integrity, such as many banking apps.",
	".aab files: an upload format for app stores, not for phones.",
	"Several files at once, such as a base.apk with its split_*.apk files. Install the bundle file they came in.",
	"Games that need Vulkan or OpenGL ES newer than 3.0.",
	"Camera, GPS, calls and SMS.",
	"32-bit-only apps (the kernel has no AArch32).",
	"Saving a phone with more than 1.1 GB of new apps and data, such as one with a big game. Remove the game to save again.",
] as const;

/** "Does not work" for a build: a local run's phone uses the person's own connection, where Aurora's anonymous login works, so its item is left out. */
export const apkDoesNot = (local: boolean): readonly string[] => (local ? APK_DOES_NOT.slice(1) : APK_DOES_NOT);

/** What a visit's download is kept as: `bytes` is what is stored; `memory`: the browser refused storage, so it is kept for this visit only. */
export type Kept = { bytes: number; memory?: boolean };

/** Bytes as whole MB (10^6), as the page's words write sizes: "N MB before Start", "N of M MB". */
export const MB = (n: number) => Math.round(n / 1e6);

/** Delete and Restart Android: the controls' words (Circle.tsx, SettingsPopover.tsx). */
export const DELETE_LABEL = "删除";
export const CANCEL_LABEL = "取消";
export const DOWNLOAD_AGAIN = "重新下载";
export const deleteAsk = (bytes: number) => `删除 ${MB(bytes)} MB 缓存并清除手机数据盘？此操作无法撤销。`;
export const DELETED_TEXT = "已删除，本浏览器不再保留数据。";
/** Versions in words: "16", "15 and 16", "15, 16 and 17". */
const versionsWords = (vs: readonly AndroidVersion[]) => (vs.length < 2 ? vs.join("") : `${vs.slice(0, -1).join(", ")} and ${vs.at(-1)}`);
/** The landing's line when other served versions keep a saved phone (`vs`, ascending): where to continue it. */
export const otherSavesText = (vs: readonly AndroidVersion[]) =>
	`Android ${vs.join("、")} 的存档已保留，切换到对应版本即可继续。`;
/**
 * What the circle says after the full Delete: DELETED_TEXT, or what stays of the other versions (deleteOthers): their
 * saved phones, and the files of those another tab runs.
 */
export function deletedText(o?: { stays: readonly AndroidVersion[]; skipped: readonly AndroidVersion[] }): string {
	if (!o || (!o.stays.length && !o.skipped.length)) return DELETED_TEXT;
	const out = ["Deleted."];
	if (o.stays.length) out.push(`Your Android ${versionsWords(o.stays)} saved ${o.stays.length === 1 ? "phone stays" : "phones stay"}.`);
	if (o.skipped.length) out.push(o.skipped.length === 1 ? `Android ${o.skipped[0]} is open in another tab, so its files stay.` : `Android ${versionsWords(o.skipped)} are open in other tabs, so their files stay.`);
	return out.join(" ");
}
/** What the circle says after Delete download, when the browser's saved phone stays. */
export const DELETED_SAVE_KEPT = "下载资源已删除，手机存档仍保留在浏览器中。";
/**
 * What it says after Delete download of version `v` with no saved phone of it, on a page that serves more than one
 * version, when another version keeps files (wasmdroid-delete.ts othersKeep).
 */
export const deletedDownload = (v: AndroidVersion) => `Deleted Android ${v}'s download. Other Android versions' files stay.`;
export const RESTART_LABEL = "重启 Android";
export const RESTART_NOTE = "Android 将重新启动，请先保存当前进度。";
/** RESTART_NOTE when the browser has a saved phone: the reload offers it again, and never picks for the visitor. */
export const RESTART_NOTE_SAVED = "刷新后可继续使用已有存档。上次保存后的更改会丢失。";
/** Restart's note: RESTART_NOTE, or RESTART_NOTE_SAVED with a saved phone in the browser. */
export const restartNote = (hasSave: boolean) => (hasSave ? RESTART_NOTE_SAVED : RESTART_NOTE);
/** The question Restart Android asks first (RestartQuestion.tsx), with RESTART_NOTE. */
export const RESTART_ASK = "重启 Android？";
export const DELETE_DOWNLOAD_LABEL = "删除下载资源";
export const deleteDownloadNote = (bytes: number) => `停止 Android 并删除浏览器中缓存的 ${MB(bytes)} MB 资源。`;
export const DELETE_OTHER_TAB = "wasmdroidx is open in another tab. Close the other wasmdroidx tab first, then retry.";
export const deleteFailed = (why: string) => `Could not delete: ${why}. Close other wasmdroidx tabs, then retry.`;
export const NO_STORAGE = "浏览器拒绝了存储请求，请重新加载页面。";
/** A download kept in storage (not only in memory) can be deleted. */
export const canDelete = (kept: Kept | null | undefined): boolean => !!kept && !kept.memory;
/**
 * The Download row of the landing: "kept in this browser" once the files are in storage (canDelete), else the size the
 * visit fetches before Start (null while unknown: no row). Files kept in memory only download again on the next visit.
 */
export const downloadRow = (total: number | null, kept: Kept | null): string | null =>
	canDelete(kept) ? "已缓存在本机" : total === null ? null : `启动前下载 ${MB(total)} MB`;

/** The time of day (HH:MM) of `d` in `tz` (an IANA zone; default this browser's). */
export const clock = (d: Date, tz?: string) =>
	new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).format(d);

/** Save my phone (the running panel's primary tile) and what it shows (SaveCards.tsx). */
export const SAVE_PHONE_LABEL = "保存手机";
/** The card after a save: its title, its facts (savedFacts) and its button. */
export const SAVED_TITLE = "Saved in this browser";
export const NOT_NOW = "Not now";
/** The question before a save that replaces another phone's save (with replaceNote), and its button. */
export const REPLACE_ASK = "替换已有存档？";
/** REPLACE_ASK naming version `v` (a loaded file's, when it is not the visit's); null: REPLACE_ASK. */
export const replaceAskOf = (v: AndroidVersion | null) => (v ? `Replace your Android ${v} saved phone?` : REPLACE_ASK);
/** `when` the saved phone was made (savedWhen); null: a saved phone this page cannot read, with no time it can read. */
export const replaceNote = (when: string | null) => (when ? `The phone saved ${when} is replaced by this one.` : "The saved phone this page cannot read is replaced by this one.");
export const REPLACE_LABEL = "替换";
/** A save's size: MB under a gigabyte, else GB with one decimal. */
export const sizeText = (bytes: number) => (bytes < 999.5e6 ? `${MB(bytes)} MB` : `${(bytes / 1e9).toFixed(1)} GB`);
/** The saved card's facts: the save's size and the time of day it was made (in `tz`). */
export const savedFacts = (bytes: number, made: Date, tz?: string) => `${sizeText(bytes)} · ${clock(made, tz)}`;
/** The browser's free room and the room a save needs, when it has too little (`free`, `need`: bytes). */
export const roomLine = (free: number, need: number) =>
	`This browser keeps too little for a save (${sizeText(free)} free, ${sizeText(need)} needed). Download a copy instead.`;
/** Why a receiver refuses a shared phone before any part: too little room (`free`, `need`: bytes; the refusal's note). */
export const receiveNoRoom = (free: number, need: number) => `this browser keeps too little for it (${sizeText(free)} free, ${sizeText(need)} needed)`;

/** The running panel's second save tile (a save, then its download), the saved card's question and button, and the line under them. */
export const DOWNLOAD_LABEL = "下载存档";
export const DOWNLOAD_ASK = "Download a copy?";
export const DOWNLOAD_COPY = "Download a copy";
export const COPY_PRIVATE = "A copy holds the phone's accounts and logins. Keep it private.";
/** Before the link to a copy made for want of room, should the browser have held its download back. */
export const COPY_FALLBACK = "If your copy did not download, take it here:";
/** Delete's question, when the browser has a saved phone: its copy first. */
export const DOWNLOAD_FIRST = "先下载备份";
/** Before Start: a downloaded copy (a .wasmdroid file) becomes the browser's saved phone and continues. */
export const LOAD_FILE_LABEL = "导入存档";
/** Beside the Load from file button on the landing, when nothing is saved in this browser. */
export const LOAD_FILE_HINT = "选择 .wasmdroid 文件，或将其拖到页面上。";
/** The question when the phone's screen size is switched (`size`: the switch's label, 1080p or 1440p). */
export const screenAsk = (size: string) => `Switch to ${size}?`;
/** The note under that question; `hasSave`: the browser holds a saved phone (readable or not), which stays. */
export const screenNote = (size: string, hasSave: boolean) =>
	`Android restarts from its home screen at ${size}. Changes you did not save are gone.${hasSave ? " Your saved phone stays in this browser." : ""}`;
/** Hover help of Save my phone (#row-save). */
/** The switch of dark and light: its tile, and the settings row. */
export const THEME_LABEL = "主题";
/** The settings' Phone group (SettingsPopover.tsx): its title, and the one note under its card. */
export const PHONE_LABEL = "手机设置";
/** The note under the Phone card; `screen`: the card has the Screen row. */
export const phoneRestartNote = (screen: boolean) => (screen ? "更改核心数或分辨率会重启 Android。" : "更改核心数会重启 Android。");
export const SAVE_PHONE_TIP = "将手机、应用和文件保存在此浏览器中，下次可从这里继续。";
/** Hover help of Download (#row-download). */
export const DOWNLOAD_TIP = "将手机保存为 .wasmdroid 文件，可在其他浏览器导入。文件包含登录信息，请妥善保管。";
/** Hover help of Install APK (#row-apk). */
export const INSTALL_APK_TIP = "选择或拖入适用于 ARM64 或不含原生代码的 APK，也支持 .apks、.xapk 和 .apkm 格式。";
/** A file that was not loaded (`why`: its refusal, a sentence's own end dropped); the browser's saved phone is unchanged. */
export const fileRefused = (why: string) => `This file was not loaded: ${why.replace(/\.$/, "")}.`;
/** Why a .wasmdroid file dropped or picked while a phone runs, or before the visit can start one, is not loaded. */
export const LOAD_NOT_NOW = "a saved phone loads from a file before Start: reload the page, then load it";
export const LOAD_NOT_READY = "this page is not ready to load a saved phone; try again once it shows Start";
export const LOAD_RUNS = "a file loads; try again when it is done";
/** Why a saved phone was not downloaded: none, or another save since the card's (the card offers only its own). */
export const NO_SAVED_PHONE = "this browser has no saved phone";
export const SAVED_CHANGED = "the saved phone changed since this card; save again, then download it";

/** The calendar day of `d` in `tz`, as YYYY-MM-DD. */
export const dayOf = (d: Date, tz?: string) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: tz }).format(d);
/** When a save was made, for a sentence, at `now` in `tz`: "today 14:02", "yesterday 14:02", else "on 5 Dec 14:02" (with the year when it is another). */
export function savedWhen(made: Date, now: Date, tz?: string): string {
	const day = dayOf(made, tz), today = dayOf(now, tz), at = clock(made, tz);
	const ago = Math.round((Date.parse(today) - Date.parse(day)) / 864e5);
	if (ago === 0) return `今天 ${at}`;
	if (ago === 1) return `昨天 ${at}`;
	const date = new Intl.DateTimeFormat("zh-CN", { day: "numeric", month: "short", ...(day.slice(0, 4) === today.slice(0, 4) ? {} : { year: "numeric" }), timeZone: tz }).format(made);
	return `${date} ${at}`;
}

/** The welcome card (SaveCards.tsx WelcomeCard): a visit that finds a saved phone this page continues. */
export const WELCOME_TITLE = "欢迎回来，已找到本机存档";
/** The welcome card's facts: when the phone was saved (savedWhen), its size, its Android version, its CPUs and screen. */
export const welcomeFacts = (when: string, bytes: number, cpus: number, width: number, height: number, android: AndroidVersion) =>
	`${when} · ${sizeText(bytes)} · Android ${android} · ${cpus} 核 · ${width} × ${height}`;
export const WELCOME_ASK = "要从上次保存的位置继续吗？";
export const CONTINUE_LABEL = "继续使用";
export const START_NEW_LABEL = "启动新手机";
export const DELETE_SAVE_LABEL = "删除存档";
/** The Start ring's word when a press continues the saved phone. */
export const CONTINUE_RING = "继续";
/** The question before Delete save (with DELETE_SAVE_NOTE). */
export const DELETE_SAVE_ASK = "删除手机存档？";
export const DELETE_SAVE_NOTE = "此操作无法撤销。";
/** The line Delete's question adds when the browser has a saved phone, which that Delete removes too. */
export const deleteSavedLine = (when: string, bytes: number) => `同时删除手机存档（${when}，${sizeText(bytes)}）。`;
/** deleteSavedLine for a saved phone this page cannot read (`when` it was made, if that could be read). */
export const deleteUnreadableLine = (when: string | null) => `同时删除无法读取的存档${when ? ` (${when})` : ""}。`;
/**
 * The card of a visit whose browser holds a saved phone this page cannot read (another format, a newer release's, a
 * damaged one): the release it names, when that could be read. Delete save goes with it, and on a release's own page
 * (not the site's root) the link to the latest page.
 */
export const unreadableLine = (release: string | null) =>
	release ? `Your saved phone is on ${release}, and this page cannot read it.` : "This browser holds a saved phone this page cannot read.";
export const OPEN_LATEST = "Open the latest wasmdroidx";
/** Why the saved phone was not downloaded: this page cannot read it. */
export const SAVED_UNREADABLE = "this page cannot read the saved phone";
/** Another tab holds the saved phone (its one-tab lock), so this one changes nothing. */
export const OTHER_TAB_SAVED = "Another tab runs your saved phone. Close it, then try again.";
/** A continued phone with more CPUs than this computer's cores, else null: it runs anyway, slower. */
export const coresNote = (cpus: number, cores: number | undefined): string | null =>
	cores !== undefined && cores > 0 && cores < cpus ? `This phone was saved with ${cpus} CPUs. This computer has ${cores} cores, so it runs slower.` : null;
/** The welcome card's line after a Continue that failed (`why`: the restore's reason); the save stays. */
export const continueFailed = (why: string) => `Your phone could not continue here: ${why}. It stays saved in this browser.`;

/**
 * The update card (SaveCards.tsx UpdateCard): a saved phone of another kept release (`old`), on a visit where `latest` is
 * the site's newest, with its change lines (sentences; the Copy's full stop only when they lack their own end).
 */
export function updateLine(latest: string, changes: readonly string[], old: string): string {
	const lines = changes.map((c) => c.trim()).filter(Boolean).join(" ");
	const news = lines ? `: ${lines}${/[.!?]$/.test(lines) ? "" : "."}` : ".";
	return `There is a new phone image (${latest})${news} Your saved phone is on ${old}.`;
}
export const continueOn = (old: string) => `Continue on ${old}`;
export const startNewOn = (latest: string) => `Start a new phone on ${latest}`;
/** The gone card: a saved phone whose build no kept release runs (`old`: the release it names); Delete save goes with it. */
export const goneLine = (old: string) => `Your saved phone is on ${old}, which this site no longer runs.`;
/** The update card on an older release's page whose saved phone is on the site's newest release (`old`): no "new image" news then. */
export const newerLine = (old: string) => `Your saved phone is on ${old}, a newer release than this page.`;
/** Why a loaded file of another kept release is not loaded here (fileRefused's `why`), and the link to that release's page. */
export const fileOnRelease = (old: string) => `its phone runs on ${old}; open ${old} and load it there`;
export const openRelease = (old: string) => `打开 ${old}`;
/** Why a loaded file whose build no kept release runs is not loaded. */
export const fileGone = (old: string) => `its phone is on ${old}, which this site no longer runs`;

/** Why a save is refused (android-cpus.ts saveBlocker); an APK install's is cpusBusy's. */
export const SAVE_NOT_HOME = "Android is not at the home screen yet; try again when it is";
export const SAVE_RUNNING = "a save runs; try again when it is done";
/** A Save's stage while it waits for the wake's tweaks to end (android.ts waitForTweaks; the toast "Saving: …"). */
export const SAVE_WAITS_WAKE = "waiting for the phone to finish starting";
/** Why Off, Stop, Restart, a screen change or Delete download waits: a save runs (or a file loads into the browser). */
export const SAVE_HOLDS = "A save runs. Off, Restart and a reload wait until it is done.";
/** Share: the tile, its question and warning, the sender's card and the receiver's, and why a share ends. */
export const SHARE_LABEL = "分享";
export const SHARE_TIP = "Sends a copy of this phone to someone on a call with you. They go on with it in their own browser.";
/** Share is beta for now: the tile's badge, and its hint (the tile's description, first in its hover help). */
export const SHARE_BETA_LABEL = "测试版";
export const SHARE_BETA_HINT = "Experimental: Share is still a work in progress, so expect some bugs.";
export const SHARE_ASK = "Share your phone?";
export const SHARE_WARNING = "They get everything in this phone: your accounts, logins, messages and 2FA codes. Some apps may sign one of the two phones out. Each of you sees the other's internet address. Share only with someone you trust.";
export const SHARE_OK = "Save and make a link";
export const SHARE_TITLE = "Share your phone";
export const SHARE_SAVING = "Saving your phone for the share…";
export const SHARE_LINK_NOTE = "Send this link to the person on your call. It works once, for 10 minutes.";
export const COPY_LINK_LABEL = "Copy link";
export const LINK_COPIED = "Link copied.";
/** The sender's wait for the link to be opened: `ms` left, as m:ss. */
export const shareLeft = (ms: number) => {
	const s = Math.max(0, Math.floor(ms / 1000));
	return `Waiting for them to open it · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} left`;
};
export const SHARE_JOINED = "Someone opened your link.";
export const SHARE_COMPARE = "Read these words to them. Press Send only if their screen shows the same words.";
export const SEND_LABEL = "Send";
export const CLOSE_LABEL = "Close";
export const checkWordsText = (w: readonly [string, string]) => `${w[0]} · ${w[1]}`;
export const shareProgress = (n: number, total: number) => `Sending your phone: ${MB(n)} of ${MB(total)} MB`;
export const receiveProgress = (n: number, total: number) => `Receiving the phone: ${MB(n)} of ${MB(total)} MB`;
export const SHARE_VIA_DIRECT = "Straight to their browser.";
/** A duration: seconds under a minute, else minutes and seconds. */
export const durText = (ms: number) => {
	const s = Math.round(ms / 1000);
	return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
};
export const shareSentText = (bytes: number, ms: number) => `Sent ${sizeText(bytes)} in ${durText(ms)}. They now have their own copy of your phone.`;
export const RECEIVE_TITLE = "Someone is sharing a phone with you";
export const RECEIVE_JOINING = "Connecting to the sender…";
export const RECEIVE_COMPARE = "Read these words to the sender. They press Send when their screen shows the same words.";
export const RECEIVE_RUNNING_ASK = "This ends your running phone. Save it first?";
export const RECEIVE_RUNNING_NOTE = "This browser keeps one saved phone, and the shared phone takes its place. To keep yours, download a copy first.";
export const RECEIVE_NO_SAVE = "Don't save";
/** The design's S6 question, asked where the phone runs. */
export const RECEIVE_OTHER_TAB = "Your phone is running in another tab. Save it there if you want to keep it, close that tab, then press Retry.";
export const SHARE_RUNS = "a share is sending your phone; try again when it is done";
/** A share link opened in the tab while a phone loads into the browser (a file, or a shared one): the link is dropped. */
export const RECEIVE_WAITS = "A phone is loading into this browser. Open the link again when it is done.";
export const SHARE_HOLDS = "A share runs. Restart and a reload wait until it is done or cancelled.";
/** The share card's end when the saved phone is no longer the one the share's save made. */
export const SHARE_SAVED_CHANGED = "The share stopped: the saved phone changed before it was sent. Press Share to try again.";
export const SHARE_ABOUT = "Share sends your phone straight from your browser to theirs, encrypted. wasmdroidx keeps nothing of it.";
const NO_PATH = "Your browsers could not connect directly. Some networks block it, such as phone networks, offices and hotels.";
const NEW_LINK = "Make a new link to try again.";
/**
 * A share's end, for `side` ("send" or "get"); `note`: the refusing side's reason, its final full stop dropped (on the
 * sender's side its "this browser" is theirs); `joined`: someone opened the sender's link before it expired.
 */
export function shareEndText(side: Side, why: EndWhy, note?: string, joined = false): string {
	const n = (note ?? "").replace(/\.$/, "");
	const send = side === "send";
	switch (why) {
		case "expired":
			if (send && joined) return "The link expired: Send was not pressed within 10 minutes.";
			return send ? `No one opened your link within 10 minutes. ${NEW_LINK}` : "The link expired before the sender pressed Send. Ask them for a new link.";
		case "cancelled": return send ? "They cancelled the share." : "The sender cancelled the share.";
		case "refused": return send ? `They cannot run this phone: ${n.replace(/^this browser /, "their browser ")}.` : `This browser cannot run the shared phone: ${n}. Nothing was received.`;
		case "stalled": return `The share stopped: nothing came through for too long. ${NEW_LINK}`;
		case "too-long": return "The share took over three hours and was stopped.";
		case "unverified": return `The share stopped: the connection could not be verified. ${NEW_LINK}`;
		case "broken": return `The share stopped: the two pages did not agree. ${NEW_LINK}`;
		case "no-path": return send ? `${NO_PATH} Download a copy and send them the file instead.` : `${NO_PATH} Ask the sender for a downloaded copy instead.`;
		case "gone": return send ? `The share stopped: the link no longer works. ${NEW_LINK}` : "This link has expired or was used already. Ask the sender for a new link.";
		case "taken": return send ? `The share stopped: the link no longer works. ${NEW_LINK}` : "Someone else opened this link first. Tell the sender, and ask for a new link.";
		case "unreachable": return send ? "Could not reach wasmdroidx's share service. Check your connection, then make a new link." : "Could not reach wasmdroidx's share service. Check your connection, then open the link again.";
		case "used": return send ? `The share stopped: the link no longer works. ${NEW_LINK}` : "This link was used already. Ask for a new one.";
	}
}

/** A save refused for a GPU state (the head) or a data disk larger than a saved phone may hold (`bytes`, at most `most`). */
export const saveGpuTooBig = (bytes: number, most: number) => `Android's GPU state is too large to save (${sizeText(bytes)}, at most ${sizeText(most)}): close some apps, then try again`;
export const saveDataTooBig = (bytes: number, most: number) => `the phone's data is too large to save (${sizeText(bytes)}, at most ${sizeText(most)}): remove some apps or files, then try again`;
export const FINGER_DOWN = "a finger is down on the screen: lift it, then save";
export const saveLookWaits = (waits: string) => `Android's look is not in place yet (${waits}); try again when it is`;

/** A download's percent: rounded, but 100 only once everything is there. */
const pct = (got: number, total: number) => (total > 0 ? (got >= total ? 100 : Math.min(99, Math.round((got / total) * 100))) : 0);

/** The circle's words while a shared phone arrives (shared-circle.ts): `title` in the ring, `sub` under it. */
export function sharedCircleWords(s: SharedCircle): { title: string; sub: string } {
	switch (s.kind) {
		case "joining": return { title: "Shared phone", sub: RECEIVE_JOINING };
		case "words": return { title: "Shared phone", sub: "Check the two words with the sender." };
		case "receiving": return { title: `${pct(s.n, s.total)}%`, sub: `Shared phone · receiving ${MB(s.n)} of ${MB(s.total)} MB` };
	}
}

/**
 * The circle's words: `title` (in the circle, or the sentence for a state that has no circle) and `sub` (under it).
 * `kept` says what the ready state's files are kept as; `continues`: the Start ring continues the saved phone. A
 * resting circle names the time in `tz`; `now` is the moment the words are for.
 */
export function circleWords(c: Circle, now: Date, tz?: string, kept?: Kept, continues = false): { title: string; sub: string } {
	switch (c.kind) {
		case "phone": return { title: PHONES_TEXT, sub: "" };
		case "inapp": return { title: INAPP_TEXT, sub: "" };
		case "unsupported": return { title: `当前浏览器无法运行 wasmdroidx（${c.why}）。请在电脑上使用新版 Chrome 或 Edge，或在安卓手机上使用 Chrome。`, sub: "" };
		case "checking": return { title: checkingText(LOCAL_RUN), sub: "" };
		case "downloading": return { title: `${pct(c.got, c.total)}%`, sub: `正在下载 · ${MB(c.got)} / ${MB(c.total)} MB` };
		case "ready":
			return { title: continues ? CONTINUE_RING : "启动", sub: kept?.memory ? "下次访问时需重新下载" : `已缓存在本机，下次可直接使用${kept ? ` (${MB(kept.bytes)} MB)` : ""}` };
		case "starting": return { title: "正在启动…", sub: "" };
		case "running": return { title: "", sub: "" };
		case "resting": {
			const until = c.until.getTime() > now.getTime() ? clock(c.until, tz) : clock(now, tz);
			return { title: `今日免费额度已用完，请在 ${until} 后重试。`, sub: "" };
		}
		case "gpu": return { title: c.brave ? BRAVE_TEXT : GPU_TEXT, sub: "" };
		case "captcha-failed": return { title: "无法完成人机验证，请检查广告拦截器或 VPN 设置。", sub: "" };
		case "failed": return { title: c.text, sub: "" };
		case "deleted": return { title: c.saved ? DELETED_SAVE_KEPT : c.download ? deletedDownload(c.download) : deletedText(c.others), sub: "" };
	}
}

/** The root terminal (android-term.ts): a panel beside the phone on wide pages, a line console in a sheet on stacked ones. */
export const TERM_LABEL = "终端";
export const TERM_TIP = "打开 Android 的 root 终端并执行命令。";
/** The note at the top of the panel and the sheet. */
export const TERM_NOTE = "Root shell in your phone. Commands can break it; Restart Android brings back your last save, or a fresh phone.";
/** The panel shell's PS1, which the guest's sh expands (its folder, or ? when PWD is unset); the console's own prompt at `cwd`. */
export const TERM_PS1 = "root@wasmdroid:${PWD:-?} # ";
export const termPrompt = (cwd: string) => `root@wasmdroid:${cwd} #`;
export const TERM_STARTING = "Starting a root shell in the phone…";
export const TERM_NEW_LABEL = "New shell";
export const TERM_STOP_LABEL = "Stop";
/** The console's line after a command that Stop ended. */
export const TERM_STOPPED = "Stopped.";
/** The console's input: its name and its placeholder. */
export const TERM_INPUT_LABEL = "Command";
export const TERM_INPUT_HINT = "Type a command, then Enter";
/** Said once when zygote64's environment could not be read: the shell starts with kwtty's own. */
export const TERM_NO_ANDROID_ENV = "Android's environment was not found, so some commands may print nothing.";
export const TERM_NO_SERVER = "The phone's terminal server did not answer within 30 s. Restart Android starts it again.";
/** A shell that could not start (`why`: the reason, kwtty's prefix dropped). */
export const termFailed = (why: string) => `Could not start a root shell: ${why}`;
/**
 * Why the page ended a shell: a save or a share comes (the shell ends first), the phone goes off, the layout changed, or
 * Stop was pressed again after its KILL (the console's command never ended).
 */
export type TermEndWhy = "save" | "share" | "off" | "layout" | "stop";
/** How a shell ended: the page's reasons (TermEndWhy), the shell's own exit or signal, or its connection lost. */
export type TermEnd = { kind: TermEndWhy } | { kind: "exit"; code: number } | { kind: "signal"; signal: number } | { kind: "lost" };
/** The line the panel or the console shows when the shell ended: what happened, never what a save holds. */
export function termEndText(e: TermEnd): string {
	switch (e.kind) {
		case "save": return "The shell ended before the save.";
		case "share": return "The shell ended before the share.";
		case "off": return "The phone is off, and the shell with it.";
		case "layout": return "The shell ended when the layout changed.";
		case "stop": return "Stop ended the shell.";
		case "exit": return e.code === 0 ? "The shell exited." : `The shell exited with status ${e.code}.`;
		case "signal": return `The shell was killed by signal ${e.signal}.`;
		case "lost": return "The phone's terminal server closed the shell. If New shell does not start, Restart Android.";
	}
}
/** The panel's key bar: each key's face, and the spoken name of a key whose face is a symbol. */
export type TermKey = "esc" | "tab" | "ctrl" | "^c" | "left" | "up" | "down" | "right" | "|" | "/" | "-" | "~";
export const TERM_KEY_LABELS: Record<TermKey, string> = { esc: "Esc", tab: "Tab", ctrl: "Ctrl", "^c": "^C", left: "←", up: "↑", down: "↓", right: "→", "|": "|", "/": "/", "-": "-", "~": "~" };
export const TERM_KEY_NAMES: Partial<Record<TermKey, string>> = { "^c": "Ctrl-C", left: "Left", up: "Up", down: "Down", right: "Right" };
export const TERM_KEYS_LABEL = "Extra keys";
/** What's new's line for the terminal. */
export const TERM_NEWS = "A root terminal into your phone (Terminal, beside the phone).";

/** One day's changes to wasmdroid.dev (What's new): `date` is ISO (YYYY-MM-DD). */
export type NewsEntry = { readonly date: string; readonly lines: readonly string[] };
/** What's new (WhatsNewSheet.tsx), newest first: each release adds its entry on top. */
export const WHATS_NEW: readonly NewsEntry[] = [
	{ date: "2026-12-14", lines: [
		"Android 15 joins 16 and 17. Choose it before Start.",
		"Android 17's dark look has a new wallpaper, ocean night.",
		"A dot at the phone's top left shows when Android is starting, still getting the rest in the background, or fully ready.",
		"Install APK, Save my phone and Save and switch show their progress, and Save and switch gets the other version ready while it saves.",
	] },
	{ date: "2026-12-13", lines: [
		"Choose your Android, 16 or 17, before Start. Each version starts from its own saved phone and keeps its own data, and a shared phone or a downloaded phone file opens on its own version.",
	] },
	{ date: "2026-12-12", lines: [
		"A new phone image: less to download before Start and when you switch CPUs or screen size, and a lighter phone when idle. Phones saved before it continue on v7: the page offers it.",
	] },
	{ date: "2026-12-11", lines: [
		"Files in and out of the phone: Add files sends your files into its Download folder, and Get files saves the phone's files to your computer.",
		"A private relay: the phone's internet can go through a relay you run, on your computer or your server, with no speed cap. Choose it under Internet in the settings.",
		"Internet in the settings and in About says what wasmdroid's relay sees: it passes your encrypted connections on and keeps no record of them.",
		"Lighter when idle: less CPU, and animations twice as fast.",
		"The first switch between light and dark is faster.",
		TERM_NEWS,
		"The phone's screen shows a shared phone while it arrives.",
		"A shared phone now opens without downloading a phone first.",
	] },
	{ date: "2026-12-10", lines: [
		"Share your phone with someone on a call: press Share, send them the link, and they go on with your phone in their own browser.",
		"Before anything is sent, you both see two check words. Read them to each other, then press Send.",
		"App bundles install too: drop a .apks, .xapk or .apkm file on the phone, or pick it with Install APK.",
		"Games in .xapk files get their game data.",
	] },
	{ date: "2026-12-09", lines: [
		"Google Play services through microG, and Aurora Store: sign in with your Google account and install apps.",
		"Save your phone in this browser and continue it later.",
		"Download your phone as one file and load it on another computer.",
		"A smaller first download: about 400\u00a0MB (it was about 600\u00a0MB).",
		"The phone is ready to touch about 2.6\u00a0s after Start (it was about 4\u00a0s).",
		"The phone's internet: up to 3\u00a0MB/s (it was 1\u00a0MB/s).",
		"More graphics chips can run it, among them NVIDIA and AMD on Windows.",
		"A new page: the phone on a stage with its controls beside it, a light or dark Theme, and a mascot.",
	] },
	{ date: "2026-12-08", lines: ["On a first visit, the phone is no longer slow in its first seconds."] },
	{ date: "2026-12-07", lines: [
		"Internet in the phone: open the browser and load any site.",
		"More Windows computers and phones with Mali graphics can run it, and Brave users get a message on what to change.",
	] },
	{ date: "2026-12-06", lines: [
		"wasmdroid launched: Android 17 in a browser tab. Drop an APK on the phone to install and open it.",
		"Chrome on Android phones can run it.",
		"New buttons: Report a problem, Delete download and Restart Android.",
	] },
];
export const NEWS_LABEL = "更新日志";
/** The button's name while the dot shows, so a screen reader hears the news too. */
export const NEWS_NEW_LABEL = "更新日志，有未读内容";
export const NEWS_TITLE = "更新日志";
export const NEWS_LEAD = "最近的更新排在最前。";

/** The status line `apk room`: a change leaves the data disk's save image (`bytes`) over what a save holds (`most`); `removable` false: it was over already, so removing the app would not help. `after` names the change ("this install", "these files"). */
export const saveRoomLost = (bytes: number, most: number, removable = true, after = "this install") =>
	`After ${after}, this phone can no longer be saved: its new data would be about ${sizeText(bytes)}, and a save holds at most ${sizeText(most)}.${removable ? " Remove the app to save again." : ""}`;

// The files portal: files in and out of the phone (Download, Camera, Pictures, Documents, Music, Movies).
export const ADD_FILES_LABEL = "导入文件";
export const GET_FILES_LABEL = "导出文件";
export const FILES_LABEL = "文件";
export const ADD_FILES_TIP = "选择或拖入电脑上的文件，将其放入手机的 Download 文件夹。";
export const GET_FILES_TIP = "将手机里的单个文件或整个文件夹下载到电脑，文件夹会打包为 ZIP。";
export const FILES_TABS = ["Download", "Camera", "Pictures", "Documents", "Music", "Movies"] as const;
export type FilesTab = (typeof FILES_TABS)[number];
export const PORTAL_IDLE = "DROP FILES HERE";
/** The portal's second line: the second part is underlined. */
export const PORTAL_CHOOSE = ["or ", "click to choose"] as const;

export const portalSending = (i: number, n: number, name: string, got: number, size: number): [string, string] => [`SENDING ${i} OF ${n}`, `${name} · ${pct(got, size)}%`];
export const sendingTile = (got: number, total: number) => `Sending ${pct(got, total)}%`;

export type HudFor =
	| { kind: "in"; names: readonly string[] }
	| { kind: "out"; name: string }
	| { kind: "cancelled"; k: number; n: number }
	| { kind: "failed"; short: string };
export const HUD_TAP = "TAP TO OPEN";
/** The HUD after a transfer: its title, its line, whether it offers HUD_TAP, and its tone. */
export function hudText(h: HudFor): { title: string; line: string; tap: boolean; tone: "ok" | "warn" } {
	switch (h.kind) {
		case "in": return { title: "◇ TRANSFER COMPLETE ◇", line: `${h.names.length === 1 ? h.names[0] : `${h.names.length} FILES`} → DOWNLOADS`, tap: true, tone: "ok" };
		case "out": return { title: "◇ TRANSFER COMPLETE ◇", line: `${h.name} → YOUR COMPUTER`, tap: false, tone: "ok" };
		case "cancelled": return { title: "◇ TRANSFER CANCELLED ◇", line: `${h.k} OF ${h.n} FILES IN DOWNLOADS`, tap: false, tone: "ok" };
		case "failed": return { title: "◇ TRANSFER FAILED ◇", line: h.short, tap: false, tone: "warn" };
	}
}
/** The HUD's one-line reasons for a failed transfer. */
export const FILES_SHORT = { room: "NOT ENOUGH ROOM IN THE PHONE", read: "A FILE COULD NOT BE READ", idle: "THE PHONE STOPPED ANSWERING", phone: "THE PHONE REFUSED THE FILE", out: "COULD NOT READ IT FROM THE PHONE" } as const;

/** A file's size: B, whole KB, then MB and GB with one decimal. */
export const fileSizeText = (bytes: number) =>
	bytes < 1e3 ? `${bytes} B` : bytes < 999.5e3 ? `${Math.round(bytes / 1e3)} KB` : bytes < 999.95e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${(bytes / 1e9).toFixed(1)} GB`;

export const filesNoRoom = (free: number, need: number) => `The phone has room for ${fileSizeText(free)}. These files need ${fileSizeText(need)}.`;
export const FOLDER_REFUSED = "Folders cannot go in yet. Send the files inside it.";
export const tooBigText = (bytes: number) => `Too big to save from the page: ${fileSizeText(bytes)}. One save can be up to 1 GB.`;
export const FILES_LEAD = "The phone's shared folders. Save puts a file in your computer's downloads.";
export const FILES_KEEP = "Files you add stay only if you save your phone.";
export const roomFree = (free: number) => `Room in the phone: ${fileSizeText(free)} free`;
export const olderNotListed = (k: number) => (k === 1 ? "1 older file is not listed." : `${k} older files are not listed.`);
export const FILES_READING = "Reading the phone's files…";
export const FILES_EMPTY = "No files here yet.";
export const filesListFailed = (why: string) => `Could not read the phone's files: ${why}`;
export const SAVE_LABEL = "Save";
export const SAVING_LABEL = "正在保存…";
export const SAVE_ALL_LABEL = "Save all (.zip)";
export const ADD_BOX_NOTE = "Choose files to send into the phone";
export const GET_FILES_HEAD = "GET FILES";
export const FILES_RUN = "a file transfer runs; try again when it is done";
/** Why a save of the phone waits after files went in: Android's index has not taken them yet (they would stay hidden in the saved phone). */
export const FILES_INDEXING = "Android is still listing the files you added; try again in a few seconds";
/** The status line `files index`: landed files Android's index did not take, so its Files app may not show them. */
export const filesNotListed = (names: readonly string[]) =>
	names.length === 1
		? `Android has not listed ${names[0]} yet: it is in the phone's Download folder, but its Files app may not show it.`
		: `Android has not listed ${names.length} of the files you added yet: they are in the phone's Download folder, but its Files app may not show them.`;
export const FILES_NOT_READY = "Android is not ready yet (the restore or boot still runs): try again once the home screen shows";
/** The sending portal's hint (its title and its description for assistive tech): a click cancels the transfer. */
export const FILES_CANCEL_HINT = "Click to cancel";
export const FILES_ENDED = "this session has ended; reload the page to send files";
export const filesFailed = (why: string, k: number, n: number) => (k > 0 ? `${k} of ${n} files went into Download, then the transfer stopped: ${why}` : `The files did not go in: ${why}`);
export const saveFailed = (name: string, why: string) => `Could not save ${name}: ${why}`;
// The guest side's reasons (android-files.ts), which filesFailed and saveFailed carry; the flow's shortReason matches
// FILES_UNREAD and FILES_IDLE.
export const FILES_UNREAD = "the browser could not read";
/** `why`: pipeCounted's "after N MiB: {the browser's message}", or FILE_CHANGED. */
export const filesUnread = (name: string, why: string) => `${FILES_UNREAD} ${name} ${why}`;
export const FILE_CHANGED = "(it changed since it was chosen)";
export const FILES_IDLE = "no progress from the phone";
export const filesIdle = (ms: number) => `${FILES_IDLE} for ${ms / 1000} s`;
/** IN_SH's `short N`: the phone got fewer bytes than the file has. */
export const filesShort = (got: number, size: number) => `the phone got ${got} of ${size} bytes`;
/** IN_SH's `taken`: the name and its 999 numbered copies are all in Download (STEM and EXT split as the script does). */
export function filesTaken(name: string): string {
	const dot = name.lastIndexOf(".");
	const [stem, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
	return `${name} and ${stem} (1)${ext} to ${stem} (999)${ext} are taken in Download`;
}
/** Why a listed file cannot be saved now: it went, or a folder took its name. */
export const FILE_GONE = "it is no longer in the phone, or it is a folder now";
export const filesUserFailed = (why: string) => `the phone could not be set up for files: ${why}`;

/** How long ago a file was made: "just now", "N min ago", then savedWhen's words. */
export function fileAge(made: Date, now: Date, tz?: string): string {
	const s = (now.getTime() - made.getTime()) / 1000;
	if (s < 60) return "just now";
	if (s < 3600) return `${Math.floor(s / 60)} min ago`;
	return savedWhen(made, now, tz);
}

export type FileTone = "doc" | "image" | "audio" | "video" | "app" | "other";
const FILE_KINDS: Record<Exclude<FileTone, "other">, readonly string[]> = {
	doc: ["pdf", "doc", "docx", "odt", "txt", "md", "rtf", "csv", "xls", "xlsx", "ods", "ppt", "pptx", "odp", "epub"],
	image: ["jpg", "jpeg", "png", "gif", "webp", "heic", "heif", "bmp", "svg"],
	audio: ["mp3", "m4a", "aac", "ogg", "opus", "flac", "wav"],
	video: ["mp4", "mkv", "webm", "mov", "3gp", "avi"],
	app: ["apk", "apks", "xapk", "apkm"],
};
/** A file's badge: its extension (up to 4 letters or digits) and its kind; FILE for none or a longer one. */
export function fileBadge(name: string): { text: string; tone: FileTone } {
	const dot = name.lastIndexOf(".");
	const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
	if (!/^[a-z0-9]{1,4}$/.test(ext)) return { text: "FILE", tone: "other" };
	for (const [tone, exts] of Object.entries(FILE_KINDS)) if (exts.includes(ext)) return { text: ext.toUpperCase(), tone: tone as FileTone };
	return { text: ext.toUpperCase(), tone: "other" };
}

/** About's "Your files". */
export const FILES_ABOUT: readonly string[] = [
	"Add files sends files from your computer into the phone's Download folder, where its apps find them: drop them on the portal beside the phone, or click it to choose. On a narrow window or a phone, Files has Add files.",
	"Get files lists the files in the phone's shared folders and saves one, or a folder's files as one .zip, to your computer.",
	FILES_KEEP,
];

/** Why a typed relay address is refused (checkOwnRelay, chooseOwnRelay), in the order they are checked. */
export const RELAY_EMPTY = "Enter your relay's address.";
export const RELAY_NOT_ADDRESS = "This is not an address. A relay's address starts with ws:// or wss://.";
export const RELAY_SCHEME = "A relay's address starts with ws:// or wss://.";
export const RELAY_NO_LOGIN = "An address with a name and @ before its host cannot be used.";
export const RELAY_NO_HASH = "An address with # cannot be used. Remove the # and what follows it.";
export const RELAY_NEEDS_WSS = "An address that is not on this computer must start with wss://.";
export const RELAY_NOT_KEPT = "This browser refused to keep the address, so the page cannot use it.";

/** The Internet group (RelayRow.tsx: its two choices, the pending banner), its how-to sheet and the notice for a relay that does not answer. */
export const RELAY_LABEL = "网络连接";
export const RELAY_OURS = "默认中继";
export const RELAY_OURS_TAG = "芬兰";
export const RELAY_OURS_LINE = "加密转发，不保留记录。最高 3 MB/s。";
export const RELAY_OWN = "私有中继";
export const RELAY_OWN_TAG = "不限速";
export const RELAY_OWN_LINE = "在你的电脑上运行。";
/** The Private relay choice's button (#relay-cautious), which opens the relay guide. */
export const RELAY_SET_UP = "配置";
export const RELAY_URL_LABEL = "Your relay's address";
/** The local relay's address (the wasmdroid repo's relay/: 127.0.0.1, its port and path). */
export const RELAY_LOCAL = "ws://127.0.0.1:6001/";
export const RELAY_PLACEHOLDER = `${RELAY_LOCAL} or wss://relay.example.com/`;
export const RELAY_USE = "Use";
export const RELAY_TRUST_NOTE = "Your sign-ins are encrypted from the phone to the site. Our relay in Finland passes them on but cannot read them, and it keeps no record of your address or the sites the phone visits. Sites see the relay's address, not yours.";
/** About's line under RELAY_TRUST_NOTE (#about-relay), which opens the relay guide. */
export const RELAY_CAUTIOUS = "Extra cautious? Run a private relay with one script.";
export const ownRelayNote = (host: string): string => `The phone's internet goes through your private relay at ${host}.`;
/** The pending banner's title, by the relay a restart switches to (`own`: the person's). */
export const relaySwitchTitle = (own: boolean): string => `Restart Android to switch to ${own ? "your relay" : "wasmdroid's relay"}`;
/** The banner's line for a private relay on this computer. */
export const RELAY_ALLOW_LOCAL = "Allow local network access when your browser asks.";
/** The banner's second button; after it, RELAY_PENDING stands in for the banner. */
export const RELAY_LATER = "Later";
export const RELAY_PENDING = "Restart Android to use this relay.";
export const RELAY_HOWTO_LINK = "How to run a private relay";
/** The notice for the person's own relay that does not answer; `local`: it runs on this computer. */
export const relayDownText = (host: string, local: boolean): string =>
	`Your relay at ${host} does not answer.${local ? " Check that it runs, and if Chrome asks, allow this page to reach devices on your local network." : ""}`;
export const USE_OURS_LABEL = "Use wasmdroid's relay";
/** The relay guide (RelaySheet.tsx): its title and lead, the system switch, four numbered steps, then the parts after them. */
export const RELAY_HOWTO_TITLE = "Run a private relay";
export const RELAY_GUIDE_LEAD = "The phone's internet then goes through your computer, not through our relay in Finland. Your own connection is the only speed limit.";
export type RelayOs = "unix" | "windows";
export const RELAY_OS_LABEL: Record<RelayOs, string> = { unix: "macOS or Linux", windows: "Windows" };
/** The command that fetches and runs the script from `host` (wasmdroid.dev; the test site names its own copies). */
export const relayCommand = (os: RelayOs, host: string): string =>
	os === "windows" ? `irm https://${host}/relay.ps1 | iex` : `curl -fsSL https://${host}/relay.sh | sh`;
export const relayScriptUrl = (os: RelayOs, host: string): string => `https://${host}/relay.${os === "windows" ? "ps1" : "sh"}`;
/** The link the script prints (RELAY_SCRIPT_SAYS[1] for wasmdroid.dev). */
export const relayLink = (host: string): string => `https://${host}/?wisp=${RELAY_LOCAL}`;
export const RELAY_COPY = "Copy";
export const RELAY_COPIED = "Copied";
/** The steps: a title, then what to do (per system for the first). */
export const RELAY_STEP_TERMINAL = "Open a terminal";
export const RELAY_TERMINAL: Record<RelayOs, string> = {
	unix: "On a Mac, open Terminal (in Applications, then Utilities). On Linux, open your terminal.",
	windows: "Open PowerShell: press the Windows key, type PowerShell and press Enter.",
};
export const RELAY_STEP_RUN = "Run this command";
export const RELAY_RUN_NOTE = "It downloads a small open-source Wisp server into a folder of its own, checks its SHA-256 and starts it. Nothing else to install. To read the script first, open";
/** Step 3: one button chooses the script's relay and restarts Android with it (RelaySheet.tsx useMine). */
export const RELAY_STEP_USE = "Ran the command? Leave the rest to us";
export const RELAY_USE_MINE = "Use my relay";
export const RELAY_USE_NOTE = `This chooses your relay, ${RELAY_LOCAL}, and restarts Android with it. When your browser asks to let this page reach devices on your local network, allow it.`;
export const RELAY_IN_USE = "Your relay is in use.";
export const RELAY_STEP_CHECK = "Check that it works";
export const RELAY_CHECK = `After the restart, Internet in the settings says ${RELAY_OWN}. Open a website in the phone.`;
export const RELAY_STOP = "To stop the relay, press Ctrl+C in the terminal. Your relay stays chosen for later visits: start it before each visit, or choose wasmdroid's relay under Internet.";
/** The closed section for doing step 3 by hand. */
export const RELAY_HAND_TITLE = "Do it by hand";
export const RELAY_HAND: readonly string[] = [
	`In the settings beside the phone, under Internet, choose ${RELAY_OWN}. The address ${RELAY_LOCAL} is filled in: press ${RELAY_USE}, then ${RESTART_LABEL}. If you changed the script's port, enter your address.`,
	"Or open the link the script prints:",
];
export const RELAY_SERVER_TITLE = "On a phone, or on your own server";
export const RELAY_SERVER = "The script runs on computers only. On a phone, use a relay on your own server: run a Wisp server behind HTTPS, then enter its address under Internet, such as";
export const RELAY_SERVER_EXAMPLE = "wss://relay.example.com/";
export const RELAY_SOURCE_LINK = "Inspect the relay's code";
export const RELAY_SEES_TITLE = "What your relay sees";
export const RELAY_SEES: readonly string[] = [
	"Which sites the phone connects to, not what it sends: your sign-ins stay encrypted, as with ours.",
	"If it allows UDP, the phone's DNS and QUIC traffic go through it too.",
	"The script's relay listens on this computer only. It refuses connections to this computer and to the private addresses of your network.",
	"It answers wasmdroidx's page only: other sites in your browser cannot use it.",
];
/** What the local relay prints once it listens (main.go in the wasmdroid repo's relay/). */
export const RELAY_SCRIPT_SAYS: readonly string[] = [
	"Your relay runs on this computer.",
	`Open this link to use it: https://wasmdroid.dev/?wisp=${RELAY_LOCAL}`,
	"Chrome may ask to let wasmdroid reach devices on your local network: allow it. Press Ctrl+C to stop the relay.",
];

/** Where the page says the phone's internet goes (the Internet group's note): what our relay keeps, or whose relay it is. */
export function relayNote(use: RelayUse): string {
	if (use.kind === "own") return ownRelayNote(use.host);
	if (use.kind === "local") return localInternetText(use.host);
	return RELAY_TRUST_NOTE;
}

/** About's internet paragraphs: our relay's place and cap with what it keeps, or the person's own or local relay. */
export function internetLines(use: RelayUse): string[] {
	return use.kind === "ours" || use.kind === "none" ? [INTERNET_TEXT, RELAY_TRUST_NOTE] : [relayNote(use)];
}
