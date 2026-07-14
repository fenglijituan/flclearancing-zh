# 贡献指南

感谢你对「风力清新狂」的关注 🍃 欢迎参与贡献！

## 📋 行为准则

请保持友善、尊重所有参与者。我们致力于营造一个开放的社区。

## 🐛 报告 Bug

1. 先在 [Issues](../../issues) 搜索是否已有人报告
2. 若没有，点击 [新建 Bug 报告](../../issues/new?template=bug_report.md)
3. 请尽量附上：
   - 浏览器与版本
   - 复现步骤
   - 截图（如有）
   - 控制台错误日志

## 💡 功能建议

提交 [功能建议](../../issues/new?template=feature_request.md)，描述：
- 你希望解决什么问题
- 期望的效果
- 是否愿意自己实现

## 🔧 提交 PR

### 1. Fork & Clone
```bash
git clone https://github.com/fenglijituan/flclearancing-zh.git
cd flclearancing-zh
git checkout -b feat/your-feature
```

### 2. 本地调试
- 在 Chrome `chrome://extensions/` 加载已解压扩展
- 修改后点扩展卡片上的「刷新」按钮即可重载

### 3. 提交规范
遵循 [Conventional Commits](https://www.conventionalcommits.org/)：

| 前缀 | 用途 | 示例 |
|------|------|------|
| `feat:` | 新功能 | `feat: 添加通知模块` |
| `fix:` | Bug 修复 | `fix: 修复时钟不刷新` |
| `docs:` | 文档 | `docs: 更新 README` |
| `style:` | 样式 | `style: 调整搜索框间距` |
| `refactor:` | 重构 | `refactor: 抽取公共工具函数` |
| `chore:` | 杂项 | `chore: 更新依赖` |

### 4. 代码风格
- **JavaScript**：ES2020 语法，2 空格缩进，单引号，无分号（与现有代码保持一致）
- **CSS**：BEM-ish 命名，CSS 变量优先
- **HTML**：语义化标签
- **注释**：复杂逻辑需加中文注释

### 5. 提交检查清单
- [ ] 已在 Chrome 与 Edge 测试
- [ ] 没有引入新的依赖
- [ ] 没有破坏现有功能
- [ ] 已更新相关文档

### 6. 推送 & 提 PR
```bash
git push origin feat/your-feature
```
然后在 GitHub 上发起 Pull Request，描述改动内容。

## 🌿 分支策略

- `main`：稳定版
- `dev`：开发版
- `feat/*`：新功能分支
- `fix/*`：修复分支
- `docs/*`：文档分支

## 📦 版本发布

由维护者按 [Semantic Versioning](https://semver.org/) 规则发布：
- `MAJOR`：不兼容的改动
- `MINOR`：向下兼容的新功能
- `PATCH`：向下兼容的修复

## 💬 联系

- 提 [Issue](../../issues) 公开讨论
- 紧急情况可在 Issue 中 @ 维护者

再次感谢你的贡献！🍃
