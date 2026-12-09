'use strict';
const topicKeys=Object.keys(designTopics);
function topicLink(key,label,cls){return anchor('design/'+key,label,cls);}
function designCards(){
 return '<section class="paths design-overview"><div class="section-heading"><div>'+eyebrow('AGENT DESIGN')+'<h2>Agent 设计室</h2></div><span class="aside-tip">用同一张交付卡设计一支研发小队</span></div><div class="topic-grid">'+topicKeys.map(k=>{const t=designTopics[k];return topicLink(k,'<span class="topic-glyph">'+icon(t.icon,22)+'</span><small>'+t.en+'</small><h3>'+t.name+'</h3><span>'+t.experiment+' '+actionArrow+'</span>','topic-card');}).join('')+'</div></section>';
}
function designPage(key){
 if(!topicKeys.includes(key))key='memory';
 const t=designTopics[key], next=topicKeys[(topicKeys.indexOf(key)+1)%topicKeys.length];
 main.innerHTML='<div class="wrap inner design">'+crumbs('Agent 设计室')+'<header class="page-title">'+eyebrow('AGENT DESIGN <b>/</b> '+t.en)+'<h1>'+t.title+'</h1><p>'+t.intro+'</p></header>'+
 '<nav class="topic-nav" aria-label="设计专题">'+topicKeys.map(k=>'<a href="#design/'+k+'" '+(k===key?'aria-current="page"':'')+'>'+icon(designTopics[k].icon,17)+designTopics[k].name+'</a>').join('')+'</nav>'+
 '<section class="design-lab"><div class="exp-heading"><div><small>EXPORT-42 · 教学模拟</small><h2>'+t.experiment+'</h2></div>'+icon(t.icon,30)+'</div><p class="exp-hint">'+t.experimentHint+'</p><div id="experiment"></div></section>'+
 '<section class="design-section"><h2>'+t.matrix+'</h2><div class="table-shell"><table><thead><tr>'+t.cols.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+v+'</th>':'<td data-col="'+t.cols[i]+'">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>'+
 '<div class="workbook"><section class="design-section"><h2>'+t.guide+'</h2><ol class="recipe">'+t.steps.map(([name,body])=>'<li><h3>'+name+'</h3><p>'+body+'</p></li>').join('')+'</ol></section>'+
 '<section class="design-section example-box"><div class="example-head"><small>团队配置示例</small><button id="copy-artifact" type="button">复制示例</button></div><h2>'+t.artifactTitle+'</h2><pre tabindex="0"><code id="artifact"></code></pre><span class="copy-status" role="status"></span></section></div>'+
 '<section class="specimen design-section"><h2>'+t.specimen[0]+'</h2><small>'+t.specimen[1]+'</small><pre tabindex="0"><code id="specimen-code"></code></pre><p>'+t.specimen[3]+'</p>'+sourceLinks(t.specimen[4])+'</section>'+
 '<section class="design-section"><h2>沿实现核对设计</h2><div class="trace-grid">'+t.traces.map(([name,body,keys])=>'<article><h3>'+name+'</h3><p>'+body+'</p>'+sourceLinks(keys)+'</article>').join('')+'</div></section>'+
 '<div class="end-nav">'+anchor('overview','返回总览','text-link')+topicLink(next,'继续 · '+designTopics[next].name+' '+actionArrow,'btn primary small')+'</div></div>';
 document.querySelector('#artifact').textContent=t.artifact;
 document.querySelector('#specimen-code').textContent=t.specimen[2];
 const copy=document.querySelector('#copy-artifact'),status=document.querySelector('.copy-status');
 copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(t.artifact);status.textContent='已复制到剪贴板。';}
   catch{const range=document.createRange();range.selectNodeContents(document.querySelector('#artifact'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='示例已选中，可使用系统复制操作。';}
 };
 ({memory:memoryLab,agent:runtimeLab,team:teamLab,workflow:workflowLab})[key](document.querySelector('#experiment'));
}
function selectControl(id,label,options){
 return '<label class="lab-field" for="'+id+'">'+label+'<select id="'+id+'">'+options.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label>';
}
function resultBox(tag,title,body,footer,nodes){
 const route=nodes.map((node,i)=>(i?'<i aria-hidden="true"></i>':'')+'<b>'+node+'</b>').join('');
 return '<div class="experiment-result"><small>'+tag+'</small><h3>'+title+'</h3><div class="signal-path" aria-label="本次路径">'+route+'</div><p>'+body+'</p><div class="observation">'+icon('code',15)+'<span>'+footer+'</span></div></div>';
}
function memoryLab(root){
 root.innerHTML='<div class="bench-grid"><div class="bench-inputs">'+selectControl('mem-owner','接手本轮的 Agent',[['same','原来的 Builder'],['other','首次接手的 Reviewer']])+selectControl('mem-history','Builder 的会话记录',[['ready','最近会话可续接'],['lost','本地会话文件已回收'],['older','只剩更早的会话']])+selectControl('mem-delta','服务端对评论增量的判断',[['changed','已发现新评论'],['empty','已确认没有新增'],['unknown','未能计算增量']])+'</div><div id="mem-result" aria-live="polite"></div></div>';
 function update(){
  const other=root.querySelector('#mem-owner').value==='other',history=root.querySelector('#mem-history').value,delta=root.querySelector('#mem-delta').value;
  const warm=!other&&history==='ready';
  root.querySelector('#mem-history').disabled=other;root.querySelector('#mem-delta').disabled=!warm;
  let title,body,foot;
  if(other){title='Reviewer 从任务记录建立自己的上下文';body='会话查询以 Agent 和 Issue 为维度。首次接手的 Reviewer 读取任务、相关讨论、交接说明与提交引用；Builder 的工具对话留在其原会话范围内。';foot='检查点：原卡上有没有样本、提交和未解决的问题？';}
  else if(history==='lost'){title='用新会话重建当前任务';body='即使数据库还留有会话标识，执行机也要能找到可用的会话文件。缺失时按冷启动读取任务及讨论，从团队写下的证据继续。';foot='检查点：看本地会话保留期、执行机器和本轮上下文回执。';}
  else if(history==='older'){title='续接较早的会话，补读缺失的一轮';body='在最近的 Codex rollout 不可用、服务端回退到旧会话的情形，旧会话有部分历史，但缺最新一轮。守护进程采用重建式读取任务和讨论。';foot='检查点：有 prior_session_id 也要核对最近一轮连续性。';}
  else if(delta==='unknown'){title='续接会话，并主动扫描讨论';body='工具会话可恢复，但服务端没有可靠计算本轮评论增量。提示会给出读取讨论的办法；不能从计数为零推断团队没说过话。';foot='条件：已续接；NewCommentsDeltaKnown 为 false。';}
  else if(delta==='empty'){title='复用会话，只处理本轮触发';body='服务端已经检查其余讨论，并确认没有新增。提示可以利用已知空增量，避免为了确认同一事实再完整扫描一遍。';foot='条件：已续接；已计算增量；额外新评论为零。';}
  else{title='沿同一会话处理新增评论';body='在原执行环境恢复 Builder 的会话，再读取触发线程和有变化的讨论。例如 QA 刚补了一个“空首列”文件，本轮应优先核对这份新样本。';foot='条件：同一 Agent 与 Issue；原会话可达；已知存在新增评论。';}
  const nodes=other?['Issue 交接记录','首次接手的 Reviewer']:warm?['可达的会话','本轮讨论提示','Builder']:history==='older'?['较早的会话','补读 Issue','Builder']:['Issue 与讨论','新会话','Builder'];
  root.querySelector('#mem-result').innerHTML=resultBox(warm?'会话续接':other?'跨 Agent 交接':'上下文重建',title,body,foot,nodes);
 }
 root.addEventListener('change',update);update();
}
const runtimeStops=[
 ['入队','业务服务','已确认的指派，Issue、Agent 与触发来源','一条 queued Run，关联目标运行时','若只保留负责人或卡仍在 Backlog，先核对启动条件。','enqueueIssue'],
 ['领取','Go 服务与 PostgreSQL','绑定运行时发起领取请求，服务检查候选与容量','符合条件的记录从 queued 变为 dispatched','检查运行时、槽位和绑定。领取查询使用行锁与 SKIP LOCKED，避免两个领取者同时取同一行。','claimSQL'],
 ['备料','Daemon / execenv','运行上下文、项目工作目录、Agent 指令及可用的会话线索','本轮工作目录、运行说明、Skill 文件与恢复决策','同一规则可能来自仓库或托管说明。先按回执核对来源、路径、版本及交付方式。','preserveFile'],
 ['调用','Provider Backend','prompt 与 ExecOptions，其中包含工作目录、模型及可用的恢复参数','Execute 返回 Session，通过 Messages 提供过程消息，通过 Result 提供最终结果','不同工具的会话与流式能力不同；遇到工具启动错误先看本次适配器的输出。','backend'],
 ['回写','Daemon 与协作服务','执行消息、结果、会话线索以及本轮上下文回执','Run 状态和可核对的记录，客户端随实时更新刷新','本次 Run 正常结束后，检查卡片是否真的执行了阶段移列，以及下一阶段负责人是否接手。','receiptDB']
];
function runtimeLab(root){
 root.innerHTML='<div class="runtime-track" aria-label="运行边界">'+runtimeStops.map((s,i)=>'<button type="button" data-stop="'+i+'"><small>0'+(i+1)+'</small>'+s[0]+'</button>').join('')+'</div><div id="runtime-readout" aria-live="polite"></div>';
 function select(i){
  const [name,owner,input,output,check,ref]=runtimeStops[i];
  root.querySelectorAll('[data-stop]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  root.querySelector('#runtime-readout').innerHTML='<div class="io-head"><h3>'+name+'</h3><span>'+owner+'</span></div><div class="io-pair"><div><small>输入</small><p>'+input+'</p></div><div><small>输出</small><p>'+output+'</p></div></div><p class="io-check"><strong>排查入口</strong> '+check+'</p>'+sourceLinks([ref]);
 }
 root.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>select(+b.dataset.stop));select(0);
}
function teamLab(root){
 root.innerHTML='<div class="bench-grid"><div class="bench-inputs">'+selectControl('team-mode','协作方式',[['leader','由队长派活'],['direct','成员直接交接']])+selectControl('team-event','Builder 在自己的小队任务上…',[['deliver','按当前协作约定交付补丁'],['mention','显式点名 Tester'],['human','显式点名人类 QA'],['silent','发进展，没有点名下一位'],['limit','尝试超过配对往返上限'],['failed','队长派出的这一轮执行失败']])+'</div><div id="team-result" aria-live="polite"></div></div>';
 function update(){
  const direct=root.querySelector('#team-mode').value==='direct', event=root.querySelector('#team-event').value;
  let who,body,proof;
  if(event==='failed'){who='Lead 处理失败';body='本例由 Lead 派出的 Builder 执行失败。队长根据失败记录决定换人、补输入还是请求人工判断。直接交接模式也有将成员委派失败送回队长的恢复路径。';proof='观察失败 Run 的原因及后续恢复活动。';}
  else if(event==='silent'){who='Lead 重新评估';body='成员报告进度却没有点名下一位，交回队长判断。对本例可先问一句“是否已写下测试证据”，再决定要不要派 Tester。';proof='观察队长后续运行与 evaluation。';}
  else if(event==='limit'){who=direct?'Lead 接管循环':'由 Lead 判断是否继续派活';body=direct?'Builder 与 Tester 已经来回 3 轮，尝试超过配对上限的交接转回队长。本卡 24 小时内成员交接也有 20 次上限。':'配对保护针对成员直接交接。队长派活模式下，本例由 Lead 审阅结果后决定下一次委派。';proof=direct?'查看 squad_handoff 中的 round_limit 或 daily_limit。':'查看小队协作模式和队长的派活记录。';}
  else if(event==='human'){who=direct?'QA 收到通知，等待人回复':'QA 收到通知，结果也回到 Lead';body=direct?'成员清楚点名人类 QA 时，系统通知 QA，等待人工回复。此时不会为被点名的人创建 AI Run。':'这是工作智能体发出的结果，且只提及人类。人收到通知，任务所属小队队长也会重新评估结果。';proof='区分消息收件人、被唤醒的智能体、任务负责人。';}
  else if(event==='mention'||direct){who='Tester 收到一次执行';body=direct?'Builder 使用花名册中的结构化提及，直接请 Tester 复跑样本。本例未达交接上限，Lead 不必额外启动。':'即使是队长派活模式，显式提及智能体通常只路由给被点名者。本例由 Builder 明确点名 Tester，不额外回退到队长。';proof='观察 Tester 新 Run 的触发评论。任务负责人仍是 Delivery。';}
  else{who='Lead 决定是否派 Tester';body='本例约定默认模式下，Builder 交付补丁并发一条无提及的结果评论。队长读证据与花名册，再点名 Tester 或向 QA 补问。';proof='有队长的评估和派活评论，然后才出现 Tester 的 Run。';}
  const nodes=event==='human'?['Builder',direct?'QA · 通知':'QA 通知 + Lead 评估']:event==='mention'||(direct&&event==='deliver')?['Builder','Tester · Run']:event==='deliver'?['Builder','Lead · 评估','Tester · 可选']:['Builder','Lead · 评估'];
  root.querySelector('#team-result').innerHTML=resultBox(direct?'成员直接交接':'由队长派活',who,body,proof,nodes);
 }
 root.addEventListener('change',update);update();
}
const flowNames={dev:'实施',review:'审查',qa:'人工验收',blocked:'阻塞',done:'已完成'};
const flowOwners={dev:'Delivery 小队',review:'Reviewer',qa:'QA 成员'};
function workflowLab(root){
 let stage,owner,runs,returnStage,runOpen,history;
 function reset(){stage='dev';owner=flowOwners.dev;runs=1;returnStage='dev';runOpen=true;history=['进入实施，Delivery 队长获得第 1 次阶段 Run。'];}
 function move(to,why){
  if(to==='blocked')returnStage=stage;
  stage=to;owner=flowOwners[to]||owner;runOpen=to==='dev'||to==='review';
  if(runOpen)runs++;
  history.push(why+'。'+(runOpen?'进入'+flowNames[to]+'，为'+owner+'新建阶段 Run #'+runs+'。':to==='qa'?'交给 QA，新增 AI Run 为 0。':'保留当前负责人，新增 AI Run 为 0。'));
 }
 function actions(){
  const list=[];
  if(runOpen)list.push(['结束这次 Run，留在本列',()=>{runOpen=false;history.push('执行正常结束。卡片仍在'+flowNames[stage]+'，没有触发下一列。');}]);
  if(stage==='dev')list.push(['提交证据，移入审查',()=>move('review','已附提交与测试结果')]);
  if(stage==='review')list.push(['要求返工',()=>move('dev','Reviewer 指出空首列断言失败')],['审查通过，交给 QA',()=>move('qa','独立审查通过')]);
  if(stage==='qa')list.push(['QA 验收通过',()=>move('done','原始样本往返验证通过')],['QA 复验失败',()=>move('dev','QA 追加失败样本')]);
  if(stage==='dev'||stage==='review')list.push(['外部样本缺失，标记阻塞',()=>move('blocked','缺少客户原始文件')]);
  if(stage==='blocked')list.push(['样本已补，移回'+flowNames[returnStage],()=>move(returnStage,'负责人确认依赖已解除')]);
  return list;
 }
 function show(){
  const list=actions();
  root.innerHTML='<div class="flow-board">'+Object.entries(flowNames).map(([id,n])=>'<div class="'+(id===stage?'here':'')+'"><small>'+n+'</small>'+(id===stage?'<strong>EXPORT-42</strong>':'<span>·</span>')+'</div>').join('')+'</div><div class="wf-status" role="status"><span>当前负责人 <b>'+owner+'</b></span><span>阶段交接已触发 <b>'+runs+' 次 Run</b></span><span>当前阶段执行 <b>'+(runOpen?'进行中':'无活动 Run')+'</b></span></div><p class="bench-note">计数只统计入列触发的运行，小队内部派活另行留痕。本例移列时结束上一阶段的活动运行。</p><div class="wf-actions">'+list.map(([name],i)=>'<button type="button" data-action="'+i+'">'+name+'</button>').join('')+'<button type="button" id="flow-reset">重新演练</button></div><ol class="event-log" aria-label="演练事件" start="'+Math.max(1,history.length-4)+'">'+history.slice(-5).map(v=>'<li>'+v+'</li>').join('')+'</ol>';
  root.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{const i=+b.dataset.action;list[i][1]();show();root.querySelector('.wf-actions button').focus({preventScroll:true});});
  root.querySelector('#flow-reset').onclick=()=>{reset();show();root.querySelector('.wf-actions button').focus({preventScroll:true});};
 }
 reset();show();
}
