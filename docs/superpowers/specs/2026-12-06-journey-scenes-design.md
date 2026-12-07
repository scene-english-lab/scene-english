# Journey Scenes — Design

**Date:** 2026-12-06  
**Status:** Approved 2026-12-06 — implement via journey scenes plan  
**Location:** `docs/superpowers/specs/2026-12-06-journey-scenes-design.md`  
**Supersedes (curriculum spine):** day-arc inventory in `2026-11-30-wave-a-day-arc-content-design.md` and Wave A–C scene list in `2026-11-27-scene-english-design.md` for *which scenes exist and how dialogue is structured*. The overall product loop (vocab → listen → shadow → review) and stack from the 2026-11-27 design remain, except roleplay is paused.

## Intent and why

Partner wants scene practice to feel like **being inside a continuous real-world flow**, similar to KK英语学堂 immersion: not a bag of related phrases, but a first-person walkthrough of micro-steps (arrive → escalator → buy ticket → gate → wait → board → announcements → ask → transfer → exit).

Media bar is low: **Chinese step titles + English lines + Chinese gloss + click-to-play TTS**. No video/跟拍 required for v1 of this redesign.

Practice keeps **新词 / 听力 / 跟读**; **情景对话 (roleplay) is deferred** (may return later; not in session plan for journey packs).

Curriculum expands to a fixed list of **23 journey scenes** (8 life/travel + 15 foreign-company business), each with partner-authored step outlines.

## Goals

- Restructure scene content as **ordered journey steps**, each with the English you’d hear/say at that moment.
- Keep session stages: SRS (if due) → new vocab → listen → shadow → summary; **no roleplay stage**.
- Click any line (or step) to hear TTS; listen/shadow navigate by step, not one undifferentiated blob.
- Ship **subway** first as the golden template; then fill the remaining scenes from the partner’s A→B list.
- Replace the home curriculum spine with these 23 scenes (old day-arc scenes not on the list are parked).

## Non-goals

- Video, illustrated storyboards, or location photography.
- Re-enabling AI roleplay in this pass.
- Authoring all 23 packs before the partner can try the subway template.
- Native apps, multi-user, CMS.
- Grammar textbook coverage or exam prep.
- Perfect human-recorded audio (browser TTS remains fine).

## Anti-goals

- Keeping flat “highlight reel” dialogues that skip micro-steps (fails immersion).
- Blocking usable practice until every business scene is written.
- Turning listen/shadow into pure passive scroll with no checks or step structure.
- Measuring success only by word count instead of “I can follow this journey in English.”

## Constraints

- Stack stays: Next.js App Router + TypeScript + Tailwind; `localStorage` progress; browser `speechSynthesis` TTS.
- L1 bar: survival/usable beginner — short turns, high-frequency phrases, Chinese gloss always available, slow TTS first.
- Partner practices themselves first; content authored in-repo as JSON.
- Partner’s step lists are the **canonical outline** for each scene (titles and order); English lines and vocab are authored to fit those steps.
- B-group business scenes are explicitly **priority for the end goal** (外企), but A-group ships first so the template and travel spine exist before deep business packs.

## Approaches considered

| Approach | Idea | Tradeoff |
|----------|------|----------|
| **1. Journey data model + template then expand (chosen)** | Add `steps[]` to scene packs; update listen/shadow UX; drop roleplay from plan; subway golden sample; then A then B | Small product change first; scalable content; delayed full coverage |
| 2. Content-only with step labels on flat dialogue | Minimal code; mark steps in one long dialogue | Fastest to write; weak step UX; likely rewrite later |
| 3. Big-bang 23 scenes + full UI | Everything before try | Long dark time; hard to course-correct |

**Chosen:** Approach 1 (partner confirmed 2026-12-06).

## Product shape (decided)

### Curriculum (canonical)

**Group A — 生活 & 出差社交（8）**

1. 机场乘机流程 (`airport`) — 13 steps as partner listed  
2. 地铁乘坐流程 (`subway`) — 13 steps — **template scene**  
3. 酒店入住流程 (`hotel`) — 8 steps  
4. 餐厅商务简餐流程 (`business-meal`) — 8 steps  
5. 打车 / 网约车流程 (`rideshare`) — 6 steps  
6. 咖啡店点单流程 (`coffee`) — 7 steps  
7. 接待外籍同事参观公司 (`office-tour`) — 7 steps  
8. 商务聚餐告别流程 (`dinner-farewell`) — 4 steps  

**Group B — 外企商务（15，重点）**

9. 和经理 1:1 (`manager-1on1`) — 9 steps  
10. 跨部门对齐需求会议 (`cross-team-alignment`) — 9 steps  
11. 项目进度同步周会 (`weekly-sync`) — 8 steps  
12. 会议上提出不同意见 (`disagree-in-meeting`) — 7 steps  
13. 线上 Teams 发起会议邀约 (`teams-invite`) — 7 steps  
14. 向客户同步项目延期 (`client-delay`) — 9 steps  
15. 简短项目汇报 (`mini-presentation`) — 8 steps  
16. 收到上级负面反馈 (`negative-feedback`) — 7 steps  
17. 请别的团队帮忙支持 (`ask-for-support`) — 7 steps  
18. 外企线上面试流程 (`interview`) — 10 steps  
19. 发现工作出错，主动上报补救 (`report-mistake`) — 8 steps  
20. 和海外跨时区同事协作留言 (`async-timezone`) — 7 steps  
21. 会议上没听清，请求对方重复 (`ask-to-repeat`) — 5 steps  
22. 申请休假，交接工作 (`time-off-handoff`) — 7 steps  
23. 商务展会和潜在客户搭话 (`trade-show`) — 7 steps  

Exact Chinese step titles and order are locked below (Appendix: Journey step outlines). Do not reorder or rewrite titles without partner.

**Parked (not on home curriculum):** `morning-routine`, `breakfast`, `commute`, `shopping`, `directions`, `lunch-chat`, `evening-home`, and old meeting packs that don’t map 1:1 (`meeting-schedule`, `meeting-run`, `meeting-notes`, old `restaurant`). Files may remain on disk; remove from `listScenes` / day-arc inventory. Prefer **new ids** for replacements (`business-meal` vs reusing `restaurant`) so progress keys don’t falsely inherit old completion.

**Wave field:** A for scenes 1–8, B for 9–23. Old Wave C stretch list from 2026-11-27 is out of scope until this spine is usable.

### Content model

`ScenePack` becomes journey-shaped:

```ts
type JourneyStep = {
  id: string;           // e.g. "subway-s04"
  titleZh: string;      // partner step title
  turns: DialogueTurn[]; // 1–N lines for this micro-moment
};

type ScenePack = {
  id: string;
  titleZh: string;
  wave: "A" | "B" | "C";
  vocab: VocabItem[];
  steps: JourneyStep[];     // source of truth for listen/shadow
  listeningChecks: ListeningCheck[];
  // roleplay omitted / optional — not required; session plan ignores it
};
```

**Builder call — dialogue field:** Do **not** keep a parallel top-level `dialogue[]` once `steps` exist. Listen/shadow flatten `steps.flatMap(s => s.turns)` when a linear list is needed. Migrate/remove old packs when touching them; TypeScript should fail closed on missing `steps`.

**Vocab:** Still scene-level (not per-step required). Phrases should appear in step turns/examples. Target roughly 20–35 items per scene unless a short farewell scene needs fewer — builder may tune; prefer coverage of the journey over arbitrary count.

**Listening checks:** Keep scene-level multiple choice (about 4–6), questions grounded in **journey facts** (which step / what was said / what to do next), not trivia outside the pack. Pass bar stays ~80%.

**Per-step density (builder call):** Each step usually 1–4 short turns. Narrator / You / Staff / Announcement / Colleague etc. as speakers. Include both **what you hear** (signs, announcements, other people) and **what you say** when the step is interactive. Survival English; Chinese `glossZh` on every turn.

### Session UX

```
[今日场景: 地铁乘坐]
1. 复习卡片     (if due)
2. 本场新词
3. 听旅程       — navigate by step; play step / play line / play all
4. 跟读         — same step structure; click TTS per line
5. 收工小结     — no roleplay
```

- **Listen:** Show step list or current step + titleZh. Default: work through steps in order. Controls: play current step, play single line (click), slow/normal rate, show/hide English+gloss, then listening checks (can stay at end of stage).
- **Shadow:** Same step chrome; emphasize line-by-line click-to-speak / repeat.
- **Roleplay:** Remove from `buildSessionPlan` default `FULL` list (or always filter out). UI routes/components can remain dead code briefly; no need to delete API in the same PR as template if cleanup is separate — **builder call:** hide from plan in the same change set as journey listen/shadow so learners never hit a broken stage. Progress `roleplayDone` may linger unused.
- **Home grouping (builder call):** Replace morning/survival/work/evening with two groups: `life`（生活 & 出差）and `work`（外企商务）, titles matching partner’s A/B headers.

### Delivery order

1. **Types + session/plan + listen/shadow journey UI** (roleplay out of plan).  
2. **Rewrite `subway.json`** to the 13 partner steps (golden sample).  
3. Partner tries subway; tone/density corrections.  
4. Author remaining **A** scenes (airport → … → dinner-farewell), registering each on the home list as it becomes playable.  
5. Author **B** scenes 9→23 the same way.  

Partial curriculum on home is OK: show playable journey scenes only (or mark coming-soon — **builder call:** only list playable packs to avoid empty sessions).

### What stays from prior design

- SRS cards from vocab; streak; listening pass flags.  
- TTS via `speakLines` / existing helpers; extend if per-line click needs a thin wrapper.  
- Tests: update `content` / `session` / type assumptions for `steps` and no roleplay in plan.

## Builder calls (settled in this doc)

- Template scene id: `subway`.  
- New scene ids as listed above; don’t reuse old progress ids for different journeys.  
- `steps` is sole dialogue source; no parallel `dialogue[]`.  
- Roleplay out of default session plan with the UX change.  
- Home groups: `life` | `work`.  
- Home lists only playable journey packs.  
- Step titles/order locked to partner list.  
- Per-step 1–4 short turns; scene vocab ~20–35 unless scene is naturally short.  
- Old non-list scenes parked, not deleted from git necessarily.

## Open for partner (none blocking build of template)

- After subway template: confirm English tone/density before mass-authoring A/B.  
- Whether parked old scenes should ever return (default: no unless asked).

## What’s left to the builder

- Exact React structure for step navigation (accordion vs pager vs sidebar).  
- Whether listening checks appear after all steps or unlock per step (default: end of listen stage, scene-level).  
- JSON validation / tests for “every scene has `steps.length` matching the appendix outline”.  
- Migration strategy for in-browser progress keys pointing at removed scene ids (ignore orphan keys).  
- Optional later: restore roleplay against journey context.

## Appendix: Journey step outlines (canonical `titleZh`)

### A1 `airport` — 机场乘机流程
1. 抵达航站楼，查看航班指示牌  
2. 找到对应航司值机柜台，排队  
3. 柜台办理值机、托运行李  
4. 拿到登机牌，确认登机口、时间  
5. 前往安检区域，排队安检  
6. 安检完毕，进入候机大厅  
7. 查看大屏，确认航班状态  
8. 听到广播，准备登机  
9. 排队检票，登上飞机  
10. 找到座位，放置随身行李  
11. 飞机落地，等候下机  
12. 前往行李提取区，找行李转盘  
13. 拿到行李，走出航站楼  

### A2 `subway` — 地铁乘坐流程（template）
1. 走到地铁站入口  
2. 搭乘扶梯下到站厅层  
3. 查看线路图，确认目的地  
4. 自助机买票 / 调出乘车码  
5. 排队安检  
6. 刷码 / 刷票进站  
7. 跟着标识走到对应方向站台  
8. 站在安全线外等候列车  
9. 列车到站，排队上车  
10. 车厢内留意报站和线路屏幕  
11. 快到站，移步到车门附近  
12. 到站下车  
13. 跟着出站标识，刷卡出站  

### A3 `hotel` — 酒店入住流程
1. 抵达酒店大堂，走向前台  
2. 和前台工作人员打招呼  
3. 出示证件，办理入住  
4. 确认房型、退房时间、早餐信息  
5. 领取房卡，询问电梯位置  
6. 找到房间，刷卡进门  
7. 发现房间问题，致电前台  
8. 次日收拾行李，到前台退房  

### A4 `business-meal` — 餐厅商务简餐流程
1. 走到餐厅门口  
2. 接待人员上前询问人数  
3. 入座，递上菜单  
4. 询问推荐菜品、说明忌口  
5. 完成点单，等待上菜  
6. 用餐期间和同事闲聊  
7. 用餐结束，招手示意服务员  
8. 核对账单，买单  

### A5 `rideshare` — 打车 / 网约车流程
1. 在路边 / 平台叫车，等候车辆  
2. 车辆到达，核对车牌  
3. 上车，告知司机目的地  
4. 确认路线，沟通是否走某条路  
5. 途中留意路线  
6. 到达目的地，下车结算  

### A6 `coffee` — 咖啡店点单流程
1. 走到柜台前排队  
2. 轮到自己，看向店员  
3. 选择饮品、规格、甜度冰度  
4. 确认是否需要外带  
5. 付款，拿取取餐号  
6. 在一旁等候叫号  
7. 拿到饮品离开  

### A7 `office-tour` — 接待外籍同事参观公司
1. 在公司门口等候同事  
2. 见面打招呼，引导进门  
3. 前台访客登记  
4. 带着对方参观办公区  
5. 介绍各个团队区域、茶水间、会议室  
6. 带到会议室，准备开会  
7. 中途询问对方要不要喝水  

### A8 `dinner-farewell` — 商务聚餐告别流程
1. 饭局结束，大家起身  
2. 互相表达感谢今天的聚餐  
3. 互相道别，约定后续联系  
4. 目送对方离开，各自返程  

### B9 `manager-1on1` — 和经理 1:1 一对一沟通
1. 提前进入线下会议室 / Teams 线上房间  
2. 经理到场，简单寒暄几句  
3. 你主动同步本周工作进展  
4. 说出当前遇到的卡点和潜在风险  
5. 讲你想到的备选解决方案  
6. 向经理申请资源或者寻求建议  
7. 听取经理给出的反馈和要求  
8. 确认后续行动项、截止时间  
9. 感谢经理，结束会议  

### B10 `cross-team-alignment` — 跨部门对齐需求会议
1. 准时进入会议，和参会人问好  
2. 主持人说明本次会议目标和议程  
3. 我方介绍需求背景、预期目标  
4. 其他团队提出疑问、顾虑和约束  
5. 大家一起讨论可行性和排期  
6. 确认各方依赖关系  
7. 协商达成一致方案  
8. 记录每个人对应的待办事项和截止日  
9. 主持人总结结论，会议结束  

### B11 `weekly-sync` — 项目进度同步周会
1. 会议开始，轮流同步各自模块进度  
2. 汇报已经完成的工作成果  
3. 主动同步延迟、风险点  
4. 其他人提出疑问  
5. 一起讨论风险应对办法  
6. 更新项目计划  
7. 确认下周重点任务  
8. 会议收尾  

### B12 `disagree-in-meeting` — 会议上提出不同意见
1. 听完对方完整的方案介绍  
2. 礼貌开口，表示有不同想法  
3. 先肯定方案可取之处  
4. 说出你担心的风险和短板  
5. 提出你认为更好的替代思路  
6. 倾听其他人对你想法的看法  
7. 一起权衡两种方案利弊  

### B13 `teams-invite` — 线上 Teams 发起会议邀约
1. 打开日历，新建会议  
2. 添加参会同事、跨时区海外同事  
3. 挑选合适时间段，发送邀约  
4. 有人回复时间冲突  
5. 重新协调备选时间  
6. 更新会议邀请，附上会议议程  
7. 发送提醒消息  

### B14 `client-delay` — 向客户同步项目延期
1. 提前发消息约客户沟通时间  
2. 开场礼貌问候  
3. 坦诚告知项目进度会延期  
4. 客观说明延期原因，不甩锅  
5. 给出更新后的时间表和补救措施  
6. 说明我们会增加的保障动作  
7. 询问客户的担心和诉求  
8. 确认客户是否接受新计划  
9. 约定后续同步节点  

### B15 `mini-presentation` — 简短项目汇报（小 Presentation）
1. 会议轮到你做汇报  
2. 开场，简单介绍汇报主题  
3. 介绍项目背景和目标  
4. 展示数据图表，讲解结果  
5. 说明已经取得的成果  
6. 说明现存挑战  
7. 讲下一步计划  
8. 开放提问，回答大家的问题  

### B16 `negative-feedback` — 收到上级负面反馈
1. 认真听完领导指出的问题  
2. 先确认自己理解对了反馈内容  
3. 承认存在的问题  
4. 询问领导期望的改进方向  
5. 说出自己打算怎么调整  
6. 确认后续检查节点  
7. 感谢对方坦诚反馈  

### B17 `ask-for-support` — 请别的团队帮忙支持工作
1. 找到对方同事，礼貌打招呼  
2. 说明自己这边的项目背景  
3. 清晰说明我需要对方提供什么支持  
4. 说明这个需求的时间紧急程度  
5. 询问对方当前排期是否有空  
6. 如果对方压力大，一起商量替代方案  
7. 确认对方答应支持，表达感谢  

### B18 `interview` — 外企线上面试流程
1. 提前进入视频面试房间，调试设备  
2. 面试官接入，互相问好  
3. 面试官请你做自我介绍  
4. 面试官询问过往项目经历  
5. 描述项目背景、你的动作、结果  
6. 面试官提问难题、冲突、压力场景  
7. 回答个人优势、短板、求职动机  
8. 面试官询问你的薪资期望、到岗时间  
9. 轮到你向面试官提问团队和业务问题  
10. 互相感谢，结束面试  

### B19 `report-mistake` — 发现工作出错，主动上报补救
1. 自己核对工作，发现出错  
2. 评估这个错误带来的影响范围  
3. 第一时间找领导同步这件事  
4. 如实说明哪里出错了  
5. 给出你想到的补救方案  
6. 询问领导倾向哪一种处理方式  
7. 立刻执行补救动作  
8. 后续复盘，避免再次发生  

### B20 `async-timezone` — 和海外跨时区同事协作留言
1. 看到海外同事发来的消息，对方已经下班  
2. 组织文字留言  
3. 先确认收到对方信息  
4. 回答对方提出的问题  
5. 列出我这边需要对方后续协助的事项  
6. 标注我这边的时间窗口  
7. 告知对方不用立刻回复  

### B21 `ask-to-repeat` — 会议上没听清，请求对方重复
1. 对方正在发言，你没有跟上  
2. 礼貌打断，说明没有听清  
3. 请对方重复刚才的内容  
4. 对方复述之后，确认理解正确  
5. 继续跟进会议讨论  

### B22 `time-off-handoff` — 申请休假，交接工作
1. 确认休假时间段  
2. 打开系统提交休假申请  
3. 当面或者消息告知直属领导  
4. 说明休假期间紧急联系人  
5. 把手上待办事项交接给同事  
6. 设置邮箱、Teams 自动回复  
7. 休假前和团队同步完毕  

### B23 `trade-show` — 商务展会和潜在客户搭话
1. 在展位看到客户驻足观看产品  
2. 主动上前打招呼，自我介绍  
3. 询问对方公司和需求  
4. 简单介绍我们产品亮点  
5. 交换联系方式  
6. 约定会后线上跟进  
7. 礼貌道别  

## Approval gate

Nothing ships as product code for this redesign until the partner approves this design doc. After approval → `superpowers:writing-plans` for an implementation plan (template + model first; content expansion as follow-on tasks).
