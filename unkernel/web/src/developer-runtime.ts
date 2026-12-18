// SPDX-License-Identifier: MIT
// Copyright (C) 2026 wasmdroidx contributors
import type { KernelHandle } from "../../js/core/instance.ts";
import { zipDirectory, zipEntryStream } from "./zip-read.ts";

const assets = {
	"app-api101-release.apk": "310a7e4f53d26c099611da8e470bb4e200dbbb316102f3b5b57852faf6697dfd",
	"JsxposedxFrida-v2.0.1-zygisk-release.zip": "c79f14ef445d63d574be819260bd84ba8783513f05164c508ba38a9ee19c50ef",
	"Magisk-v31.1.apk": "89cefac0a318afa39fb3880c45c87b036c05bc1ebf02a7a715b7f8d7c26ac6e7",
	"LSPosed-v2.2.2-deflate.zip": "c31825dfe63571bd033990135a81cac814bb08e079e0d0cd46709d168e911bba",
};

async function asset(name: keyof typeof assets, signal: AbortSignal) {
	const r = await fetch("/dev-assets/" + name, { signal, redirect: "error" });
	if (!r.ok) throw new Error(name + " 下载失败 " + r.status);
	const bytes = await r.arrayBuffer();
	const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
	if (Array.from(digest, b => b.toString(16).padStart(2, "0")).join("") !== assets[name])
		throw new Error(name + " 校验失败");
	return bytes;
}

const mod = "/data/adb/modules/zygisk_lsposed";
const magisk = "/debug_ramdisk/magisk";
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

export function developerRuntime(vm: KernelHandle, env: Record<string, string>, signal: AbortSignal) {
	async function run(cmd: string, input?: Uint8Array) {
		const r = await vm.exec("/system/bin/sh", ["-ec", cmd], {
			user: "root", env, input, signal: AbortSignal.any([signal, AbortSignal.timeout(input && input.length > 32_000_000 ? 600000 : 180000)]),
		});
		if (r.exitCode !== 0) throw new Error((r.stderr || r.stdout || "Android 命令失败").trim().slice(-260));
		return r.stdout.trim();
	}
	async function put(path: string, bytes: ArrayBuffer) {
		await run(`umask 077; cat > ${path}; test "$(wc -c < ${path})" -eq ${bytes.byteLength}`, new Uint8Array(bytes));
	}
	async function status() {
		const raw = await run(`id -u
if pidof magiskd >/dev/null; then ${magisk} -v; else echo -; fi
getprop ro.dalvik.vm.native.bridge
if pidof lspd >/dev/null; then ${mod}/lspctl --json status; else echo -; fi`);
		const [uid, v, bridge, json] = raw.split(/\r?\n/);
		if (!uid || !v || !json) throw new Error("状态不完整");
		const state = json === "-" ? null : JSON.parse(json);
		const d = state?.ok && state.data;
		const loaded = !!(d?.daemonRunning && d.systemServerRequested && !d.safeMode);
		return { loaded: loaded && v !== "-" && !!bridge?.startsWith("libzygisk.so"), values: [
			uid === "0" ? "Root" : "普通用户", v.split(":")[0] === "-" ? "未运行" : v.split(":")[0]!,
			bridge?.startsWith("libzygisk.so") ? "已配置" : "未配置",
			loaded ? d.versionName + " · 已桥接" : d?.safeMode ? "安全模式" : d?.daemonRunning ? "等待桥接" : "未运行",
		] as string[] };
	}
	async function installLocalTools(progress: (s: string) => void) {
		progress("检查 JsxposedX 6.1.3");
		if (!await run("pm path com.jsxposed.x || true")) {
			progress("安装 JsxposedX 6.1.3");
			const app = await asset("app-api101-release.apk", signal);
			await run("cmd package install -S " + app.byteLength, new Uint8Array(app));
			await run("pm path com.jsxposed.x | grep -q '^package:'");
		}
		const id = "jsxposedx-frida";
		const installed = await run(`for dir in /data/adb/modules /data/adb/modules_update; do
if test -f "$dir/${id}/module.prop"; then echo present; fi
done`);
		if (!installed) {
			progress("安装 JsxposedxFrida 2.0.1");
			const archive = await asset("JsxposedxFrida-v2.0.1-zygisk-release.zip", signal);
			const file = "/data/adb/wasmdroidx/jsxposedx.zip";
			await put(file, archive);
			await run(`${magisk} --install-module ${file}`);
			await run(`rm -f ${file}`);
		}
	}
	async function start(progress: (s: string) => void) {
		progress("校验本机开发组件");
		const [apk, zip] = await Promise.all([asset("Magisk-v31.1.apk", signal), asset("LSPosed-v2.2.2-deflate.zip", signal)]);
		const blob = new Blob([apk]);
		const entries = await zipDirectory(blob);
		progress("准备 Magisk 31.1");
		await run("mkdir -p /data/adb/magisk /data/adb/lspd /data/adb/wasmdroidx; chmod 700 /data/adb/wasmdroidx; touch /data/adb/lspd/skip_telemetry");
		for (const name of ["busybox", "magisk", "magiskboot", "magiskinit", "magiskpolicy", "util_functions.sh", "module_installer.sh", "boot_patch.sh", "app_functions.sh"]) {
			const file = name.endsWith(".sh") ? "assets/" + name : "lib/arm64-v8a/lib" + name + ".so";
			const entry = entries.find(e => e.name === file);
			if (!entry) throw new Error(file);
			await put("/data/adb/magisk/" + name, await new Response(await zipEntryStream(blob, entry)).arrayBuffer());
		}
		await run(`cd /data/adb/magisk
chmod 755 busybox magisk magiskboot magiskinit magiskpolicy
./magiskpolicy --load /odm/etc/selinux/precompiled_sepolicy --magisk --live
mount -t tmpfs -o mode=755 tmpfs /debug_ramdisk
mkdir -m 0711 /debug_ramdisk/.magisk
mkdir -m 0711 /debug_ramdisk/.magisk/device
mkdir -m 0700 /debug_ramdisk/.magisk/worker
mount -t tmpfs -o mode=755 magisk /debug_ramdisk/.magisk/worker
ln -s ./magisk /debug_ramdisk/su
ln -s ./magisk /debug_ramdisk/resetprop
ln -s ./magiskpolicy /debug_ramdisk/supolicy
cp magisk ${magisk}
chmod 755 ${magisk}
chcon u:object_r:magisk_file:s0 ${magisk}
# Only choose a bin directory shared by Android apps and the guest shell.
PATH=/system/bin:/apex/com.android.runtime/bin ${magisk} --daemon
${magisk} --sqlite "REPLACE INTO settings (key,value) VALUES('zygisk',1)"`);
		progress("安装管理应用");
		if (await run("pm path com.topjohnwu.magisk || true") === "") {
			await run("cmd package install -S " + apk.byteLength, new Uint8Array(apk));
		}
		progress("准备 LSPosed 2.2.2");
		if (await run(`grep -s '^versionCode=7954$' ${mod}/module.prop || true`) === "") {
			await put("/data/adb/wasmdroidx/lsp.zip", zip);
			await run(`${magisk} --install-module /data/adb/wasmdroidx/lsp.zip`);
		}
		try {
			await installLocalTools(progress);
		} catch (e) {
			if (signal.aborted) throw e;
			console.warn("JsxposedX 预装失败", e);
			progress("JsxposedX 预装失败，继续加载基础框架");
		}
		await run(`rule=${mod}/sepolicy.rule
if test -f /data/adb/modules_update/zygisk_lsposed/sepolicy.rule; then rule=/data/adb/modules_update/zygisk_lsposed/sepolicy.rule; fi
/data/adb/magisk/magiskpolicy --load /odm/etc/selinux/precompiled_sepolicy --magisk --apply "$rule" --live
${magisk} --post-fs-data
test -x ${mod}/lspctl
test -f /system/lib64/libzygisk.so
${magisk} --service
${magisk} --boot-complete
sync`);
		progress("等待 LSPosed 服务");
		const until = Date.now() + 300000;
		while (await run("pidof lspd || true") === "") {
			if (Date.now() > until) throw new Error("LSPosed 服务启动超时");
			await wait(3000);
		}
		progress("正在重启 Android 框架，屏幕会短暂变黑");
		const old = await run("pidof system_server");
		await run("setprop ctl.restart zygote");
		const deadline = Date.now() + 300000;
		let why = "系统桥接超时";
		while (!signal.aborted && Date.now() < deadline) {
			await wait(5000);
			try {
				const pid = await run("pidof system_server || true");
				if (!pid || pid === old) continue;
				if ((await status()).loaded) {
					progress("等待 Android 桌面和管理器就绪");
					await run("command -v su && command -v magisk && magisk -V | grep -qx 31100 || exit 1");
					const home = await run("dumpsys activity activities | grep -m1 -E 'mResumedActivity|topResumedActivity' || true");
					if (home.includes("ActivityRecord")) return;
				}
			} catch (e) { why = String(e); }
		}
		throw new Error(why);
	}
	// The LSPosed manager uses its module's action, not a launcher activity.
	async function openApp(app: "Magisk" | "LSPosed" | "JsxposedX") {
		if (app === "LSPosed") {
			if (!(await status()).loaded) throw new Error("LSPosed 尚未桥接");
			await run("am broadcast -a android.telephony.action.SECRET_CODE -d android_secret_code://5776733 android");
			return;
		}
		const component = app === "Magisk" ? "com.topjohnwu.magisk/.ui.MainActivity" : "com.jsxposed.x/.MainActivity";
		const result = await run("cmd activity start-activity -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -f 0x10200000 -n " + component + " 2>&1");
		if (/Error:|Error type|Exception|Permission Denial/i.test(result)) throw new Error(app + " 未安装或无法启动");
	}
	return { start, status, openApp };
}
