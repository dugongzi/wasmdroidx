// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Aditya Salunkhe
import { useEffect, useRef } from "react";
import { androidUi, openRelayGuide, relayUseOf, useAndroidUi } from "../../android-ui.ts";
import { VERSIONS } from "../../android-versions.ts";
import { LOCAL_RUN, SITE } from "../../wasmdroid.ts";
import { SHARE_ABOUT, LEGAL_LINK, LICENCES_LINK, aboutText } from "../../wasmdroid-text.ts";
import { AlertButton, AlertContent, Dialog } from "../Dialog.tsx";

/** The image's apps (guest/distro/android/pins.sh): name, package, licence, and what else to say. */
const APPS: Array<[name: string, pkg: string, licence: string, note?: string]> = [
	["Fossify 计算器", "org.fossify.math", "GPL-3.0+"],
	["Fossify 笔记", "org.fossify.notes", "GPL-3.0+"],
	["Fossify 文件管理器", "org.fossify.filemanager", "GPL-3.0+"],
	["Etar 日历", "ws.xsoh.etar", "GPL-3.0+"],
	["Fennec F-Droid (Firefox)", "org.mozilla.fennec_fdroid", "MPL-2.0", "默认浏览器"],
	["Aurora Store", "com.aurora.store", "GPL-3.0+", "非官方 Google Play 客户端，未经 Google 背书，使用时可能违反 Google Play 条款，详见法律声明"],
];

export function AboutSheet() {
	const open = useAndroidUi((s) => s.sheet === "about");
	const at = useAndroidUi((s) => s.aboutAt);
	const use = useAndroidUi(relayUseOf);
	const android = useAndroidUi((s) => s.android);
	const close = () => androidUi.set({ sheet: null, aboutAt: null });
	const was = useRef(open);
	// After the dialog's own effect (it is a child), which opened or closed it: an opened sheet starts at its top, not at
	// Close, or at the element it was opened at (openAboutAt).
	useEffect(() => {
		if (open) {
			const el = at ? document.getElementById(at) : null;
			if (el) el.scrollIntoView({ block: "start" });
			else document.getElementById("about")!.scrollTop = 0;
		}
		if (was.current && !open) document.getElementById("settings")?.focus();
		was.current = open;
	}, [open, at]);
	return (
		<Dialog id="about" open={open} onCancel={close} size="sheet" labelledBy="about-title" className="android-sheet">
			<AlertContent id="about" icon="mark" title="关于 wasmdroidx"
				msg={aboutText(android)}
				actions={<AlertButton kind="primary" onClick={close}>关闭</AlertButton>}>
				<div className="android-sheet-body">
					<p><a href={SITE.source[0].href} target="_blank" rel="noopener">项目源码</a> · <a href={SITE.source[0].href + "/issues"} target="_blank" rel="noopener">问题反馈</a></p>
					<h3>开发者版</h3>
					<p>在浏览器里安装 APK、调试应用，或导出手机存档，保留当前的测试环境。</p>
					<ul>
						<li>Magisk 31.1 管理 Root 授权和 Zygisk 模块。</li>
						<li>LSPosed 2.2.2 提供 Xposed 框架，点击手机下方的 LSPosed 图标即可打开管理器。</li>
						<li>预装 JsxposedX 6.1.3 和 JsxposedxFrida 2.0.1，默认未指定目标应用。</li>
					</ul>
					<h3>使用提示</h3>
					<p>点击或拖动屏幕模拟触控，右键返回，滚轮滚动。拖入 .apk、.apks、.xapk 或 .apkm 文件即可安装。</p>
					<p>首次启动时，Android 框架重启会让屏幕短暂变黑。请等桌面出现后再操作。</p>
					<p>刷新前请保存手机，否则新安装的应用会丢失。导出的 .wasmdroid 文件可能包含登录信息，请妥善保管。</p>
					<h3>网络连接</h3>
					<p>{use.kind === "none" ? "当前未启用网络中继。" : use.kind === "local" ? "手机通过本机中继联网。" : use.kind === "own" ? "正在使用自选中继 " + use.host : "手机通过默认中继联网。"} 中继可看到连接的目标地址和端口。</p>
					{!LOCAL_RUN && <p id="about-relay"><button type="button" className="android-sheet-link" onClick={openRelayGuide}>查看自建中继指南</button></p>}
					{!LOCAL_RUN && <p>{SHARE_ABOUT}</p>}
					<h3>项目来源与许可</h3>
					<p>基于 Aditya Salunkhe 的 <a href="https://github.com/Aditya1404Sal/wasmdroid" target="_blank" rel="noopener">wasmdroid</a> 二次开发，感谢原作者及贡献者。</p>
					<p><a href={SITE.repo} target="_blank" rel="noopener">unkernel</a> · <a href={SITE.lineage.source} target="_blank" rel="noopener">LineageOS</a> · <a href={VERSIONS[android].build} target="_blank" rel="noopener">jqssun 的 Android 镜像</a></p>
					<p><a href={SITE.licenses} target="_blank" rel="noopener">{LICENCES_LINK}</a>（含 Android 镜像源码说明） · <a href={SITE.legal} target="_blank" rel="noopener">{LEGAL_LINK}</a></p>
					<details>
						<summary>系统应用与许可证</summary>
						<p>系统包含六款来自 F-Droid 的开源应用和 microG。点击应用名称可查看来源。</p>
						<ul>
							{APPS.map(([name, pkg, licence, note]) => (
							<li key={pkg}>
								<a href={`https://f-droid.org/packages/${pkg}`} target="_blank" rel="noopener">{name}</a>
								{`: ${licence}${note ? `; ${note}` : ""}`}
							</li>
						))}
						<li>microG 0.3.18（GmsCore 和 Companion）, Apache-2.0: <a href="https://github.com/microg/GmsCore" target="_blank" rel="noopener">github.com/microg/GmsCore</a></li>
					</ul>
					</details>
				</div>
			</AlertContent>
		</Dialog>
	);
}
