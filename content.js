'use strict';
const REV = 'a9584bf565f8a36aa62cb8d27b54ea01dcb6b4c0';
const UPSTREAM = 'https://github.com/multica-ai/multica';
const DOC = 'apps/docs/content/docs/';
const refs = {
  vision: ['项目愿景', 'VISION.zh.md'],
  intro: ['产品概览', 'README.zh.md'],
  assign: ['指派与启动规则', DOC+'assigning-issues.zh.mdx'],
  runs: ['运行生命周期', DOC+'tasks.zh.mdx'],
  pool: ['共享智能体池', DOC+'team-agent-pool.zh.mdx'],
  workflow: ['项目工作流', DOC+'workflows.zh.mdx'],
  automation: ['自动化输出模式', DOC+'autopilots.zh.mdx'],
  arch: ['官方架构说明', DOC+'developers/architecture.zh.mdx'],
  conventions: ['共享包边界', DOC+'developers/conventions.zh.mdx'],
  runtime: ['守护进程与运行时', DOC+'daemon-runtimes.zh.mdx'],
  queue: ['CreateAgentTask · 写入队列','server/pkg/db/queries/agent.sql#L369'],
  claimSQL: ['ClaimAgentTask · 领取条件','server/pkg/db/queries/agent.sql#L839'],
  claim: ['TaskService.claimTask','server/internal/service/task.go#L3910'],
  notify: ['NotifyTaskAvailable','server/internal/daemonws/notifier.go#L24'],
  wake: ['守护进程的唤醒连接','server/internal/daemon/wakeup.go'],
  backend: ['Backend · 执行接口','server/pkg/agent/agent.go#L19'],
  codex: ['Codex 适配器','server/pkg/agent/codex.go'],
  broadcast: ['客户端事件广播','server/internal/realtime/broadcaster.go'],
  cache: ['Issue 缓存协调','packages/core/issues/cache-coordinator.ts'],
  cron: ['定时调度与幂等','server/internal/scheduler/jobs_autopilot.go#L55'],
  compose: ['自托管服务清单','docker-compose.selfhost.yml'],
  hosting: ['自托管指南','SELF_HOSTING.md'],
  collab: ['协同编辑服务','apps/collab/package.json']
};
const chapters = {
  product:{
    name:'产品方案', en:'PRODUCT', icon:'board', tone:'green', question:'人和智能体如何交接工作？',
    blurb:'从一张任务卡看懂角色、上下文与验收。', lead:'把“修一下导出按钮”写成团队可以接手的工作。谁负责、需要什么证据、什么时候算完成，都能在同一条任务上说清楚。',
    sections:[
      {tab:'工作对象', heading:'一张 Issue，可以经历多次 Run', prompt:'换了执行者，哪些信息应该留下？',
       nodes:['工作区','项目','Issue','Run'],text:'工作区容纳成员和智能体，项目组织相关工作。Issue 保存目标、讨论和负责人。智能体每执行一次就留下一条 Run，记录触发来源、工具调用、状态和结果。',
       example:'产品同学把“导出 CSV 会丢掉中文列名”写成一张卡。Builder 第一次运行定位原因，第二次运行补测试。两次记录都能从这一张卡追溯。',decision:'任务交接时，下一位负责人可以沿着 Issue 找到之前的决定，再打开具体 Run 核对执行证据。',refs:['vision','runs']},
      {tab:'团队分工',heading:'把负责人和执行地点分别选清楚',prompt:'“派给谁”和“在哪跑”由谁决定？',nodes:['成员','智能体 / 小队','绑定运行时','本机工具'],
       text:'人可以把任务分给成员、智能体或小队。小队先由队长接手，再根据分工协调成员。智能体的配置决定使用哪个工具和运行时，Access 设置决定谁可以调用它。',
       example:'团队让 Builder 负责实现、Reviewer 负责审查。给 Builder 分配修复任务后，可以在评论中 @Reviewer 检查边界条件，同时保留 Builder 的负责人身份。',decision:'如果需求还没齐，可以只分配负责人并选择“暂不开始”。这样就能先明确归属，把执行留到输入完整时。',refs:['assign','pool']},
      {tab:'交付验收',heading:'把验收条件写进任务',prompt:'智能体说“做完了”，团队该看什么？',nodes:['目标与样本','改动与测试','审核中','人工验收'],
       text:'指派前写清复现样本、期望行为和验收依据。执行中，智能体可以把结果写回评论、更新状态。默认交付流程进入审核中，项目也可以用自定义工作流规定交接顺序。',
       example:'Builder 给出变更链接和中英文样本的测试结果。QA 再用客户提供的文件验收。发现空列仍有问题时，在原卡补充样本即可继续下一轮。',decision:'Run 的 completed 只说明这一次执行正常结束。是否把 Issue 移到“已完成”，取决于这项工作的验收结果。',refs:['workflow','assign','runs']}
    ]},
  engineering:{
    name:'技术方案',en:'ENGINEERING',icon:'branch',tone:'violet',question:'一次执行怎样可靠地跑起来？',
    blurb:'跟着一次 Run 走过入队、领取与回传。',lead:'沿着一条 Run 找到三种不同的动作：把意图持久化、通知正确的机器、把执行结果还给团队。',
    sections:[
      {tab:'持久化与唤醒',heading:'先保存要做的事，再提醒执行机器',prompt:'通知发出时，哪一层已经有了记录？',nodes:['确认指派','TaskService','PostgreSQL','唤醒通知'],
       text:'符合启动条件的指派会生成 queued Run，内部实体名为 task。队列行保存智能体与运行时关联。服务端向绑定的运行时发出可领取通知，让在线机器尽快工作。',
       example:'用户点下确认后马上合上浏览器。只要运行已经入队，后台仍然持有这次执行的意图，后续领取与浏览器是否开着无关。',decision:'WebSocket 缩短等待时间。即便唤醒通知丢失，守护进程还会轮询服务端查找可领的运行。',refs:['queue','notify','wake']},
      {tab:'领取与执行',heading:'守护进程主动领取，再调用本机工具',prompt:'两次领取请求同时到达会怎样？',nodes:['运行时领取','条件更新','准备目录','Provider'],
       text:'服务端检查容量、智能体绑定与队列状态。领取 SQL 将符合条件的 queued 行更新为 dispatched。守护进程拿到执行上下文和绑定本次运行的临时凭据，准备目录后启动对应工具。',
       example:'Builder 绑定在构建机上，使用 Codex。构建机收到通知后领取工作；本地适配器把统一的执行参数转给 Codex，并把输出换成平台可理解的消息。',decision:'只有成功领取的一方才能继续这次派发。适配层统一了平台接口，每个工具的启动方式、流式输出和会话能力仍由各自实现。',refs:['claim','claimSQL','backend','codex']},
      {tab:'回传与恢复',heading:'团队能看到进展，也能从断线处恢复',prompt:'看板关掉再打开，依据什么还原状态？',nodes:['本机工具','守护进程回传','服务端记录','客户端更新'],
       text:'运行产生进度、消息和结束状态。服务端保存状态，并将变化广播给客户端。Web 和 Desktop 的共享逻辑更新或失效 TanStack Query 缓存，重连时可以重新查询。',
       example:'审查人断网时错过了最后一条实时通知。重新连接后，从服务端查询 Run 就能看到执行结果，也能回到 Issue 阅读交付说明。',decision:'失败恢复要看原因。基础设施短暂中断可能触发有限次重试；账户鉴权失败通常需要先修好配置，再手动重试。每次重试保留独立运行记录。',refs:['broadcast','cache','runs']}
    ]},
  architecture:{
    name:'架构设计',en:'ARCHITECTURE',icon:'layers',tone:'amber',question:'工作区、服务端和机器怎样连接？',
    blurb:'拆开客户端、协调服务、数据与执行边界。',lead:'从系统边界看 Multica。团队在客户端协作，Go 服务协调状态，PostgreSQL 持久化，守护进程在执行机器上驱动编程工具。',
    sections:[
      {tab:'客户端',heading:'共享业务页面，把平台能力留在入口',prompt:'为什么同一张卡能出现在浏览器和桌面端？',nodes:['Next.js / Electron','views','core + ui'],
       text:'Web 和 Desktop 共用 views 中的业务页面。core 提供 API、查询与平台无关状态，ui 提供基础组件。导航经适配器交给具体应用。Mobile 使用 Expo / React Native，有独立的页面和状态，只复用核心类型与纯函数。',
       example:'给任务增加一项数据显示时，先看 core 的查询，再看 views 的任务页面；浏览器路由留在 apps/web，桌面端窗口行为留在 apps/desktop。',decision:'服务端对象放在 TanStack Query 中，筛选、草稿与布局等界面状态由 Zustand 管理。两类状态有各自的更新来源。',refs:['arch','conventions','cache']},
      {tab:'服务与数据',heading:'请求通过 Go 服务抵达 PostgreSQL',prompt:'谁有权确认一项工作的最终状态？',nodes:['Chi / middleware','handler','service','sqlc / PostgreSQL'],
       text:'中间件处理身份和工作区边界，handler 解析请求，service 协调业务流程与事务，sqlc 执行手写 SQL。PostgreSQL 保存协作数据和运行队列。多实例部署可用 Redis 转发实时消息。',
       example:'用户刚把 Builder 换成 Reviewer，另一台电脑也打开了这张卡。客户端收到更新后可重新查询；两边都以服务端持久化的数据为准。',decision:'工作区 ID 指定查询范围，成员身份检查决定访问权限。将这两件事放到服务端，Web、Desktop 和 CLI 就能遵守同一套边界。',refs:['arch','claim','claimSQL','broadcast']},
      {tab:'执行机器',heading:'两条实时通道，连接两类消费者',prompt:'执行机器掉线，为什么看板仍能打开？',nodes:['客户端事件','Go API','守护进程通道','AI 工具'],
       text:'面向用户的 realtime 通道广播任务与评论变化。daemonws 通道负责唤醒执行机器和 daemon RPC。机器上的守护进程探测已安装的工具，注册运行时、领取运行，管理本地目录和会话。',
       example:'团队在浏览器看任务。Builder 使用另一台机器上的 Codex。那台机器短暂休眠后，看板仍可从 API 读卡；等待中的运行要等绑定运行时恢复，或由用户显式处置。',decision:'协调服务与执行地点分开后，团队可以共享工作状态，也可以选择有合适工具、权限和仓库环境的执行机器。',refs:['notify','wake','backend','runtime']},
      {tab:'部署拓扑',heading:'先定位工作区数据，再定位执行机器',prompt:'自托管时，到底要部署哪些组件？',nodes:['浏览器 / Web','Go API','PostgreSQL'],branch:'执行机器上的守护进程 ⇄ Go API',
       text:'自托管 Compose 提供 Web、Go 后端和 PostgreSQL。可选 collab 服务负责文档实时共编，可按需要接入 Redis 或对象存储。守护进程连接这套后端，在装好编程工具的电脑上执行工作。',
       example:'小组把工作区部署在团队服务器，用独立构建机运行智能体。换成托管工作区时，改由服务商维护协作服务；团队仍可连接自己的执行机器。',decision:'桌面端可以连接云端或自托管服务，并管理本机守护进程。规划部署时分别核对工作区数据位置、工具凭据所在机器和数据库备份责任。',refs:['compose','hosting','collab','intro']}
    ]}
};
const casebook = [
 {name:'修复 CSV 导出',id:'EXPORT-42',short:'从缺陷到验收',icon:'board',brief:'客户反馈导出的 CSV 丢失中文列名。团队让 Builder 修复，再由 QA 用原始样本验收。',refs:['assign','runs','claimSQL'],
  steps:[
    ['建立任务','产品同学','待办','尚未创建','把失败样本、期望列名和验收条件放进 EXPORT-42。现在团队已经知道目标，执行还没有开始。','Issue 已创建，等待指派。',0],
    ['确认指派','协调服务','待办','queued','把这张待办卡指派给 Builder 并确认启动。服务端把一次执行写进队列，随后通知绑定运行时。','Run #1 入队，目标是 Builder 的运行时。',1],
    ['领取运行','守护进程','进行中','dispatched','执行机器领取这条运行，获得本次执行上下文。平台记录领取结果，机器开始准备本地目录。','领取成功，准备启动 Codex。',2],
    ['执行修复','Builder','进行中','running','Codex 在本地修改导出逻辑，用包含中文列名的样本跑测试。守护进程持续回传输出。','示例证据：中文与英文样本均通过。',2],
    ['提交审核','Builder','审核中','completed','Builder 留下改动链接和测试结果，并把卡片移到审核中。这次 Run 已结束，卡片还在等 QA。','运行正常结束，交付物已关联到 Issue。',0],
    ['人工验收','QA','已完成','completed','QA 用客户的原始文件复验，确认列名完整，再把 Issue 移到已完成。验收动作无需新建一次运行。','验收通过，EXPORT-42 关闭。',0]
  ],
  quiz:['Run #1 已 completed，谁来决定卡片是否通过验收？',['运行队列','按团队流程负责验收的人'],'这条案例由 QA 检查原始样本，并决定任务状态。',1]},
 {name:'构建机短暂掉线',id:'BUILD-17',short:'运行时恢复',icon:'pulse',brief:'修复任务已入队，绑定的构建机在领取前掉线。观察通知、队列和运行时之间的关系。',refs:['runtime','runs','wake','claimSQL'],
  steps:[
    ['运行入队','协调服务','待办','queued','BUILD-17 的运行已写入队列，绑定 runner-a。另一台 runner-b 在线，但当前 Run 指向 runner-a。','队列记录已持久化。',1],
    ['机器掉线','运行时 A','待办','queued','runner-a 在领取前断开连接。页面照常显示 Issue，当前 Run 在重连宽限期内等待。','绑定机器未领取；运行仍在队列中。',2],
    ['恢复连接','守护进程','待办','queued','让 runner-a 在宽限期内恢复。它重建与服务端的连接，也可以通过轮询发现之前错过的运行。','runner-a 再次查询可领取项目。',2],
    ['成功领取','运行时 A','进行中','dispatched','服务端按智能体和运行时绑定筛选队列。runner-a 成功领取原来的 Run，开始准备工具。','仍然是原来的 Run，尚未发生重试。',2],
    ['执行并交付','Builder','审核中','completed','工具开始执行并交付修复。若心跳缺席和该 Run 排队时间均超过宽限期，排队运行可被标为失败。','本次模拟在宽限期内恢复并完成。',0]
  ],quiz:['runner-a 短暂离线后，这条已排队的运行会怎样？',['等待绑定运行时，或由用户显式改派','系统立刻随机交给 runner-b'],'队列记录带有运行时绑定，重新连接后仍可领取。',0]},
 {name:'工作日依赖巡检',id:'DEPS-09',short:'自动化触发',icon:'clock',brief:'每个工作日上午九点检查依赖变动。团队希望有人确认升级建议，把自动化输出设为「创建任务」。',refs:['automation','cron','runs'],
  steps:[
    ['保存规则','维护者','尚未创建','尚未创建','保存 Runbook，指定检查范围、输出格式和执行方。配置 Asia/Shanghai 时区与工作日 09:00 的时间表。','cron  0 9 * * 1-5',0],
    ['定时触发','调度器','尚未创建','尚未创建','调度器根据时区计算计划时刻，以触发器和计划时间识别同一次触发，避免重复生成。','同一触发器的同一计划时刻对应一次调度。',1],
    ['创建任务','协调服务','待办','queued','在本例的「创建任务」模式下，本次巡检获得自己的 Issue 和可追踪的 Run。维护者可以在卡片里继续讨论。','DEPS-09 已关联本次自动化记录。',1],
    ['核对依赖','巡检智能体','进行中','running','运行时领取后，智能体读取锁文件和更新说明，记录候选版本、影响范围和需要人工判断的项目。','示例产物：两项依赖更新及其测试建议。',2],
    ['审阅建议','维护者','审核中','completed','维护者打开巡检卡片，核对是否值得升级。如果改选「仅运行」，结果保存在自动化历史，触发时运行时不可用则跳过。','巡检已交付，等待团队决定是否升级。',0]
  ],quiz:['希望每次巡检都有一张可讨论的卡片，应选哪种输出？',['仅运行','创建任务'],'“创建任务”会留下 Issue、讨论和运行记录，适合人工跟进。',1]}
];
