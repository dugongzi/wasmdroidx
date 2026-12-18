// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Aditya Salunkhe
// The phone on its stage (#left, the green area): Android's screen (.android-screen: the canvas #fb that
// android.ts paints and takes input on, and in the landing the circle, Circle.tsx) in a bezel (.android-frame; soft silver in the dark theme).
// In both phases the screen is as large as the stage leaves it, at the chosen screen size's own ratio and drawn at most
// at its native size (scaled down, never up, so it stays sharp; android.css, from #left's --pw, --ph and --native): on a
// wide page nothing jumps at Start; a stacked one draws the running phone larger (narrower edges, edge to edge below
// 640 px, and no room left under the stage for the headline).
// #left is the stage the APK drop outlines (android-apk.ts toggles #android's `drop` class) and what Full screen shows.
// On it the phone's state as a dot in its top left corner (StageDot.tsx), the files portal and its move
// (FilesPortal.tsx), the HUD after a Save (#files-hud-stage) and the HUD's live region (#files-live); on the screen, the
// HUD after files went in (#files-hud; FilesHud.tsx).
// The canvas has no border or padding (a check maps taps by its content box) and stays the page's first canvas. A
// visit that cannot run Android hides it (the card with why is a notice, Page.tsx). A press on the phone takes a
// toast away (uiPhonePress).
import { useState, type CSSProperties } from "react";
import { nativeSize } from "../../android-layout.ts";
import { uiPhonePress, useAndroidUi } from "../../android-ui.ts";
import { RES } from "../../wasmdroid-visit.ts";
import { ProfileLinks } from "./ProfileLinks.tsx";
import muxueLogo from "../../assets/muxue.png?url";
import { Circle } from "./Circle.tsx";
import { FilesHud, FilesLive } from "./FilesHud.tsx";
import { FilesPortal } from "./FilesPortal.tsx";
import { StageDot } from "./StageDot.tsx";

export function Phone() {
	const [collapsed, setCollapsed] = useState(false);
	const toggleLabel = collapsed ? "展开沐雪 AI 广告" : "收起沐雪 AI 广告";
	const error = useAndroidUi((s) => !!s.error);
	const res = useAndroidUi((s) => s.ran ?? s.res);
	const phase = useAndroidUi((s) => s.phase);
	const { width, height } = RES[res];
	// Device pixels are what "native" means: a 1080-wide phone is 540 CSS px wide on a 2x screen.
	const size = { "--pw": width, "--ph": height, "--native": `${nativeSize({ w: width, h: height }, devicePixelRatio).w}px` } as CSSProperties;
	return (
		<main id="left" aria-label="Android" style={size}>
			<div className="android-frame" onPointerDown={uiPhonePress}>
				<div className="android-screen">
					<canvas id="fb" width={width} height={height} tabIndex={0} hidden={error}
						aria-label="Android 屏幕，点击或拖动模拟触控，右键返回，聚焦后可使用键盘输入" />
					<Circle hide={phase !== "landing" || error} />
					<FilesHud where="phone" />
				</div>
			</div>
			<aside className="muxue-card" aria-label="沐雪 AI 与个人主页">
				<button type="button" className="muxue-toggle" aria-expanded={!collapsed} aria-controls="muxue-content"
					aria-label={toggleLabel} title={toggleLabel} onClick={() => setCollapsed(value => !value)}>
					{collapsed ? <img src={muxueLogo} alt="" width={40} height={40} /> : (
						<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
							<path d="M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
						</svg>
					)}
				</button>
				<div id="muxue-content" hidden={collapsed}>
					<a className="muxue-ad" href="https://muxueai.pro/" target="_blank" rel="noopener noreferrer">
						<span className="muxue-brand"><img src={muxueLogo} width={34} height={34} alt="" />沐雪 AI</span>
						<small>广告</small>
						<strong>最低 <b>0.038</b> 倍率</strong>
						<span className="muxue-copy">不降智 GPT</span>
						<span className="muxue-proof">全网 20 万粉丝，技术有保障</span>
						<span className="muxue-visit">前往官网 <span aria-hidden="true">↗</span></span>
					</a>
					<nav aria-label="我的个人主页">
						<h3>我的个人主页</h3>
						<ProfileLinks />
					</nav>
				</div>
			</aside>
			<StageDot where="corner" />
			<FilesPortal />
			<FilesHud where="stage" />
			<FilesLive />
		</main>
	);
}
