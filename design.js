'use strict';

// Every source location is resolved against the same upstream commit as the reader.
Object.assign(refs, {
  agentSetup: ['创建与配置智能体', DOC+'agents-create.zh.mdx#L43'],
  agentLimits: ['Access 与并发配置', DOC+'agents-create.zh.mdx#L97'],
  sessions: ['GetLastTaskSession · 筛选可续接会话','server/pkg/db/queries/agent.sql#L1251'],
  storeKey: ['codexSessionStoreKey · 本地隔离维度','server/internal/daemon/execenv/codex_home.go#L413'],
  memoryOpt: ['codexMemoryEnabled · 原生记忆开关','server/internal/daemon/execenv/codex_memory.go#L61'],
  hermesStore: ['HermesMemoryStorePath · 记忆归属','server/internal/daemon/execenv/hermes_memory.go#L35'],
  historyTTL: ['默认保留期与回收',DOC+'daemon-runtimes.zh.mdx#L219'],
  turnDelta: ['任务与评论的冷、热读取','server/internal/daemon/prompt.go#L658'],
  providerResume: ['各工具的会话恢复条件',DOC+'providers.zh.mdx#L134'],
  coldRetry: ['重新生成冷启动回执','server/internal/daemon/daemon.go#L9983'],
  receipt: ['ContextReceipt · 交付证据','server/internal/daemon/context_receipt.go#L21'],
  receiptDB: ['按 task_id 保存回执','server/pkg/db/queries/task_context_receipt.sql#L1'],
  skillReceipt: ['在运行中核对 Skill 交付',DOC+'skills.zh.mdx#L105'],
  preserveFile: ['writeRuntimeConfigFile · 保留仓库规则','server/internal/daemon/execenv/runtime_config.go#L263'],
  enqueueIssue: ['EnqueueTaskForIssue · 创建队列记录','server/internal/service/task.go#L1262'],
  queueLock: ['SKIP LOCKED · 竞争领取','server/pkg/db/queries/agent.sql#L898'],
  evidence: ['Run 重试与工作目录',DOC+'tasks.zh.mdx#L145'],
  teamDoc: ['小队的配置与协作方式',DOC+'squads.zh.mdx#L19'],
  rosterCode: ['buildSquadLeaderBriefing · 队长指令','server/internal/handler/squad_briefing.go#L320'],
  memberBrief: ['buildSquadMemberBriefing · 成员说明','server/internal/handler/squad_briefing.go#L537'],
  teamCLI: ['squad · CLI 参数定义','server/cmd/multica/cmd_squad.go#L624'],
  teamLimit: ['直接交接的固定上限','server/internal/service/squad_handoff.go#L29'],
  teamRoute: ['成员交接路由与记账','server/internal/handler/squad_handoff.go#L133'],
  squadStage: ['工作流为小队队长入队','server/internal/service/workflow_squad_handoff.go#L12'],
  stepModel: ['Step · 处理人与流转目标','server/internal/issueworkflow/issueworkflow.go#L147'],
  workflowEntry: ['applyIssueWorkflow · 入列与交接','server/internal/handler/issue_workflow_entry.go#L50'],
  workflowGuard: ['拒绝过期步骤写入','server/internal/handler/issue_workflow_entry.go#L83'],
  stepBrief: ['生成通过、退回、阻塞指令','server/internal/issueworkflow/issueworkflow.go#L879'],
  handoffUI: ['工作流编辑器的小队选择','packages/views/workflows/handoff-form.tsx#L483']
});
const designTopics = {
 memory:{
  name:'记忆与上下文', en:'MEMORY', icon:'layers', title:'换一个 Agent，它还能记得什么？',
  intro:'Builder 刚发现中文列名在序列化时丢失。第二天继续干活，或临时换 Reviewer 接手，拿回的信息会不同。先分清谁写入、存在哪里、下一轮怎样读。',
  experiment:'会话恢复实验', experimentHint:'假设该 Issue 的授权有效、使用 Codex。选择接手的人和原机器留下的会话资料。',
  specimen:['读一条上下文回执','回执字段节选 · 教学数据','{\n  "runtime": "codex",\n  "resumed_session": false,\n  "fresh_retry": true,\n  "sources": [{ "kind": "task_prompt", "delivery": "prompt", "load": "delivered" }]\n}','这组字段描述一次恢复被拒后改走冷启动的重试。daemon 清除恢复参数、重建本轮 prompt 与 brief，并替换同一 task_id 的回执。delivered 表示输入交付到了运行时；还要在工具输出中核对模型采取的实际动作。',['coldRetry','receiptDB','skillReceipt']],
  matrix:'同一条发现，应该写在哪里？', cols:['信息与写入者','作用域与保存位置','下次怎样使用'],
  rows:[
   ['客户样本与验收口径｜产品、QA','Issue 描述、评论和关联产物由工作区保存。','有权接手该卡的人或 Agent 可以读取。把“空首列也要保留”写在卡上，跨人、跨机器都能核对。'],
   ['团队方法｜维护 Skill 的成员','工作区 Skill 保存方法和支持文件，再绑定给需要它的 Agent。单个 Agent 的长期职责写在 Instructions。','后续运行收到绑定的能力；模型是否实际读取某个文件，还要结合回执与工具输出。'],
   ['上轮推理与工具对话｜Provider','服务端保存会话标识、工作目录等线索。Codex 在执行机器的 multica-sessions 下，按守护进程 profile、Agent、Issue 等维度分隔记录。','同一 Agent、同一 Issue 的后续触发可以尝试续接。更换 Agent 后用自己的会话范围，并从共享记录重建背景。'],
   ['跨任务原生记忆｜工具本身','守护进程管理的 Codex 默认关闭原生记忆。显式设置 MULTICA_CODEX_MEMORY=1 可保留工具的原生配置。Hermes 的持久记忆目录按 Agent 与 profile 分隔。','Codex 会话与原生记忆分别控制。默认清理口径是 Codex 会话闲置 14 天、Hermes 记忆闲置 90 天。同一 Hermes 记忆文件的并行写入可能后写覆盖先写。'],
   ['代码成果｜Builder','提交、差异、测试输出和分支有各自的载体；在 Issue 上留下可访问的引用。','Reviewer 按给定提交复验。会话过期时，仍可以依照提交和样本重新建立结论。']
  ],
  guide:'给接手人留一份可重建的记录',steps:[
   ['先定义必须跨人保留的事实','在 Issue 记录复现样本、期望列名和验收人。把通用的 CSV 回归方法提炼成 Skill，绑定给 Builder 与 Tester。'],
   ['在交接点写明证据和未决项','Builder 把提交、测试命令、测试输出摘要和未覆盖的空列情况写回卡片。Reviewer 可以从这里复核，不需要进入 Builder 的终端。'],
   ['诊断“上次明明说过”','在运行日志打开上下文回执，核对 resumed_session、来源类型、交付方式和版本。unverified 表示文件已写、加载待证；回执中的字节数和指纹无法证明模型遵守了规则。'],
   ['决定是继续还是重新开始','原会话可用时先看增量。遇到会话不安全、文件缺失或旧快照时，重新读 Issue 与相关线程。需要从干净环境重试时，使用带完整 Run ID 的 rerun-task --fresh。']
  ],
  artifactTitle:'可以贴进 Issue 的交接记录',artifact:'复现样本：headers-zh-empty.csv；第一列表头为空，第二列为“地区”。\n基准行为：列数、顺序、空值必须逐项保留，重新导入后与原样本一致。\n改动证据：<提交或 PR>；回归结果：<命令、样本与输出>。\n已确认：中文列名可往返。待确认：空首列是否被导入器跳过。\n下一位 Reviewer：检查列序断言，记录实际结果后再移交人工验收。',
  traces:[
   ['服务端挑哪条会话','按 Agent 与 Issue 取候选终态运行，先看每个会话最新记录，再排除已退役及不安全候选。手动重试另按指定源 Run 处理。',['sessions','evidence']],
   ['机器上有什么','Codex 的本地会话键与原生记忆开关分开实现。Hermes 的记忆路径和会话数据库也分开管理。',['storeKey','memoryOpt','hermesStore','historyTTL']],
   ['模型本轮实际收到什么','真正续接时再看已知评论增量；增量未知时提示扫描。最近一轮缺失而退回旧会话，也要重建缺失背景。',['turnDelta','providerResume','receipt']]
  ]},
 agent:{
  name:'Agent 执行架构',en:'RUNTIME',icon:'cpu',title:'从保存 Builder，到启动一次 Codex。',
  intro:'Builder 是可复用的工作身份。它平时保存配置，接到工作才产生 Run。沿着一次修复的调用链，查看每个边界接收什么、产出什么、出问题去哪里查。',
  experiment:'沿源码追踪一次 Run',experimentHint:'选择链路节点，检查这一步的输入、输出和常见故障。节点从左到右表示本案例的执行顺序。',
  specimen:['在哪一层决定下一次工具调用？','Go 适配器接口 · 方法签名','Execute(ctx context.Context, prompt string, opts ExecOptions) (*Session, error)','Multica 决定哪位 Agent 在哪台机器接单，并准备目录、模型参数与上下文。本例由 Codex 在一次执行内根据模型输出读文件、改代码、运行测试。daemon 通过 Session.Messages 和 Session.Result 接收过程与结果。要改变跨成员分工，调整小队或工作流；要改变 Builder 的工作方法，调整指令、Skill 和工具配置。',['backend','codex','agentSetup']],
  matrix:'给 Builder 配置哪些能力？',cols:['设计决定','本案例的配置','生效边界'],
  rows:[
   ['工作地点与工具','选择在线构建机上的 Codex 运行时，再选该工具支持的模型。','同一运行时可以承载多个 Agent。运行时绑定决定实际使用哪台机器和哪款工具。'],
   ['身份和交付约束','描述写给团队；Instructions 要求只改导出逻辑、保留样本并回写测试。','描述仅展示。新配置由后续领取的运行使用。要核实指令交付，查看这次 Run 的上下文回执。'],
   ['可复用能力','绑定 csv-roundtrip Skill；如需要查询测试平台，再为支持该能力的 Provider 配相应 MCP。','Skill 交付文件与 MCP 工具调用有不同证据。配置前先查 Provider 支持表。'],
   ['调用权限和容量','本例先给交付成员调用权限，安排同一写入目录串行修改。','Agent owner 设置 Access；角色说明不会授予访问权限。Agent 默认并发上限 6，daemon 默认全局上限 20，运行还受可用槽位与任务串行条件限制。']
  ],
  guide:'从空白配置到可检验的一次执行',steps:[
   ['选择机器，再创建 Agent','在执行机安装并登录 Codex，连接 daemon；在工作区「智能体 → 新建智能体」选择在线的机器与工具。名称填写 Builder。'],
   ['把职责写进指令','粘贴下面的示例指令。把重复使用的测试方法放进 Skill，绑定给它。在 Access 中选定有权指派的成员。'],
   ['用一个小样本验收配置','建立 EXPORT-42，挂好样本和仓库后确认指派。检查 Run 是否排队、哪台机器领取、工作目录是否正确，再比较测试输出和 Issue 交付说明。'],
   ['沿边界定位失败','长时间 queued 先看绑定机器与槽位；已经 running 却没读到规则，检查上下文回执；工具报错则打开本次执行日志。分别验证队列、交付和执行三个环节。']
  ],
  artifactTitle:'可粘贴到 Builder 的 Instructions',artifact:'你负责 CSV 导出模块。收到工作先阅读任务中的样本与验收条件，再定位序列化入口。\n在项目提供的工作目录修改实现，保留未涉及的行为。为中文列名和空列分别补充往返测试。\n交付时在原任务中列出改动引用、运行过的命令、实际结果、尚未覆盖的样本。\n缺少客户样本时，写出复现所缺的输入，交给负责人补齐。按所在工作流提交审查。',
  traces:[
   ['控制面决定谁能领','队列数据和容量检查位于 Go 服务与 PostgreSQL。唤醒提示之后，机器仍要成功领取。',['enqueueIssue','claim','claimSQL','queueLock']],
   ['机器准备模型输入','daemon 组装本轮 prompt 和运行说明，按工具投递到文件或 inline 通道，并记录来源和交付证据。',['preserveFile','receipt','backend']],
   ['Provider 把执行还给平台','Backend.Execute 接收上下文和选项，返回含消息流和终态的 Session。服务端保存运行结果，回执单独按 task_id 存储。',['backend','codex','receiptDB','broadcast']]
  ]},
 team:{
  name:'Agent Team 配置',en:'SQUADS',icon:'branch',title:'让一个小队有明确的派活规则。',
  intro:'为不确定的缺陷建立 Delivery 小队。Lead 判断该找谁，Builder 修复，Tester 复验。独立 Reviewer 在下一工作流阶段介入，最终验收交给 QA 成员。',
  experiment:'同一条成员回复，会唤醒谁？',experimentHint:'假设卡片由 Delivery 小队负责，成员及运行时均有相应权限。切换协作方式和事件，比较下一位参与者。',
  specimen:['什么样的评论能派活？','评论与活动示例 · 替换花名册中的实际 ID','[@Tester](mention://agent/<tester-uuid>) 请在提交 <sha> 上复跑空首列与中文列名样本，回贴实际列序和测试结果。','队长从花名册复制带 ID 的 mention，评论触发接收者自己的 Run。队长另在 activity 记录为什么选这个成员。成员领取时有自己的 briefing，只能基于任务、团队规则和可访问的产物接手。方案需要多人同时处理时，应指定各自的工作项及汇总责任。',['rosterCode','memberBrief','teamDoc']],
  matrix:'一支可配置的研发小队',cols:['角色与归属','接手输入与产物','交接条件'],
  rows:[
   ['Lead｜小队队长 Agent','读目标、成员角色和约束；记录选人理由，发出带结构化提及的派活评论。','范围未定时询问产品；定位到导出模块后派 Builder。分配给小队时首先只给队长入队。'],
   ['Builder｜Agent 成员','输入是失败样本；产出补丁、提交引用和样本测试结果。','成员直接交接模式下，使用花名册里的提及点名 Tester。卡片仍由小队负责。'],
   ['Tester｜Agent 成员','复跑同一提交，检查列数、顺序、空列和中文编码；把证据写在同一张卡。','样本失败则带复现证据交回 Builder；实施证据齐备后交给 Lead，由其协调进入独立审查。'],
   ['QA｜人类成员','保管客户原始样本，决定真实场景是否通过。','在小队里点名人类会发通知；工作流移入人工验收列会转交负责人。两种动作的结果不同。'],
   ['Reviewer｜工作流独立 Agent','在审查列阅读提交、样本和测试可信度。','审查返工走工作流的退回目标；审查通过才将卡片交给人工验收。']
  ],
  guide:'在 Multica 里把队伍搭起来',steps:[
   ['备好可调用的 Agent','创建 Lead、Builder、Tester，并单独建 Reviewer。给它们选运行时、能力和 Access。普通成员要有权运行队长才能指派或提及该小队。'],
   ['创建小队，写好花名册','在小队页面新建 Delivery，选 Lead 为队长。队长自动成为成员。添加 Builder、Tester 与 QA，为每人写清输入、输出、上抛条件。'],
   ['选择路由规则，预览成员说明','任务类型变化大时从“由队长派活”开始；交接路径固定时可改成“成员直接交接”。在小队详情预览成员实际收到的说明，确认角色和点名对象。'],
   ['试派一张非 Backlog 卡','把 EXPORT-42 分配给小队。观察队长的第一条派活评论、被点名者的 Run 与 activity 中的评估。仅输入普通 @名字 不会产生结构化路由。']
  ],
  artifactTitle:'组队命令 · 请先替换尖括号中的 ID',artifact:'multica squad create --name "Delivery" --leader Lead\nmultica squad member add <squad-id> --member-id <builder-id> --type agent --role "修复导出逻辑，交付提交与样本测试"\nmultica squad member add <squad-id> --member-id <tester-id> --type agent --role "复验列序与空列，记录测试证据"\nmultica squad member add <squad-id> --member-id <qa-member-id> --type member --role "用原始样本验收"\nmultica squad update <squad-id> --instructions "导出实现交给 Builder；样本复核交给 Tester；需求歧义交给 QA。每次交接附提交、测试证据和未决项。" --handoff-mode direct\nmultica squad briefs <squad-id> --agent Builder',
  traces:[
   ['队长与成员各自读什么','队长的 briefing 包含系统协作协议、带 mention 标记的花名册和自定义小队指令。成员拿到自己的角色、小队指令与交接规则。',['rosterCode','memberBrief']],
   ['直接交接怎样收敛','服务按实际路由记录 squad_handoff。配对往返与单卡 24 小时交接总量分别设上限，成员失败也有交回队长的路径。',['teamRoute','teamLimit']],
   ['验证 CLI 和访问边界','创建要求名称与队长。添加成员要给真实 ID 和类型。队长的运行权限仍由 Agent Access 决定。',['teamCLI','teamDoc','agentLimits']]
  ]},
 workflow:{
  name:'工作流与验收',en:'WORKFLOWS',icon:'board',title:'把“做完了”拆成可验收的交接。',
  intro:'同一张 EXPORT-42 先由小队实施，再交给独立 Reviewer，最后由 QA 拿原文件验收。小队决定本阶段谁干活，工作流规定什么时候换负责人、什么证据可以进入下一列。',
  experiment:'驱动一张卡通过审查',experimentHint:'从实施开始。你可以结束一轮运行、提交审查、要求返工、标记阻塞或让 QA 验收。观察哪些动作创建新的 Run。',
  specimen:['一列如何编码通过与退回？','审查列的 Step 字段示例 · ID 和 QA 状态键按工作区替换','{\n  "status_key": "in_review",\n  "handler": { "type": "agent", "id": "<reviewer-uuid>" },\n  "instructions": "复跑空首列与中文表头样本，贴出实际值与预期值。",\n  "next_status_key": "<qa-status-key>",\n  "back_status_key": "in_progress"\n}','服务端把当前步骤和流转目标写入交接说明。Reviewer 运行结束只更新 Run；明确更新 Issue 状态才会进入下一列。若人已把卡移走，旧运行再尝试改变状态会遇到步骤冲突。此时应读取现状与新负责人，再决定谁来继续。',['stepModel','stepBrief','workflowGuard']],
  matrix:'案例工作流设计表',cols:['进入哪一列','处理人和进入条件','退出条件与下一步'],
  rows:[
   ['实施｜in_progress','交给 Delivery 小队，先由 Lead 接单。输入包含原样本、预期列名和仓库位置。','提交差异和测试证据后，由当前处理方移入审查列；缺少外部样本时移入 Blocked 并写明依赖。'],
   ['审查｜in_review','交给独立 Reviewer，读提交、失败样本和测试摘要。','通过移入 QA；结果不合格移回实施，并写明哪一列、哪条断言失败。'],
   ['人工验收｜自定义 QA 列','交给 QA 成员。成员列只改变负责人。','用原样本导出再导入；通过后手动移入 Done，失败则手动回实施并附样本。'],
   ['阻塞｜blocked','本例设置为不交接。保留原负责人，记录缺少的外部输入及提供者。','所缺样本到齐后，由成员明确移回先前步骤。该目标列若设了 Agent 或小队交接，会再次触发。'],
   ['完成｜done','本例设置为不交接。卡上保留最终验收评论与提交引用。','保留交付记录。模板里的通过条件、验收角色和自定义 QA 状态由团队自行配置。']
  ],
  guide:'在项目中配置并验收工作流',steps:[
   ['建一份可试验的流程','工作区 owner 或 admin 打开「设置 → 工作流 → 新建」，从研发交付模板开始。加入 QA 列；新状态先保存，再配置交接。'],
   ['为每个阶段配置处理人','实施选 Delivery 小队，审查选 Reviewer，QA 选成员，Blocked 和 Done 选不交接。给智能体步骤写进入指令、完成后进入的状态、被打回时退回的状态。'],
   ['应用到一个项目','在项目的「工作流」属性选择这份流程；按提示处理旧卡所在列。仅切换项目流程不会批量启动现有任务。多个项目共用流程时，先复制再进行项目专用调整。'],
   ['用一张卡验证三条路径','通过路径检查 QA 是否收到卡且没有新增 AI Run；返工路径检查 Builder 侧是否能找到失败样本；阻塞路径检查负责人是否仍在，以及补样本后由谁移列。']
  ],
  artifactTitle:'可粘贴到审查列的步骤说明',artifact:'输入：原始样本引用、待审提交、Builder 与 Tester 的测试摘要。\n核对：用相同提交复跑空首列和中文列名两组样本；逐项比较列数、列序和文本。\n通过：把实际结果贴回卡片，移入“人工验收”。\n返工：给出失败样本、预期值和实际值，再移回“实施”。\n阻塞：缺原始文件时标记 Blocked，在评论中点名需要谁提供什么。\n最终业务验收由 QA 使用客户原文件完成。',
  traces:[
   ['一列有哪些字段','Step 保存 status_key、handler、instructions、next_status_key 和 back_status_key。handler 可以指向 Agent、小队、成员或相对角色。',['stepModel','handoffUI']],
   ['哪一次写入触发交接','普通状态变更进入设有处理人的列，服务端解析处理人并沿用指派权限；显式指定负责人、处理人已归档等情况有独立分支。进入小队步骤会为队长保留阶段交接。',['workflowEntry','squadStage']],
   ['并发时谁说了算','带有旧步骤身份的运行试图改变一张已被移走的卡时，服务可返回 HTTP 409 与 workflow_step_moved。回读当前状态和负责人，再决定是否启动新工作。',['workflowGuard','stepBrief','workflow']]
  ]}
};

