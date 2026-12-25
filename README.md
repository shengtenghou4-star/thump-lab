# Thump Lab · 敲瓜实验室

Compare melon tap recordings and log measured Brix after cutting. No sweetness prediction.

把同一批瓜的敲击声和切开后的实测糖度放在同一张表里。

**[Open in browser · 在线体验](https://huggingface.co/spaces/shengtenghou4/thump-lab)** · [Offline ZIP · 离线包](https://github.com/shengtenghou4-star/thump-lab/releases/download/v1.0.0-rc.1/thump-lab-v1.0.0-rc.1.zip) · [Report an issue](https://github.com/shengtenghou4-star/thump-lab/issues)

Compare one tap per recording. Add weight and measured Brix now or later. Save CSV before closing the tab. No raw audio in the export and no sweetness prediction.

Download the ZIP, extract it and open index.html. Usage counters are off by default and stay in this browser when enabled.

![Thump Lab](preview.jpg)

## 快速开始

解压后直接打开 index.html。建议使用近期桌面版 Edge 或 Chrome，主功能可断网使用。

在相似环境与距离下，每个文件保留一次敲击，优先使用 WAV，0.35 到 15 秒，不超过 12 MB。录入批次代号、克重，保存后可补填实测 °Bx。示例为合成瞬态，批次均值排除示例。当前页面只在内存中保存表格，请离开前导出 CSV。

## 范围和限制

以首声道 16 kHz 解码。过短、峰值低于 0.025、达到 0.995 或峰后不足 0.2 秒会被拦截。峰后 200 ms 加 Hann 窗，搜索 60 至 300 Hz 的最强频点。1 Hz 取样网格不代表 1 Hz 的测量精度。只用于比较，不预测甜度。文件名和原始录音不进入导出。

## 数据与统计

可用简体中文、繁體中文、English、日本語、한국어、Español、Français、Deutsch、Português、Русский 和 العربية 切换主要界面。浏览器记住语言选择。清除站点数据或移动本地页面可能导致本机记录不可用。

右上角的使用统计默认关闭。开启后按 UTC 日累计打开、主要操作和业务导出次数，下次读取时只保留最近 30 个 UTC 日。导出的统计 JSON 只含产品、格式版本、三项累计值。无设备标识和后台上报。停用统计会删除计数，保留独立的业务数据。

## Build · 构建

Run `python build.py` with Python 3.10+ to rebuild the standalone index.html from the sources. Edit ui.js, common.js, style.css or locale.txt before rebuilding.

## License · 许可

[MIT](LICENSE) · v1.0.0-rc.1 · Pre-release / 发布候选版
