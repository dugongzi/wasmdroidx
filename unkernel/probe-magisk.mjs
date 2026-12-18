import { createKernel, createImageFromKwsparse, loadKernelModule, bundledBoot, nodeFs } from "./js/node.ts";
import { open, readFile, mkdtemp, rm, writeFile, readdir, mkdir, appendFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { LINEAGE_CMDLINE } from "./web/src/android-gpu.ts";

// Run with Node 24+ from any directory. Use the original, not remapped, EROFS.
const data = path.resolve(import.meta.dirname, "../local-data");
const kernelPath = path.resolve(process.env.KW_ANDROID_KERNEL || path.join(data, "site/_android/unkernel.wasm"));
const imagePath = path.resolve(process.env.WD_PROBE_IMAGE || path.join(data, "android-original.erofs"));
const probeDir = path.resolve(process.env.WD_PROBE_DIR || path.join(data, "magisk-probe"));
const args = process.argv.slice(2);
if (args.includes("--help")) {
  console.log(`node unkernel/probe-magisk.mjs [--check | --watch]
  KW_ANDROID_KERNEL  Android kernel: ${kernelPath}
  WD_PROBE_IMAGE     Original Android EROFS: ${imagePath}
  WD_PROBE_DIR       Logs and optional request directory: ${probeDir}
  --check            Validate inputs without booting
  --watch            Process trusted JSON requests as guest root until Ctrl+C
  Default            Boot an isolated guest, print diagnostics and exit`);
  process.exit(0);
}
if (args.length > 1 || args.some(a => !["--check", "--watch"].includes(a))) throw new Error("See --help");
for (const [file, offset, magic, key] of [
  [kernelPath, 0, "0061736d", "KW_ANDROID_KERNEL"],
  [imagePath, 1024, "e2e1f5e0", "WD_PROBE_IMAGE"],
]) {
  const fd = await open(file, "r").catch(e => { throw new Error(`${key}: ${e.message}`); });
  try {
    const bytes = Buffer.alloc(4);
    await fd.read(bytes, 0, 4, offset);
    if (bytes.toString("hex") !== magic) throw new Error(`Invalid ${key}: ${file}`);
  } finally { await fd.close(); }
}
if (args.includes("--check")) {
  console.log("Android WASM and EROFS headers OK");
  process.exit(0);
}
const watch = args.includes("--watch");
let stopping = false;
const stop = () => { stopping = true; };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
await mkdir(probeDir, { recursive: true, mode: 0o700 });
if (watch) await mkdir(path.join(probeDir, "requests"), { recursive: true, mode: 0o700 });
const tmp = await mkdtemp(path.join(tmpdir(), "wasmdroid-magisk-"));
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let vm;
try {
  const kernel = await loadKernelModule(kernelPath, { smp: true });
  const bundle = bundledBoot(kernel);
  if (!bundle.datadisk) throw new Error("Android kernel bundle has no data disk template");
  const diskPath = path.join(tmp, "data.img");
  await createImageFromKwsparse(diskPath, bundle.datadisk);
  vm = await createKernel({
    kernel, cpus: 4, memoryMiB: 2048, worker: true,
    cmdline: LINEAGE_CMDLINE, distro: imagePath, gpu: true,
    display: { width: 720, height: 1280, dpi: 320 },
    disks: [{ kind: "file", path: diskPath }],
    mounts: { "/mnt/probe": { fs: nodeFs(probeDir), readOnly: true } },
    log: msg => { void appendFile(path.join(probeDir, "sdk.log"), msg + "\n"); },
  });
  vm.onOutput(bytes => { void appendFile(path.join(probeDir, "console.log"), bytes); });
  const command = async (cmd, user = "root") => {
    const r = await vm.exec("sh", ["-c", cmd], { user, timeout: 120000 });
    process.stdout.write(`\n$ ${cmd}\n${r.stdout}${r.stderr}`);
    if (r.exitCode !== 0) throw new Error(`exit ${r.exitCode}: ${cmd}`);
    return r.stdout.trim();
  };
  for (let i = 0; i < 360; i++) {
    if (stopping) break;
    const ready = await vm.exec("getprop", ["sys.boot_completed"], { timeout: 30000 }).then(r => r.stdout.trim(), () => "");
    if (ready === "1") break;
    if (i === 359) throw new Error("Android did not finish booting within 12 minutes");
    await wait(2000);
  }
  if (stopping) throw new Error("Probe interrupted");
  await command("id; getprop ro.build.version.release; getprop ro.build.version.sdk; getprop ro.product.cpu.abi; getprop ro.boot.slot_suffix; getprop ro.bootmode; cat /proc/cmdline");
  await command("mount | grep ' on /data '");
  await command("df -h /data; ls -ld /data/adb 2>/dev/null || true; ls -l /init /system/bin/init");
  console.log("PROBE_READY", tmp);
  if (watch) await writeFile(path.join(probeDir, "ready.json"), JSON.stringify({ tmp, pid: process.pid, at: new Date().toISOString() }));
  while (watch && !stopping) {
    for (const name of (await readdir(path.join(probeDir, "requests"))).filter(n => n.endsWith(".json") && !n.endsWith(".response.json"))) {
      const file = path.join(probeDir, "requests", name);
      const req = JSON.parse(await readFile(file, "utf8"));
      const result = await vm.exec("sh", ["-c", req.command], { user: "root", timeout: req.timeout ?? 120000 }).catch(e => ({ error: String(e) }));
      await writeFile(file.replace(/\.json$/, ".response.json"), JSON.stringify(result, null, 2));
      await rm(file);
    }
    await wait(500);
  }
} finally {
  if (watch) await rm(path.join(probeDir, "ready.json"), { force: true });
  if (vm) await vm.stop({ reason: "Magisk isolated compatibility probe complete" });
  await rm(tmp, { recursive: true, force: true });
}
