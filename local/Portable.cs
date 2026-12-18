// SPDX-License-Identifier: MIT
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

class Portable : Form {
    Process child;
    string url;
    Label state = new Label(), note = new Label();
    TextBox address = new TextBox();
    Button open = new Button(), stop = new Button();

    [STAThread]
    static void Main(string[] args) {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Portable(Array.IndexOf(args, "--smoke-test") >= 0));
    }

    Portable(bool smoke) {
        Text = "wasmdroidx  ·  Android 17";
        Font = new Font("Microsoft YaHei UI", 10);
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        ClientSize = new Size(478, 246);
        BackColor = Color.White;
        state.SetBounds(24, 20, 430, 35);
        state.Font = new Font(Font.FontFamily, 14, FontStyle.Bold);
        state.Text = "正在启动 Android 服务…";
        address.SetBounds(26, 66, 422, 32);
        address.ReadOnly = true;
        note.SetBounds(24, 107, 430, 65);
        note.Text = "运行时请保留此窗口。关闭前请先在网页内保存手机。";
        open.SetBounds(26, 182, 200, 40);
        open.Text = "打开浏览器";
        open.Enabled = false;
        open.BackColor = Color.FromArgb(24, 113, 80);
        open.ForeColor = Color.White;
        open.FlatStyle = FlatStyle.Flat;
        stop.SetBounds(242, 182, 206, 40);
        stop.Text = "停止服务并退出";
        Controls.AddRange(new Control[]{state, address, note, open, stop});
        open.Click += delegate { Browse(); };
        stop.Click += delegate { Close(); };
        FormClosed += delegate {
            if (child != null) {
                try { child.StandardInput.Close(); child.WaitForExit(2500); } catch (Exception) {}
                child.Dispose();
            }
        };
        Shown += async delegate {
            try {
                var dir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "runtime");
                var info = new ProcessStartInfo(Path.Combine(dir, "node.exe"), "portable-server.mjs");
                info.WorkingDirectory = dir;
                info.UseShellExecute = false;
                info.CreateNoWindow = true;
                info.RedirectStandardInput = info.RedirectStandardOutput = true;
                info.EnvironmentVariables.Remove("NODE_OPTIONS");
                info.EnvironmentVariables.Remove("NODE_PATH");
                child = Process.Start(info);
                var line = await child.StandardOutput.ReadLineAsync();
                if (IsDisposed) return;
                int port;
                if (!Int32.TryParse(line, out port) || port < 1 || port > 65535)
                    throw new IOException("请完整解压压缩包，并检查 runtime 目录。");
                address.Text = url = "http://127.0.0.1:" + port + "/";
                state.Text = "Android 17 服务已启动";
                if (port != 18497)
                    note.Text = "默认端口已占用，已使用临时地址。此地址无法读取原地址的浏览器存档。请先检查是否已经打开过启动器。";
                open.Enabled = true;
                var timer = new Timer { Interval = 1500 };
                timer.Tick += delegate {
                    if (!child.HasExited) return;
                    timer.Stop();
                    state.Text = "服务已停止，请重新启动";
                    open.Enabled = false;
                };
                timer.Start();
                if (!smoke) Browse();
            } catch (Exception e) {
                state.Text = "启动失败";
                note.Text = e.Message;
                if (smoke) { Environment.ExitCode = 1; Close(); }
            }
        };
    }

    void Browse() {
        try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); }
        catch (Exception) { note.Text = "请复制上方地址，在 Chrome 或 Edge 中打开。"; }
    }
}
