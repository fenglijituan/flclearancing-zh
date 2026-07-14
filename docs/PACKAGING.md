# 打包发布指南

本文档介绍如何将「风力清新狂」打包成可分发的压缩包或 .crx 文件。

## 📋 目录

- [打 ZIP 包（推荐，用于 GitHub Release）](#打-zip-包推荐用于-github-release)
- [打 CRX 包（仅自用）](#打-crx-包仅自用)
- [发布 GitHub Release](#发布-github-release)
- [上架 Chrome Web Store（可选）](#上架-chrome-web-store可选)

---

## 打 ZIP 包（推荐，用于 GitHub Release）

### PowerShell（Windows）

```powershell
cd "d:\网站HTML\调试\浏览器清新狂"

# 打包（不含 .git / .github / docs / .trae）
Compress-Archive -Path manifest.json,newtab.html,css,js,assets,README.md,LICENSE,CHANGELOG.md `
                 -DestinationPath 风力清新狂-v1.0.0.zip -Force
```

### Git Bash / Linux / macOS

```bash
cd /d/网站HTML/调试/浏览器清新狂

zip -r 风力清新狂-v1.0.0.zip manifest.json newtab.html css js assets README.md LICENSE CHANGELOG.md \
  -x "*.git*" "*.trae*" "docs/*"
```

### 验证

```bash
# 检查 zip 内容
unzip -l 风力清新狂-v1.0.0.zip
```

应包含：
```
manifest.json
newtab.html
css/ (5 个文件)
js/ (15 个文件)
assets/icons/ (3 个 PNG)
README.md
LICENSE
CHANGELOG.md
```

---

## 打 CRX 包（仅自用）

### 方法 1：浏览器界面

1. 打开 `chrome://extensions/`
2. 开启「开发者模式」
3. 点「打包扩展程序」
4. 扩展程序根目录：`d:\网站HTML\调试\浏览器清新狂`
5. 私钥文件：**第一次留空**
6. 点「打包扩展程序」

会在上级目录生成：
- `浏览器清新狂.crx`（扩展文件）
- `浏览器清新狂.pem`（私钥，**妥善保管**）

### 方法 2：命令行

```bash
# 第一次（自动生成 pem）
chrome.exe --pack-extension="d:\网站HTML\调试\浏览器清新狂"

# 后续升级（用同一个 pem 保持扩展 ID 不变）
chrome.exe --pack-extension="d:\网站HTML\调试\浏览器清新狂" ^
           --pack-extension-key="d:\path\to\浏览器清新狂.pem"
```

Chrome 路径：
- `C:\Program Files\Google\Chrome\Application\chrome.exe`
- `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`

### ⚠️ CRX 分发限制

| 场景 | 可行 |
|------|------|
| 自己用（拖入 chrome://extensions/） | ✅ |
| 发给他人安装 | ❌ Chrome 拒绝安装未上架扩展 |
| 企业策略部署 | ✅ 需组策略配合 |
| Chrome Web Store | ❌ 上传 zip 即可，不需要 crx |

**给他人安装请用 ZIP + 「加载已解压的扩展程序」方式。**

---

## 发布 GitHub Release

### 1. 创建 Tag

```bash
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

### 2. 创建 Release

1. 在 GitHub 仓库页面点 `Releases` → `Draft a new release`
2. 选择刚推送的 tag `v1.0.0`
3. 填写 Release 标题：`🍃 风力清新狂 v1.0.0`
4. 填写 Release 说明（参考下方模板）
5. 拖入 `风力清新狂-v1.0.0.zip`
6. 点 `Publish release`

### Release 说明模板

```markdown
# 🍃 风力清新狂 v1.0.0

首个正式版本发布！

## 📦 安装

1. 下载下方的 `风力清新狂-v1.0.0.zip` 并解压
2. 打开 `chrome://extensions/`
3. 开启「开发者模式」
4. 点「加载已解压的扩展程序」→ 选择解压目录

## ✨ 新增

- 动态背景：14 张壁纸 + 4 种粒子 + 色温自动切换
- 时钟问候：大数字时钟 + 农历 + 自定义问候
- 居中搜索：4 搜索引擎 + 联想 + Ctrl+K
- 快捷书签：拖拽 + 4 分组 + 一键导入
- 天气组件：当前天气 + 3 天预报 + 城市搜索
- 待办便签：3 类分类 + 3 级优先级 + 本地持久化
- 工具集：计算器 + 番茄钟 + 白噪音 + 语录
- 数据统计：打开次数 + 完成数 + 风力指数
- 个性化：8 主题 + 3 字体 + 3 布局 + 组件开关 + 自定义 CSS
- 创意彩蛋：视差 + 涟漪 + 节日 + 签到 + 极简 + 全屏
- 官方通知：JSON 拉取 + ID 去重 + 极简联动

## ⚡ 性能优化

- 字体异步加载，首屏不阻塞
- 壁纸 sessionStorage 缓存，二次秒出
- 壁纸分辨率降到 1600×900，下载快 40%
- 粒子延迟启动，文字先渲染

## 📋 完整更新日志

见 [CHANGELOG.md](../CHANGELOG.md)
```

---

## 上架 Chrome Web Store（可选）

### 1. 注册开发者账号

- 访问 [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
- 一次性支付 $5 注册费

### 2. 准备上传

- 打 ZIP（同上，但必须包含 `assets/icons/` 完整）
- 准备：
  - 1 张 128×128 商店图标（已有）
  - 1 张 440×280 小预览图
  - 1-5 张 1280×800 大预览图
  - 简短描述（<132 字符）
  - 详细描述
  - 分类：`Productivity`
  - 语言：`中文（简体）`

### 3. 上传

1. 在 Dashboard 点 `Add new item`
2. 上传 zip
3. 填写商店信息
4. 提交审核（通常 1-3 天）

### 4. 已知限制

- MV3 扩展需 `host_permissions` 申明，本扩展仅需 `<all_urls>` for fetch
- 字体外部 CDN 可能被审核要求解释
- 用户隐私声明建议补一份 `docs/PRIVACY.md`

---

## 版本号规则

遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)：

| 类型 | 何时升级 | 示例 |
|------|---------|------|
| MAJOR | 不兼容 API 改动 | 1.0.0 → 2.0.0 |
| MINOR | 向下兼容的新功能 | 1.0.0 → 1.1.0 |
| PATCH | 向下兼容的修复 | 1.0.0 → 1.0.1 |

每次发布后：
1. 更新 [CHANGELOG.md](../CHANGELOG.md)
2. 更新 `manifest.json` 的 `version` 字段
3. 打 Tag & 推送
4. 创建 GitHub Release
