'use strict';
const navItems = {overview:'学习总览', design:'Agent 设计室', product:'产品方案', engineering:'技术方案', architecture:'架构设计', lab:'案例实验室'};
const iconPaths={
 book:'<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14"/>',
 board:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18M9 8v12M15 8v12M5.5 11h1M11.5 12h1M17.5 10.5h1"/>',
 branch:'<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="6" cy="19" r="2.5"/><path d="M6 7.5v9m0-2c7 0 12-1 12-4"/>',
 layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6v6l4 2"/>',
 code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5m-4-15-3 20"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>', play:'<path d="m8 5 11 7-11 7z"/>',
 git:'<path d="M3 12h5m8 0h5"/><circle cx="12" cy="12" r="4"/>',
 ext:'<path d="M6 18 18 6M7 6h11v11"/>', bulb:'<path d="M8 16c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7zM9 20h6"/>',
 user:'<circle cx="12" cy="7" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',
 server:'<rect x="3" y="3" width="18" height="7" rx="1.7"/><rect x="3" y="14" width="18" height="7" rx="1.7"/><path d="M6 6.5h1m-1 11h1m4-11h6m-6 11h6"/>',
 cpu:'<rect x="5.5" y="5.5" width="13" height="13" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
 rewind:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>', back:'<path d="m15 5-7 7 7 7"/>',
 next:'<path d="m9 5 7 7-7 7"/>', flask:'<path d="M8 3h8m-6 0v6l-6 10a1.3 1.3 0 0 0 1 2h14a1.3 1.3 0 0 0 1-2L14 9V3M7 16h10"/>'
};
function icon(key,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+iconPaths[key]+'</svg>';}
const main=document.querySelector('#main');
const nav=document.querySelector('#main-nav');
const known=Object.keys(navItems);
const chapterIds=Object.keys(chapters);
const anchor=(route,label,cls='')=>'<a href="#'+route+'" class="'+cls+'">'+label+'</a>';
const actionArrow=icon('arrow',17);
const external=icon('ext',13);
function sourceLinks(keys){return '<div class="sources"><span>'+icon('code',16)+' 对照源码</span>'+keys.map(k=>{const [title,path]=refs[k];return '<a target="_blank" rel="noopener" href="'+UPSTREAM+'/blob/'+REV+'/'+path+'">'+title+external+'</a>';}).join('')+'</div>';}
function eyebrow(txt){return '<div class="eyebrow"><i></i>'+txt+'</div>';}
const crumbs=label=>'<div class="crumb">'+anchor('overview','学习总览')+'<span>/</span>'+label+'</div>';
nav.innerHTML=known.map(k=>anchor(k,navItems[k])).join('');
document.querySelector('#top-source').href=UPSTREAM+'/tree/'+REV;
const revision=document.querySelector('#revision');revision.href=UPSTREAM+'/commit/'+REV;revision.innerHTML=icon('git',15)+REV.slice(0,7)+' ↗';
let stopDiagram=()=>{},timer=0,activeRoute='',step=0,answer=null,playing=false;
function stopPlay(){clearTimeout(timer);playing=false;}
function home(){
 main.innerHTML='<div class="wrap"><section class="hero"><div class="hero-copy">'+eyebrow('SOURCE FIELDGUIDE <b>/</b> 源码导读')+
 '<h1>读懂 Multica 的<br><em>协作架构</em><span class="title-dot">.</span></h1>'+
 '<p>从一张交付卡出发，亲手推演 Agent 怎样续接记忆、小队怎样派活，以及一次审查如何通过或退回。</p>'+
 '<div class="actions">'+anchor('design/memory','进入 Agent 设计室 '+actionArrow,'btn primary')+anchor('product',icon('book',16)+' 基础导读','btn light')+'</div></div>'+
 '<figure class="topology"><div class="map-head"><span><i class="live"></i> 系统拓扑</span><small>SYSTEM MAP</small></div><canvas id="map" role="img" aria-label="协作拓扑。工作台通过 Go 服务指派任务，执行机器领取运行并回传结果。"></canvas><figcaption><div class="map-legend"><span><i></i>任务分派</span><span><i></i>结果回传</span></div><button id="anim" class="motion"></button></figcaption></figure></section>'+
 designCards()+'<section class="paths"><div class="section-heading"><div>'+eyebrow('LEARNING PATH')+'<h2>三层学习路径</h2></div><span class="aside-tip">从产品意图走到实现细节</span></div><div class="card-grid">'+chapterIds.map((k,i)=>{const c=chapters[k];return anchor(k,'<div class="card-meta"><span class="icon-tile">'+icon(c.icon,25)+'</span><span>'+String(i+1).padStart(2,'0')+' / '+c.en+'</span></div><h3>'+c.name+'</h3><p>'+c.blurb+'</p><span class="card-action">进入章节 '+actionArrow+'</span>','path-card '+c.tone);}).join('')+'</div></section>'+
 '<section class="lab-preview"><div class="section-heading"><div>'+eyebrow('CASE LAB')+'<h2>案例实验室</h2></div>'+anchor('lab','打开实验室 '+actionArrow,'text-link')+'</div><div class="preview-grid">'+casebook.map((c,i)=>anchor('lab/'+(i+1),'<span class="preview-icon">'+icon(c.icon,22)+'</span><span><small>'+c.id+'</small><strong>'+c.name+'</strong></span><span class="preview-arrow">'+actionArrow+'</span>','preview-card')).join('')+'</div></section></div>';
 stopDiagram=topology(document.querySelector('#map'),document.querySelector('#anim'));
}
function chapter(route,idx){
 const c=chapters[route],s=c.sections[idx];const next=chapterIds[chapterIds.indexOf(route)+1]||'lab';
 const topic={product:['memory','team','workflow'],engineering:['agent','agent','memory'],architecture:['agent','workflow','agent','team']}[route][idx];
 main.innerHTML='<div class="wrap inner '+c.tone+'">'+crumbs(c.name)+'<header class="page-title">'+eyebrow(c.en+' <b>/</b> '+c.name)+'<h1>'+c.question+'</h1><p>'+c.lead+'</p></header>'+
 '<div class="reader"><aside class="index"><div class="index-name">'+icon(c.icon,18)+' 本章目录</div>'+c.sections.map((item,i)=>'<a '+(i===idx?'aria-current="step" ':'')+'href="#'+route+'/'+(i+1)+'"><small>0'+(i+1)+'</small>'+item.tab+'</a>').join('')+'<div class="index-end">'+anchor(next,navItems[next]+actionArrow)+'</div></aside>'+
 '<article class="lesson" id="lesson"><div class="section-number">'+String(idx+1).padStart(2,'0')+' / '+String(c.sections.length).padStart(2,'0')+' · '+s.tab+'</div><h2>'+s.heading+'</h2><p class="lesson-intro">'+s.text+'</p>'+
 '<div class="flow-panel"><div class="flow-label">'+icon('branch',15)+' 关系图解</div><div class="flow">'+s.nodes.map((n,i)=>(i?'<span class="flow-arrow">→</span>':'')+'<span class="flow-node">'+n+'</span>').join('')+'</div>'+(s.branch?'<div class="flow"><span class="flow-node">'+s.branch+'</span></div>':'')+'</div>'+
 '<div class="lesson-notes"><section><h3>'+icon('book',17)+' 放进案例里</h3><p>'+s.example+'</p></section><section><h3>'+icon('bulb',17)+' '+s.prompt+'</h3><p>'+s.decision+'</p></section></div>'+sourceLinks(s.refs)+'<div class="lesson-footer">'+topicLink(topic,'深入设计 · '+designTopics[topic].name,'text-link')+anchor('lab/'+(route==='engineering'&&idx===2?2:1),icon('flask',16)+' 运行案例','text-link')+anchor(idx+1<c.sections.length?route+'/'+(idx+2):next,(idx+1<c.sections.length?'下一节 · '+c.sections[idx+1].tab:navItems[next])+' '+actionArrow,'btn primary small')+'</div></article></div></div>';
}
function lab(idx){
 const c=casebook[idx];step=0;answer=null;stopPlay();
 main.innerHTML='<div class="wrap inner lab-page">'+crumbs('案例实验室')+'<header class="page-title">'+eyebrow('CASE LAB <b>/</b> 交互演练')+'<h1>跟着一次运行，走完全程。</h1><p>选择情境，逐步观察任务状态、运行状态和当前执行者。所有案例均为浏览器中的教学模拟。</p></header>'+
 '<div class="case-tabs" aria-label="选择教学案例">'+casebook.map((x,i)=>'<a '+(i===idx?'aria-current="page" ':'')+'href="#lab/'+(i+1)+'">'+icon(x.icon,17)+x.name+'</a>').join('')+'</div>'+
 '<div class="lab-layout"><article class="sim"><div class="sim-top"><small>'+c.id+'</small><span>教学模拟</span></div><h2>'+c.name+'</h2><p class="case-brief">'+c.brief+'</p>'+
 '<div class="sim-screen"><div class="screen-title">执行链路 <span>RUN TRACE</span></div><div class="sim-actors">'+['团队工作台','协调服务','执行机器'].map((n,i)=>'<div class="actor"><span>'+icon(['user','server','cpu'][i],25)+'</span><b>'+n+'</b></div>').join('')+'</div><div class="trace-line" aria-live="off"></div></div>'+
 '<div id="step-info"></div><div class="controls"><button id="prev" class="icon-btn" aria-label="上一步">'+icon('back',17)+'</button><button id="play" class="btn primary small"></button><button id="next" class="btn light small">下一步 '+icon('next',14)+'</button><button id="reset" class="reset">'+icon('rewind',15)+' 重置</button></div></article>'+
 '<aside class="timeline"><h3>运行时间线</h3><ol>'+c.steps.map((s,i)=>'<li><button data-step="'+i+'"><i>'+String(i+1).padStart(2,'0')+'</i><span><b>'+s[0]+'</b><small>'+s[1]+'</small></span></button></li>').join('')+'</ol></aside></div>'+
 '<section class="quiz"><div class="flow-label">'+icon('bulb',17)+' 情境自测</div><h3>'+c.quiz[0]+'</h3><div class="quiz-opts">'+c.quiz[1].map((a,i)=>'<button data-answer="'+i+'">'+a+'</button>').join('')+'</div><div id="feedback" role="status"></div></section>'+sourceLinks(c.refs)+'</div>';
 function show(){
   const s=c.steps[step],end=step===c.steps.length-1;
   document.querySelectorAll('.actor').forEach((a,i)=>a.classList.toggle('active',s[6]===i));
   const trace=document.querySelector('.trace-line');trace.textContent='› '+s[5];
   document.querySelector('#step-info').innerHTML='<div class="step-heading"><small>STEP '+String(step+1).padStart(2,'0')+' / '+String(c.steps.length).padStart(2,'0')+'</small><h3>'+s[0]+'</h3></div><p>'+s[4]+'</p><div class="states"><span>任务 <b>'+s[2]+'</b></span><span>运行 <b>'+s[3]+'</b></span><span>执行者 <b>'+s[1]+'</b></span></div>';
   document.querySelectorAll('[data-step]').forEach((b,i)=>{b.setAttribute('aria-current',i===step?'step':'false');b.classList.toggle('past',i<step);});
   document.querySelector('#prev').disabled=step===0;
   document.querySelector('#next').disabled=end;
   document.querySelector('#play').innerHTML=playing?'Ⅱ　暂停':end?icon('rewind',15)+' 重播':icon('play',15)+' 自动播放';
 }
 function jump(i){stopPlay();step=i;show();}
 function schedule(){timer=setTimeout(()=>{step++;if(step===c.steps.length-1)stopPlay();show();if(playing)schedule();},3200);}
 document.querySelector('#play').onclick=()=>{if(playing){stopPlay();}else{if(step===c.steps.length-1)step=0;playing=true;schedule();}show();};
 document.querySelector('#next').onclick=()=>jump(Math.min(step+1,c.steps.length-1));
 document.querySelector('#prev').onclick=()=>jump(Math.max(step-1,0));
 document.querySelector('#reset').onclick=()=>jump(0);
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>jump(+b.dataset.step));
 document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
   answer=+b.dataset.answer;const right=answer===c.quiz[3];
   document.querySelectorAll('[data-answer]').forEach(el=>{el.classList.toggle('chosen',el===b);el.setAttribute('aria-pressed',String(el===b));});
   document.querySelector('#feedback').textContent=(right?'答对了。':'再想一想。')+c.quiz[2];
 });
 show();
}
function render(){
 const [raw,sub]=location.hash.slice(1).split('/');
 const route=known.includes(raw)?raw:'overview';
 const prev=activeRoute;activeRoute=route;stopDiagram();stopDiagram=()=>{};stopPlay();
 nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.title=navItems[route]+' · Multica 架构手册';
 const indexFor=n=>Math.min(n-1,Math.max(0,(Number.parseInt(sub,10)||1)-1));
 if(route==='overview')home();else if(route==='design')designPage(sub);else if(route==='lab')lab(indexFor(casebook.length));else chapter(route,indexFor(chapters[route].sections.length));
 if(prev!==route || !prev || route==='design'){window.scrollTo(0,0);if(prev)main.focus({preventScroll:true});}
 else if(route!=='overview' && window.innerWidth<760){document.querySelector(route==='lab'?'.case-tabs':'.index').scrollIntoView({block:'start'});}
}
window.addEventListener('hashchange',render);
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus();};
render();
