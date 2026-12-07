# Scene English · 场景口语

按生活 / 商务旅程练习英语：学词 → 按步骤听 → 跟读 → 复习（情景对话暂不在练习流程中）。

场景按「生活 & 出差」「外企商务」两组旅程组织，每一步对应一个真实流程。另有「日常词库」按类记单词并加入复习。项目路径：`C:\soft\personal\scene-english`

## 快速开始

```bash
cd C:\soft\personal\scene-english
npm install
npm run dev
```

浏览器打开 http://localhost:3000

## 每日怎么用

1. 首页点「开始今日练习」
2. 按步骤完成学词 → 听力 → 跟读闭环
3. 生词会进入本地复习（浏览器 localStorage）

## 脚本

- `npm run dev` — 开发
- `npm test` — 单元测试
- `npm run build` — 静态导出到 `out/`（可直接托管到静态平台）

## 部署

静态部署步骤见 `docs/deploy-static.md`。手机访问需要把 `out/` 托管到公网静态平台。

## 文档

- 设计：`docs/superpowers/specs/2026-11-27-scene-english-design.md`
- 计划：`docs/superpowers/plans/2026-11-27-scene-english-mvp.md`
- 静态部署：`docs/deploy-static.md`
