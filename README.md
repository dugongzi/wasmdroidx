<p align="center">
  <img src="unkernel/web/src/assets/wasmdroid-mascot.svg" width="112" height="112" alt="wasmdroidx" />
</p>

<h1 align="center">wasmdroidx</h1>

<p align="center">
  <b>浏览器里的 Android 17 开发环境</b><br />
  内置 Magisk 环境，支持安装 APK 和调试应用。
</p>

<p align="center">
  <b>简体中文</b> · <a href="README_EN.md">English</a>
</p>

<p align="center">
  <a href="#quick-start">快速启动</a> · <a href="#components">内置组件</a> · <a href="#build">源码构建</a> · <a href="#development">二次开发</a>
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
    <th align="center" width="25%">文档</th>
    <th align="center" width="25%">版本发布</th>
    <th align="center" width="25%">沐雪 AI</th>
    <th align="center" width="25%">环境配置提示词</th>
  </tr>
  <tr>
    <td align="center"><a href="https://www.yuque.com/ababa-haoqq/uzut3i/ntvfgf7osrs0gl3z"><b>使用教程</b></a></td>
    <td align="center"><a href="https://github.com/dugongzi/wasmdroidx/releases"><b>GitHub Releases</b></a></td>
    <td align="center"><a href="https://muxueai.pro"><b>muxueai.pro</b></a></td>
    <td align="center"><a href="README_1.md"><b>获取</b></a></td>
  </tr>
</table>

<p align="center">
  <a href="docs/screenshots/wasmdroidx-demo.png">
    <img src="docs/screenshots/wasmdroidx-demo.png" width="520" alt="wasmdroidx 深色网格背景下的虚拟手机与底部浮动工具栏" />
  </a>
</p>

<a name="quick-start"></a>

## 快速启动

Linux 内核通过 WebAssembly 运行，Android 桌面使用 WebGL 2 渲染。Windows 免安装包自带本地服务，解压即可启动。

| 手上的文件                   | 怎么运行                                                                                |
|------------------------------|-----------------------------------------------------------------------------------------|
| `wasmdroidx-Windows-x64.zip` | 完整解压到可写目录，双击 `启动.exe`。浏览器会自动打开，无需另装 Node.js 或 WSL。        |
| `wasmdroidx-android17.zip`   | 完整解压，在解压目录用 Node.js 24 或更高版本运行 `node start.mjs`，打开终端显示的地址。 |
| Git 仓库或 GitHub 源码压缩包 | 按下方[从源码构建](#build)准备镜像和依赖。建议用 Git 克隆，以便拉取大文件。             |

1. 使用支持 WebAssembly 和 WebGL 2 的桌面浏览器，如 Chrome 或 Edge。保留启动窗口，点击网页上的启动按钮。
2. 首次启动需要几分钟。开发组件初始化时会重启 Android 框架，屏幕可能短暂变黑。桌面就绪后，可从手机下方的浮动条打开
   JsxposedX、Magisk 和 LSPosed。点击「⋯」可打开常用操作与设置。
3. 把 APK 拖到页面上安装。退出前可将手机导出为 `.wasmdroid` 文件，下次拖回页面恢复。存档可能含有登录信息，请妥善保管。

Windows 启动器默认监听 `127.0.0.1:18497`，端口被占用时会自动换端口。浏览器按站点地址和端口区分存储。如果换端口后看不到之前的手机，请先确认原来的端口和浏览器配置，再尝试导入存档。

<a name="components"></a>

## 开发者版内置组件

| 组件                               | 版本           | 用途                                   |
|------------------------------------|----------------|----------------------------------------|
| Android / LineageOS                | 17 / 24，ARM64 | 运行 Android 应用                      |
| Magisk                             | 31.1           | 管理 Root 授权和模块，启用 Zygisk      |
| LSPosed                            | 2.2.2          | 提供 Xposed 框架，可从浮动条打开管理器 |
| [JsxposedX](https://jsxposed.org/) | 6.1.3，API 101 | 预装的 Android 应用                    |
| JsxposedxFrida                     | 2.0.1          | 配套 Zygisk 模块，默认目标列表为空     |

应用和模块保存在 [dev-assets](unkernel/web/public/dev-assets)。启动时会按 [developer-runtime.ts](unkernel/web/src/developer-runtime.ts) 中的 SHA-256 校验加载的文件。预装模块不会自动为它选择目标应用。

**关于 Magisk 的额外设置提示**　当前版本在虚拟 Android 启动后加载 Magisk。管理器可能提示需要重新刷入，已授权的 Root
功能仍可使用。可以先取消提示，再检查应用的 Root 授权。

<a name="build"></a>

## 从源码构建

**在 GitHub 上打包**　进入 **Actions → wasmdroidx → Run workflow**，选择分支并运行。成功后，在该次运行的 **Artifacts** 中下载 `wasmdroidx-android17` 或 `wasmdroidx-Windows-x64`。解压下载的外层文件即可找到发行包和 SHA-256 校验文件。产物保留 7 天。手动运行只打包。

**发布版本**　推送新标签后，两个包构建成功时，工作流会创建对应的 GitHub Release，正文只保留下载链接。维护者需另行上传安装包。

**在本地构建**

在 Linux 或 WSL2 Ubuntu 中执行。需要 Git LFS、Node.js 24 或更高版本、pnpm 12.14.0 和 Python 3.11
或更高版本。首次克隆及下载镜像需要联网。克隆后请在仓库根目录执行后续命令。

```bash
git clone https://github.com/dugongzi/wasmdroidx.git
cd wasmdroidx
git lfs pull
pnpm -C unkernel install --frozen-lockfile
pnpm -C unkernel typecheck:web
```

### 1. 准备内核和系统镜像

```bash
node local/run.mjs --prepare
```

该命令根据[资源清单](local/release.json)下载并校验基础页面和 Android 镜像，缓存到 `local-data/` 后自动退出。

### 2. 构建并运行开发者版

```bash
bash local/package.sh
python3 -m zipfile -e release/wasmdroidx-android17.zip release/preview
node release/preview/start.mjs
```

打开终端显示的地址，默认是 `http://127.0.0.1:8497/`。修改前端后，停止预览服务并重新执行这一步。若构建时提示 `app-api101-release.apk` 校验失败，先执行 `git lfs pull`，确认拿到完整 APK。

### 3. 生成 Windows x64 免安装包（可选）

在 Windows PowerShell 中进入同一份仓库的根目录，确保上一步的 ZIP 已生成。需要 Python 3、带 OpenJS Foundation 有效签名的
Windows x64 Node.js 24+ 和 .NET Framework 4.x 的 C# 编译器。

```powershell
.\local\package-windows.ps1
```

如果脚本找不到 Node.js 的许可证，用 `-NodeLicense` 指定同版本的 `LICENSE` 文件。生成的 ZIP 和 SHA-256 校验文件位于
`release/`。当前启动器未签名。

<a name="development"></a>

## 二次开发入口

| 要改什么                  | 从哪里开始                                                                                                                            |
|---------------------------|---------------------------------------------------------------------------------------------------------------------------------------|
| 首页、手机和浮动条        | [React 组件](unkernel/web/src/components/android) · [布局样式](unkernel/web/src/android.css)                                          |
| 中文文案与图标            | [页面文案](unkernel/web/src/wasmdroid-text.ts) · [SVG 图标](unkernel/web/src/assets/wasmdroid-mascot.svg)                             |
| Android 启动与开发组件    | [启动流程](unkernel/web/src/android.ts) · [开发组件初始化](unkernel/web/src/developer-runtime.ts)                                     |
| 独立诊断                  | [probe-magisk.mjs](unkernel/probe-magisk.mjs)，运行 `node unkernel/probe-magisk.mjs --help` 查看参数。需要原始、未重排的 EROFS 镜像。 |
| 本地服务与 Windows 启动器 | [服务](local/serve-local.mjs) · [启动器](local/Portable.cs) · [打包脚本](local/package-windows.ps1)                                   |

<a name="license"></a>

## 许可与声明

仓库根目录的代码采用 [MIT 许可证](LICENSE)。内核、第三方组件和预装文件各自适用其许可证，详见 [unkernel 许可](unkernel/LICENSE)、[MIT 许可](unkernel/LICENSE-MIT)
和 [第三方声明](unkernel/THIRD-PARTY.md)。

本项目独立开发，与 Google LLC、LineageOS 和 microG 无隶属或赞助关系。Android 和 Google Play 是 Google LLC 的商标。仓库中沿用的
Android 机器人衍生图像基于 Google 创作和分享的作品，按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 使用。

## 致谢

> 本项目基于 Aditya Salunkhe 的 [wasmdroid](https://github.com/Aditya1404Sal/wasmdroid) 二次开发，感谢原作者及贡献者。

---

<sub>
更多教程　<a href="https://v.douyin.com/QNQLpFL3djY/"><img src="docs/icons/douyin.svg" width="16" height="16" align="middle" alt="" />
抖音</a> · <a href="https://b23.tv/aMujWN1"><img src="docs/icons/bili.svg" width="16" height="16" align="middle" alt="" />
B 站</a> · <a href="https://v.kuaishou.com/K1IWX6mR"><img src="docs/icons/kuaishou.svg" width="16" height="16" align="middle" alt="" />
快手</a> · <a href="https://xhslink.com/o/9pw8UdRkU4q"><img src="docs/icons/red.svg" width="16" height="16" align="middle" alt="" />
小红书</a></sub>

<sub>
广告　<a href="https://muxueai.pro/"><img src="unkernel/web/src/assets/muxue.png" width="16" height="16" align="middle" alt="" />
沐雪 AI</a></sub>
