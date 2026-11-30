# Scene English · 场景口语

按生活 / 工作场景练习英语：学词 → 听对话 → 跟读 → AI 情景对话 → 复习。

当前可用场景：**餐厅点餐**。项目路径：`C:\soft\personal\scene-english`

## 快速开始

```bash
cd C:\soft\personal\scene-english
npm install
copy .env.example .env.local
# 编辑 .env.local，填入 OPENAI_API_KEY（没有密钥也能练听力和跟读）
npm run dev
```

浏览器打开 http://localhost:3000

## 每日怎么用

1. 首页点「开始今日练习」
2. 按步骤完成约 1 小时闭环
3. 听力检查通过后解锁情景对话
4. 生词会进入本地复习（浏览器 localStorage）

## 脚本

- `npm run dev` — 开发
- `npm test` — 单元测试
- `npm run build` — 生产构建

## 文档

- 设计：`docs/superpowers/specs/2026-11-27-scene-english-design.md`
- 计划：`docs/superpowers/plans/2026-11-27-scene-english-mvp.md`
