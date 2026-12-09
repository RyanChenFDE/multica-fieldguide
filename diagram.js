'use strict';
// Project a small, annotated isometric system model directly onto the canvas.
function topology(canvas, motionButton) {
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches, visible = true, frame = 0, elapsed = 0, last = 0;
  const ink = '#152d2b';
  function polygon(points, fill, stroke = ink, width = 1.35) {
    ctx.beginPath(); points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath();
    if (fill) {ctx.fillStyle=fill; ctx.fill();}
    if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function line(points, color, width=1) {
    ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  function circle(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill();}
  function model(x,y) {
    const p=(u,v,z=0)=>[x+u-v,y+(u+v)*0.46-z];
    const face=(coords,fill,stroke,width)=>polygon(coords.map(q=>p(...q)),fill,stroke,width);
    function block(u,v,z,w,d,h,colors) {
      let U=u+w,V=v+d,Z=z+h;
      face([[u,V,z],[U,V,z],[U,V,Z],[u,V,Z]],colors[1]);
      face([[U,V,z],[U,v,z],[U,v,Z],[U,V,Z]],colors[2]);
      face([[u,v,Z],[U,v,Z],[U,V,Z],[u,V,Z]],colors[0]);
    }
    const wire=(coords,col,width)=>line(coords.map(q=>p(...q)),col,width);
    return {p,face,block,wire};
  }
  const slab=['#8bc7a3','#4f8a72','#376651'];
  const mint=['#e3f4d0','#b2d8b9','#81a99b'];
  const dark=['#4e776b','#2c5149','#213e39'];
  function pad(m,u,v) {
    m.block(-u,-v,-7,2*u,2*v,6,['#315246','#29443c','#233c35']);
    m.block(-u,-v,-1,2*u,2*v,5,slab);
    for (let i=-u+7;i<u;i+=12) m.wire([[i,v,0],[i+4,v,0]],'#a1c8a9',1.1);
    for (const a of [-u+4,u-4]) for(const b of [-v+4,v-4]) circle(...m.p(a,b,4),1.2,'#264b3c');
  }
  function workstation(){
    const m=model(117,199);pad(m,48,38);
    m.block(-23,-8,4,38,15,3,dark);m.block(-9,-4,7,9,7,10,mint);
    m.block(-40,-11,16,67,5,48,mint);
    m.face([[-36,-6,20],[23,-6,20],[23,-6,60],[-36,-6,60]],'#254d44');
    m.wire([[-33,-6,55],[20,-6,55]],'#a3d7b2',1);
    for(let c=0;c<3;c++) {
      const a=-32+c*18;
      m.wire([[a,-6,51],[a+11,-6,51]],'#84ac98',1.6);
      for(let i=0;i<(c===1?2:1);i++)m.face([[a,-6,47-i*9],[a+13,-6,47-i*9],[a+13,-6,40-i*9],[a,-6,40-i*9]],['#c5e9ad','#d0b5e8','#f6cf87'][c],null);
    }
    m.block(-21,11,4,38,13,3,mint);
    for(let i=-18;i<15;i+=5)m.wire([[i,13,7],[i,20,7]],'#729580',0.8);
    m.block(23,10,4,7,9,4,mint);
  }
  function server(){
    const m=model(299,109);pad(m,42,34);
    for(let i=0;i<3;i++){
      const z=5+i*16;
      m.block(-27,-21,z,54,42,13,[i===2?'#eee4ff':'#cfbedf','#ad98c8','#846e9e']);
      for(let j=0;j<3;j++)circle(...m.p(-21+j*5,21,z+6),1.25,j===0?'#edff9e':'#514762');
      m.wire([[-1,21,z+7],[20,21,z+7]],'#655471',1.6);
      for(let j=-15;j<17;j+=6)m.wire([[27,j,z+4],[27,j,z+9]],'#584866',1.3);
    }
    for(let i=-15;i<14;i+=5)m.wire([[i,-10,50],[i,8,50]],'#b0a1ba',1.4);
  }
  function robot(){
    const m=model(480,200);pad(m,44,36);
    m.block(-21,0,4,13,14,7,dark);m.block(6,0,4,13,14,7,dark);
    m.block(-16,-10,10,32,24,18,['#fbdc94','#c5ac70','#a58a5d']);
    m.block(-28,-3,14,9,11,13,mint);m.block(18,-3,14,9,11,13,mint);
    m.block(-10,-6,26,19,14,5,dark);
    m.block(-24,-15,31,46,31,26,['#ffe7a7','#e0bd79','#b99b68']);
    m.face([[-20,16,35],[17,16,35],[17,16,52],[-20,16,52]],'#28453d');
    for(const u of [-13,4])m.face([[u,16,41],[u+5,16,41],[u+5,16,47],[u,16,47]],'#dcfab0',null);
    m.wire([[-4,-3,57],[-4,-3,68]],'#d0caa3',2);
    circle(...m.p(-4,-3,69),3.6,'#ffd98d');m.wire([[22,-9,42],[22,7,42]],'#887046',2);
    for(let i=-10;i<11;i+=5)m.wire([[i,14,16],[i,14,20]],'#73644a',1.2);
  }
  const sendPath=[[141,185],[201,158],[190,153],[272,116],[298,127],[329,114],[416,154],[407,158],[464,184]];
  const returnPath=[[453,204],[434,214],[331,167],[347,160],[301,139],[279,149],[262,141],[155,190]];
  function packet(points, t, color) {
    let segments=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
    let dist=(t%1)*segments.reduce((a,b)=>a+b,0);
    for(let i=0;i<segments.length;i++){
      if(dist<=segments[i]) {const a=points[i],b=points[i+1],s=dist/segments[i];const x=a[0]+(b[0]-a[0])*s,y=a[1]+(b[1]-a[1])*s;
        ctx.shadowColor=color;ctx.shadowBlur=8;polygon([[x,y-3.5],[x+5,y],[x,y+3.5],[x-5,y]],color,null);ctx.shadowBlur=0;break;}
      dist-=segments[i];
    }
  }
  function label(x,y,txt,id,col,scale){
    const nameSize=Math.max(13,11/scale),codeSize=Math.max(10,8/scale);
    ctx.textAlign='center';ctx.font='600 '+nameSize+'px "Microsoft YaHei", sans-serif';
    ctx.strokeStyle='#1b302a';ctx.lineWidth=3/scale;ctx.strokeText(txt,x,y);
    ctx.fillStyle='#e4ece3';ctx.fillText(txt,x,y);
    ctx.font=codeSize+'px Consolas, monospace';ctx.fillStyle=col;ctx.fillText(id,x,y+codeSize+5);
  }
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h)return;
    const dpi=Math.min(devicePixelRatio||1,2);const pw=Math.round(w*dpi),ph=Math.round(h*dpi);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    ctx.setTransform(dpi,0,0,dpi,0,0);ctx.clearRect(0,0,w,h);
    const s=Math.min(w/600,h/295);ctx.translate((w-600*s)/2,(h-295*s)/2);ctx.scale(s,s);
    ctx.lineJoin='round';ctx.lineCap='round';
    for(let i=-800;i<950;i+=32){line([[i,-60],[i+820,317]],'#294039',0.8);line([[i,-60],[i-820,317]],'#294039',0.8);}
    for(const [x,y] of [[45,70],[549,80],[52,250],[549,248],[294,196]]){
      line([[x-3,y],[x+3,y]],'#5b7867',1);line([[x,y-3],[x,y+3]],'#5b7867',1);
    }
    line(sendPath,'#a8d99e',2.3);ctx.setLineDash([4,5]);line(returnPath,'#ae9ac7',1.7);ctx.setLineDash([]);
    packet(sendPath, elapsed/5200,'#d8ffad');packet(returnPath, elapsed/7200+0.24,'#d7b9f7');
    server();workstation();robot();
    label(300,179,'协调服务','GO API','#bcaacb',s);label(115,260,'团队工作台','WORKSPACE','#a1cba7',s);label(480,260,'执行机器','RUNTIME','#d6bd87',s);
  }
  function tick(now){if(last)elapsed+=Math.min(now-last,80);last=now;draw();frame=requestAnimationFrame(tick);}
  function sync(){
    cancelAnimationFrame(frame);last=0;draw();
    motionButton.innerHTML=playing?'Ⅱ':'▶';motionButton.setAttribute('aria-label',playing?'暂停链路动画':'播放链路动画');
    motionButton.title=motionButton.getAttribute('aria-label');
    if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  const onMotion=()=>{playing=!reduced.matches;sync();};
  motionButton.onclick=()=>{playing=!playing;sync();};
  const observer=new ResizeObserver(draw);observer.observe(canvas);
  const inView=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});inView.observe(canvas);
  reduced.addEventListener('change',onMotion);document.addEventListener('visibilitychange',sync);sync();
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();inView.disconnect();reduced.removeEventListener('change',onMotion);document.removeEventListener('visibilitychange',sync);};
}
