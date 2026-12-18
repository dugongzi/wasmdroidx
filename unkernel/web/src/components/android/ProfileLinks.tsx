// SPDX-License-Identifier: MIT
const profiles = [
	["抖音", "https://v.douyin.com/QNQLpFL3djY/", "douyin"],
	["B站", "https://b23.tv/aMujWN1", "bili"],
	["快手", "https://v.kuaishou.com/K1IWX6mR", "kuaishou"],
	["小红书", "https://xhslink.com/o/9pw8UdRkU4q", "red"],
] as const;

export function ProfileLinks() {
	return (
		<div className="guide-links">
			{profiles.map(([name, href, platform]) => (
				<a key={platform} aria-label={name + "个人主页"} href={href} target="_blank" rel="noopener noreferrer">
					<span className={platform} aria-hidden="true">
						<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
							{platform === "douyin" ? <path d="M14 16a5 5 0 1 1-5-5M14 16V3q1 6 7 6" strokeWidth="3" /> :
								platform === "bili" ? <><rect x="2" y="7" width="20" height="14" rx="4" /><path d="m8 3 4 4 4-4M8 12v3m8-3v3" /></> :
								platform === "kuaishou" ? <><circle cx="7" cy="6" r="3" /><circle cx="15" cy="6" r="3" /><rect x="3" y="10" width="14" height="11" rx="3" /><path d="m17 14 4-2v7l-4-2" /></> :
								<path d="M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />}
						</svg>
					</span>{name}
				</a>
			))}
		</div>
	);
}
