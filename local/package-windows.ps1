# SPDX-License-Identifier: MIT
param([string]$NodeExe = (Get-Command node.exe).Source, [string]$NodeLicense, [switch]$Rebuild)
$ErrorActionPreference = 'Stop'
$OutputEncoding = [Text.UTF8Encoding]::new($false)
$root = Split-Path $PSScriptRoot
Set-Location -LiteralPath $root
if ($Rebuild) {
    wsl.exe -d Ubuntu --exec bash local/package.sh
    if ($LASTEXITCODE) { throw 'Web build failed' }
}
$source = Join-Path $root 'release\wasmdroidx-android17.zip'
$out = Join-Path $root 'release\wasmdroidx-Windows-x64.zip'
$sig = Get-AuthenticodeSignature -LiteralPath $NodeExe
if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notmatch 'OpenJS Foundation') { throw 'Check Node signature' }
$version = & $NodeExe -p "process.version"
if ((& $NodeExe -p "process.arch") -ne 'x64' -or [int]$version.Substring(1).Split('.')[0] -lt 24) { throw 'Need Node x64 >=24' }
if (!$NodeLicense) {
    $NodeLicense = Join-Path (Split-Path $NodeExe) 'LICENSE'
    if (!(Test-Path -LiteralPath $NodeLicense)) {
        $NodeLicense = "\\wsl.localhost\Ubuntu\home\$env:USERNAME\wasmdroid-dev\tools\node-$version-linux-x64\LICENSE"
    }
}
if (!(Test-Path -LiteralPath $NodeLicense)) { throw 'Supply matching Node LICENSE using -NodeLicense' }
$build = Join-Path $root ('local-data\portable-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $build | Out-Null
$exe = Join-Path $build (([char]0x542f).ToString() + [char]0x52a8 + '.exe')
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /target:winexe /platform:x64 /optimize+ "/out:$exe" "$PSScriptRoot\Portable.cs"
if ($LASTEXITCODE) { throw 'Launcher compilation failed' }
@'
import hashlib, pathlib, shutil, sys, zipfile
source,out,exe,node,license,server=map(pathlib.Path,sys.argv[1:7])
version=sys.argv[7]
tmp=out.with_suffix('.part')
with zipfile.ZipFile(source) as src, zipfile.ZipFile(tmp,'w') as dst:
    sums = {}
    for line in src.read('SHA256SUMS').decode().splitlines():
        digest, name = line.split('  ',1)
        if name == 'start.mjs': continue
        if '..' in name or name.startswith('/') or '\\' in name: raise ValueError(name)
        target='runtime/'+name
        sha=hashlib.sha256()
        with src.open(name) as r, dst.open(target,'w') as w:
            while data:=r.read(1048576):
                sha.update(data)
                w.write(data)
        if sha.hexdigest()!=digest: raise ValueError(name)
        sums[target]=digest
    for name,file in [(exe.name,exe),('runtime/node.exe',node),('runtime/NODE-LICENSE.txt',license),('runtime/portable-server.mjs',server)]:
        dst.write(file,name,compress_type=zipfile.ZIP_DEFLATED)
        with file.open('rb') as f: sums[name]=hashlib.file_digest(f,'sha256').hexdigest()
    dst.writestr('README.txt', ('\ufeffWindows x64 | wasmdroidx Android 17 | Node '+version+'\r\n'
        '完整解压到可写目录，双击启动.exe，浏览器会自动打开。点击手机上的启动按钮。\r\n'
        '首次启动需要数分钟，期间可能黑屏。请保留启动窗口，退出前保存手机。\r\n'
        '建议使用专用浏览器配置。存档与浏览器及端口绑定，请勿清除站点数据。\r\n'
        '内含 Magisk、LSPosed、JsxposedX、JsxposedxFrida，供测试使用。请勿登录敏感账号。\r\n'
        '启动器未签名。服务只监听本机，默认端口 18497。无需安装 Node.js 或 WSL。\r\n').encode())
    dst.writestr('SHA256SUMS',''.join(f'{v}  {k}\n' for k,v in sums.items()))
tmp.replace(out)
print(out,out.stat().st_size)
'@ | python - $source $out $exe $NodeExe $NodeLicense "$PSScriptRoot\portable-server.mjs" $version
if ($LASTEXITCODE) { throw 'Packaging failed' }
(Get-FileHash -LiteralPath $out).Hash | Set-Content -Encoding ascii "$out.sha256"
