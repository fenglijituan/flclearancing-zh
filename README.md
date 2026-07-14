<div align="center">

# 🍃 风力清新狂

**打开新标签页，开启一阵清新的风。**

基于 Chrome/Edge MV3 的治愈系新标签页扩展 —— 集壁纸、天气、书签、待办、白噪音、番茄钟、签到打卡、官方通知于一体的全功能仪表盘。

![License](https://img.shields.io/badge/license-MIT-3DDC97?style=flat-square)
![Manifest](https://img.shields.io/badge/Manifest-V3-5BC0EB?style=flat-square)
![Chrome](https://img.shields.io/badge/Chrome-110%2B-FFB74D?style=flat-square)
![Edge](https://img.shields.io/badge/Edge-110%2B-52B788?style=flat-square)
![Zero Dependency](https://img.shields.io/badge/dependencies-0-B39DDB?style=flat-square)
![Language](https://img.shields.io/badge/JavaScript-Vanilla-FF8FA3?style=flat-square)

</div>

---

## 📖 目录

- [✨ 功能总览](#-功能总览)
- [📸 截图预览](#-截图预览)
- [📦 安装](#-安装)
- [⌨️ 快捷键](#️-快捷键)
- [🎨 主题](#-主题)
- [🛠 技术栈](#-技术栈)
- [📁 项目结构](#-项目结构)
- [🔧 自定义](#-自定义)
- [🚀 本地开发](#-本地开发)
- [📦 打包发布](#-打包发布)
- [🤝 贡献](#-贡献)
- [📄 许可证](#-许可证)
- [💬 反馈](#-反馈)

---

## ✨ 功能总览

| 模块 | 功能 |
|------|------|
| 🌅 动态背景 | 14 张高清风景壁纸自动轮播 / 模糊与暗化滑块 / 4 种粒子飘动（落叶·雪花·花瓣·气泡）/ 时段色温自动切换 |
| 🕐 时钟问候 | 大数字时钟（时:分:秒）/ 日期星期 / 农历生肖 / 时段问候 / 自定义昵称 |
| 🔍 居中搜索 | Google/Bing/百度/DuckDuckGo 切换 / 联想建议 / Ctrl+K 聚焦 / 键盘音效 |
| 🔖 快捷书签 | 增删改查 / 拖拽排序 / 4 组分类 / 一键导入浏览器书签 / 自动获取 favicon |
| ☁️ 天气组件 | 当前温度天气风力 / 3 天预报 / 城市搜索切换 / 动态 SVG 天气图标 / 蒲福风级 |
| ✅ 待办便签 | 增删勾选 / 3 类分类（今日·工作·个人）/ 3 级优先级 / localStorage 持久化 |
| 🧰 工具集 | 计算器 / 番茄钟（专注·休息循环）/ 白噪音（雨·海·风·林）/ 随机语录 |
| 📊 数据统计 | 今日打开次数 / 完成待办数 / 风力指数（趣味随机+真实风速）/ 签到连续天数 |
| 🎨 个性化 | 8 套主题色 / 3 档字体 / 3 档布局 / 8 个组件独立开关 / 自定义 CSS 注入 / 配置导入导出 |
| 🎁 创意彩蛋 | 鼠标视差 / 点击涟漪 / 节日彩蛋（春节·圣诞·情人节等）/ 签到打卡 / 极简模式 / 全屏模式 / 名言翻转卡片 / 快捷键 |
| 🔔 官方通知 | 定时拉取远程 JSON / 仅显示最新一条 / 极简模式自动隐藏 / ID 去重 / 设置面板可控 |

---

## 📸 截图预览

> 主界面（薄荷主题）
>
> ![主界面](docs/screenshot-main.png)
>
> 设置面板
>
> ![设置面板](docs/screenshot-settings.png)
>
> 工具弹层（计算器/番茄钟/白噪音）
>
> ![工具弹层](docs/screenshot-tools.png)

> 📌 截图暂未提供，欢迎在 PR 中补充。

---

## 📦 安装

### 方式 1：从 Release 下载 zip（普通用户）

1. 在 [Releases](../../releases) 下载最新 `风力清新狂-vX.X.X.zip`
2. 解压到任意目录
3. 打开 `chrome://extensions/`（或 `edge://extensions/`）
4. 右上角开启「**开发者模式**」
5. 点「**加载已解压的扩展程序**」→ 选择解压目录

### 方式 2：克隆源码（开发者）

```bash
git clone https://github.com/fenglijituan/flclearancing-zh.git
cd flclearancing-zh
```

然后在 `chrome://extensions/` 加载已解压扩展程序，选择项目根目录。

> 💡 首次打开时浏览器会请求地理位置权限（用于天气），按需允许即可。

---

## ⌨️ 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + K` | 聚焦搜索框 |
| `Ctrl + ,` | 打开设置面板 |
| `M` | 切换极简模式 |
| `F` | 切换全屏模式 |
| `Esc` | 关闭弹层 |

---

## 🎨 主题

内置 8 套主题色：

| 主题 | 主色 | 适用场景 |
|------|------|---------|
| `mint` | 薄荷绿 + 清风蓝 | 默认 · 清新治愈 |
| `ocean` | 海蓝 + 深海 | 沉静专注 |
| `sunset` | 暖橙 + 玫红 | 黄昏温暖 |
| `forest` | 林绿 + 深森 | 自然深邃 |
| `lavender` | 薰衣草紫 | 梦幻夜读 |
| `rose` | 玫粉 + 玫红 | 浪漫温柔 |
| `aurora` | 极光绿紫 | 灵动奇幻 |
| `midnight` | 深夜蓝 | 沉浸深夜 |

---

## 🛠 技术栈

- **核心**：HTML5 + CSS3 + 原生 JavaScript (ES2020)，零依赖、零构建
- **存储**：localStorage 全量持久化
- **API**：
  - [Open-Meteo](https://open-meteo.com/)（天气，免费无 Key）
  - [Picsum](https://picsum.photos/) + Unsplash Source（壁纸）
  - DuckDuckGo Autocomplete（搜索联想）
- **字体**：Google Fonts（思源黑体 / Fraunces），系统字体兜底
- **兼容**：Chrome 110+ / Edge 110+（Manifest V3）

---

## 📁 项目结构

```
风力清新狂/
├── manifest.json              # MV3 清单
├── newtab.html                # 新标签页主页面
├── css/
│   ├── base.css               # 重置 / 变量 / 字体
│   ├── themes.css             # 8 套主题色
│   ├── layout.css             # 栅格 / 响应式
│   ├── components.css         # 卡片 / 按钮 / 弹层
│   └── animations.css         # 动画 / 粒子 / 涟漪
├── js/
│   ├── config.js              # 默认配置与常量
│   ├── utils.js               # 工具函数（防抖 / 农历 / 音效）
│   ├── storage.js             # localStorage 封装
│   ├── clock.js                # 时钟 / 问候 / 农历
│   ├── search.js              # 搜索栏 / 引擎切换 / 联想
│   ├── bookmarks.js           # 书签管理 / 拖拽 / 导入
│   ├── weather.js             # 天气 / 3天预报 / 城市
│   ├── todo.js                # 待办 / 分类 / 优先级
│   ├── tools.js               # 计算器 / 番茄钟 / 白噪音 / 语录
│   ├── stats.js               # 统计 / 风力指数
│   ├── background-effect.js   # 壁纸轮播 / 粒子 / 色温
│   ├── easter-eggs.js         # 涟漪 / 视差 / 节日 / 签到 / 全屏
│   ├── notification.js        # 官方通知窗口
│   ├── settings.js            # 设置面板逻辑
│   └── main.js                # 启动入口
├── assets/icons/              # 扩展图标 16/48/128
├── generate-icons.js          # 图标生成脚本（纯 Node）
├── .github/                   # Issue/PR 模板 + Actions
└── README.md                  # 本文件
```

---

## 🔧 自定义

### 添加自定义壁纸
编辑 [js/config.js](js/config.js) 的 `WFC.WALLPAPER_SEEDS` 数组，添加 picsum.photos 的图片 ID。

### 添加自定义语录
编辑 [js/config.js](js/config.js) 的 `WFC.QUOTES` 数组。

### 配置官方通知 URL
编辑 [js/config.js](js/config.js) 的 `notification.url` 字段。

通知 JSON 格式支持 3 种：

```json
// 格式 A：单条对象
{ "id": "msg_001", "title": "官方公告", "content": "欢迎使用", "url": "https://..." }

// 格式 B：数组（取第一条）
[{ "id": "msg_002", "title": "...", "content": "...", "url": "..." }]

// 格式 C：嵌套
{ "notifications": [{ "id": "x", "title": "...", "content": "...", "url": "..." }] }
```

| 字段 | 必需 | 说明 |
|------|------|------|
| `content` | ✅ | 通知正文 |
| `title` | ❌ | 标题，默认 "官方通知" |
| `id` | ❌ | 用于去重，相同 ID 不重复弹 |
| `url` | ❌ | 点击通知跳转链接 |

### 注入自定义 CSS
设置面板 → 自定义 CSS → 写入任意 CSS，即时生效。

### 导入/导出配置
设置面板 → 配置管理 → 导出/导入 JSON。

---

## 🚀 本地开发

无需任何构建工具，直接用浏览器加载即可调试。

如需启动本地 HTTP 服务器（用于测试远程 API）：

```bash
# Python
python -m http.server 8765

# Node.js (http-server)
npx http-server -p 8765
```

然后访问 `http://localhost:8765/newtab.html`。

### 生成扩展图标
```bash
node generate-icons.js
```
脚本会生成 16/48/128 三种尺寸的 PNG 图标到 `assets/icons/`。

---

## 📦 打包发布

### 打包成 zip（推荐用于 Release）
```bash
# PowerShell
Compress-Archive -Path manifest.json,newtab.html,css,js,assets,README.md -DestinationPath 风力清新狂-v1.0.0.zip

# Git Bash / Linux / macOS
zip -r 风力清新狂-v1.0.0.zip manifest.json newtab.html css js assets README.md
```

### 打包成 .crx（仅自用）
```bash
chrome.exe --pack-extension="d:\path\to\flclearancing-zh"
```

详见 [打包发布文档](docs/PACKAGING.md)。

---

## 🤝 贡献

欢迎提 [Issue](../../issues) 反馈 bug 或建议功能，也欢迎提 [Pull Request](../../pulls) 贡献代码。

请先阅读 [贡献指南](.github/CONTRIBUTING.md)。

### 贡献者

<a href="../../graphs/contributors">
  <img src="https://contrib.rocks/image?repo=fenglijituan/flclearancing-zh" />
</a>

---

## 📄 许可证

[MIT License](LICENSE) © 2026 风力清新狂

---

## 💬 反馈

- 🐛 [报告 Bug](../../issues/new?template=bug_report.md)
- 💡 [功能建议](../../issues/new?template=feature_request.md)
- ⭐ 喜欢就给个 Star 吧！

---

<div align="center">

**让风带走疲惫，让光照亮前路 🍃**

Made with ❤️ by 风力清新狂团队

</div>
