// SPDX-License-Identifier: MIT
import { androidUi, useAndroidUi } from "../../android-ui.ts";
import mascot from "../../assets/wasmdroid-mascot.svg?url";
import { Dialog } from "../Dialog.tsx";
import { ProfileLinks } from "./ProfileLinks.tsx";

export function GuideSheet() {
	const open = useAndroidUi(s => s.sheet === "guide");
	const close = () => androidUi.set({ sheet: null });
	return (
		<Dialog id="tutorials" open={open} onCancel={close} labelledBy="guide-title" className="guide-sheet">
			<button type="button" className="guide-close" onClick={close} aria-label="关闭教程">
				<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M5 5l10 10M5 15 15 5" /></svg>
			</button>
			<img className="guide-logo" src={mascot} width={48} height={48} alt="wasmdroidx" />
			<h2 id="guide-title">使用教程与交流群</h2>
			<p>查看上手指南，或加入交流群一起讨论。</p>
			<a className="guide-main" href="https://www.yuque.com/ababa-haoqq/uzut3i/ntvfgf7osrs0gl3z" target="_blank" rel="noopener noreferrer">查看使用教程与交流群 <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l8-8M4 4h8v8" /></svg></a>
			<section aria-labelledby="more-guides">
				<h3 id="more-guides">更多教程</h3>
				<ProfileLinks />
			</section>
			<button type="button" className="guide-dismiss" onClick={close}>暂时跳过</button>
		</Dialog>
	);
}
