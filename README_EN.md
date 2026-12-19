<p align="center">
  <img src="unkernel/web/src/assets/wasmdroid-mascot.svg" width="112" height="112" alt="wasmdroidx" />
</p>

<h1 align="center">wasmdroidx</h1>

<p align="center">
  <b>An Android 17 development environment in your browser</b><br />
  Install APKs and debug apps with Magisk built in.
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> · <a href="#components">Components</a> · <a href="#build">Build from source</a> · <a href="#development">Development</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="docs/icons/mit.svg" alt="MIT License" /></a>
  <img src="docs/icons/android-17.svg" alt="Android 17" />
  <img src="docs/icons/wasm.svg" alt="WebAssembly" />
  <img src="docs/icons/windows.svg" alt="Windows x64" />
</p>

---

<table align="center">
  <tr>
    <th align="center" width="25%">Documentation</th>
    <th align="center" width="25%">Releases</th>
    <th align="center" width="25%">Muxue AI</th>
    <th align="center" width="25%">Qwen Work</th>
  </tr>
  <tr>
    <td align="center"><a href="https://www.yuque.com/ababa-haoqq/uzut3i/ntvfgf7osrs0gl3z"><b>User guide (Chinese)</b></a></td>
    <td align="center"><a href="https://github.com/dugongzi/wasmdroidx/releases"><b>GitHub Releases</b></a></td>
    <td align="center"><a href="https://muxueai.pro"><b>muxueai.pro</b></a></td>
    <td align="center"><a href="README_1.md"><b>Download page</b></a></td>
  </tr>
</table>

<p align="center">
  <a href="docs/screenshots/wasmdroidx-demo.png">
    <img src="docs/screenshots/wasmdroidx-demo.png" width="520" alt="The wasmdroidx phone and floating toolbar on a dark grid" />
  </a>
</p>

<a name="quick-start"></a>

## Quick start

The Linux kernel runs in WebAssembly, and WebGL 2 renders the Android desktop. The portable Windows package includes a local server.

| What you have | How to run it |
| --- | --- |
| `wasmdroidx-Windows-x64.zip` | Extract the entire archive to a writable folder and double-click `启动.exe` (Launch). Your browser opens automatically. No separate Node.js or WSL installation is required. |
| `wasmdroidx-android17.zip` | Extract the archive. In the extracted folder, run `node start.mjs` with Node.js 24 or later and open the address printed in the terminal. |
| Git checkout or GitHub source archive | Follow [Build from source](#build) to prepare the image and dependencies. Clone with Git LFS to get the large files. |

1. Use a desktop browser that supports WebAssembly and WebGL 2, such as Chrome or Edge. Keep the launcher window open and click Start on the phone.
2. The first boot can take several minutes. The screen may briefly go black when the Android framework restarts during setup. Once the desktop appears, use the toolbar below the phone to open JsxposedX, Magisk, or LSPosed. Click **⋯** for common actions and settings.
3. Drag an APK onto the page to install it. Before closing the page, export your phone as a `.wasmdroid` file. Drag it back onto the page to restore it later. Keep this file private as it may contain sign-in data.

The Windows launcher uses `127.0.0.1:18497` by default and chooses another port if that one is busy. Browser storage is specific to the site and port. If a saved phone disappears after a port change, check the original port and browser profile before importing a backup.

<a name="components"></a>

## Developer edition components

| Component | Version | Purpose |
| --- | --- | --- |
| Android / LineageOS | 17 / 24, ARM64 | Runs Android apps |
| Magisk | 31.1 | Manages root permissions and modules and enables Zygisk |
| LSPosed | 2.2.2 | Provides the Xposed framework. Open its manager from the toolbar. |
| [JsxposedX](https://jsxposed.org/) | 6.1.3, API 101 | Preinstalled Android app |
| JsxposedxFrida | 2.0.1 | Companion Zygisk module with an empty target list by default |

The apps and modules live in [dev-assets](unkernel/web/public/dev-assets). At startup, [developer-runtime.ts](unkernel/web/src/developer-runtime.ts) verifies each file it loads against its SHA-256 digest. Installing the module does not select any target apps.

**Magisk setup prompt.** This build loads Magisk after Android boots. The manager may ask you to reinstall Magisk even when previously granted root access works. Dismiss the prompt and check the app’s root permissions.

<a name="build"></a>

## Build from source

**Build on GitHub.** Open **Actions → wasmdroidx → Run workflow**, select a branch, and start the run. Once it succeeds, download `wasmdroidx-android17` or `wasmdroidx-Windows-x64` under **Artifacts**. Extract the outer archive to find the package and its SHA-256 checksum. Artifacts expire after seven days. Manual runs only build packages.

**Publishing a version.** When you push a new tag and both builds succeed, the workflow creates a GitHub Release with only a download link in the release notes. Maintainers upload the packages separately.

**Build locally**

Use Linux or Ubuntu on WSL2 with Git LFS, Node.js 24 or later, pnpm 12.14.0, and Python 3.11 or later. You need internet access for the initial clone and image download. Run subsequent commands from the repository root.

```bash
git clone https://github.com/dugongzi/wasmdroidx.git
cd wasmdroidx
git lfs pull
pnpm -C unkernel install --frozen-lockfile
pnpm -C unkernel typecheck:web
```

### 1. Prepare the kernel and system image

```bash
node local/run.mjs --prepare
```

This command downloads and verifies the base page and Android image listed in the [release manifest](local/release.json), caches them in `local-data/`, and exits.

### 2. Build and run the developer edition

```bash
bash local/package.sh
python3 -m zipfile -e release/wasmdroidx-android17.zip release/preview
node release/preview/start.mjs
```

Open the address printed in the terminal. The default is `http://127.0.0.1:8497/`. After editing the frontend, stop the preview server and repeat this step. If the checksum for `app-api101-release.apk` fails, run `git lfs pull` to fetch the full APK.

### 3. Create a portable Windows x64 package (optional)

Open Windows PowerShell at the root of the same checkout. Make sure the ZIP from step 2 is available. You need Python 3, a Windows x64 build of Node.js 24 or later with a valid OpenJS Foundation signature, and the .NET Framework 4.x C# compiler.

```powershell
.\local\package-windows.ps1
```

If the script cannot find the Node.js license, pass the path to the matching `LICENSE` file with `-NodeLicense`. The ZIP and its SHA-256 checksum are written to `release/`. The launcher is currently unsigned.

<a name="development"></a>

## Development

| Area | Where to start |
| --- | --- |
| Landing page, phone, and toolbar | [React components](unkernel/web/src/components/android) · [Layout](unkernel/web/src/android.css) |
| Chinese UI text and branding | [UI strings](unkernel/web/src/wasmdroid-text.ts) · [SVG logo](unkernel/web/src/assets/wasmdroid-mascot.svg) |
| Android startup and developer tools | [Boot sequence](unkernel/web/src/android.ts) · [Component setup](unkernel/web/src/developer-runtime.ts) |
| Standalone diagnostics | [probe-magisk.mjs](unkernel/probe-magisk.mjs) requires the original EROFS image before remapping. Run `node unkernel/probe-magisk.mjs --help` for options. |
| Local server and Windows launcher | [Server](local/serve-local.mjs) · [Launcher](local/Portable.cs) · [Packaging script](local/package-windows.ps1) |

<a name="license"></a>

## Licensing and notices

The code at the repository root is covered by the [MIT License](LICENSE). The kernel, third-party components, and bundled files retain their own licenses. See the [unkernel license](unkernel/LICENSE), [MIT license](unkernel/LICENSE-MIT), and [third-party notices](unkernel/THIRD-PARTY.md).

This independent project is not affiliated with or sponsored by Google LLC, LineageOS, or microG. Android and Google Play are trademarks of Google LLC. Android robot derivatives in this repository are based on artwork created and shared by Google and used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

## Credits

> Based on [wasmdroid](https://github.com/Aditya1404Sal/wasmdroid) by Aditya Salunkhe. Thanks to the original author and all contributors.

---

<sub>
More tutorials · <a href="https://v.douyin.com/QNQLpFL3djY/"><img src="docs/icons/douyin.svg" width="16" height="16" align="middle" alt="" />
Douyin</a> · <a href="https://b23.tv/aMujWN1"><img src="docs/icons/bili.svg" width="16" height="16" align="middle" alt="" />
Bilibili</a> · <a href="https://v.kuaishou.com/K1IWX6mR"><img src="docs/icons/kuaishou.svg" width="16" height="16" align="middle" alt="" />
Kuaishou</a> · <a href="https://xhslink.com/o/9pw8UdRkU4q"><img src="docs/icons/red.svg" width="16" height="16" align="middle" alt="" />
Xiaohongshu</a></sub>

<sub>
Ad · <a href="https://muxueai.pro/"><img src="unkernel/web/src/assets/muxue.png" width="16" height="16" align="middle" alt="" />
Muxue AI</a></sub>
