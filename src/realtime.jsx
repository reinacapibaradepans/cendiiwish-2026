import React,{useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUp,ArrowDown} from 'lucide-react';

const W=640,H=390;
const blank=(s)=>({x:306,y:318,v:0,t:0,score:0,lives:3,things:[],steps:[],next:.9,bonus:0,cool:0,mode:s,walk:0,effects:[],actor:null});
const touchOptions=[[ArrowLeft,'Izquierda','ArrowLeft'],[ArrowUp,'Saltar o avanzar','ArrowUp'],[ArrowDown,'Retroceder','ArrowDown'],[ArrowRight,'Derecha','ArrowRight']];
function render(ctx,m,art,reduced=false){
  const {mode,t,things,steps}=m;
  const {x,y}=m.actor??m;
  const scene=art.scene;
  const illustrated=scene?.complete&&scene.naturalWidth>0;
  const visualTime=reduced?0:t;
  const background=ctx.createLinearGradient(0,0,0,H);background.addColorStop(0,'#10284e');background.addColorStop(1,'#5e99c4');
  ctx.fillStyle=background;ctx.fillRect(0,0,W,H);
  if(illustrated){
    const scale=Math.max((W+100)/scene.width,H/scene.height);
    const width=scene.width*scale,height=scene.height*scale;
    const drift=mode==='runner'?Math.sin(visualTime*.14)*42:Math.sin(visualTime*.28)*13;
    ctx.drawImage(scene,(W-width)/2+drift,(H-height)*.45,width,height);
    if(mode==='salto'||mode==='atrapa'){
      ctx.fillStyle='#12284b5c';ctx.fillRect(0,0,W,H);
    }
  }else{
    ctx.fillStyle='#ffd786';ctx.beginPath();ctx.arc(533,69,37,0,Math.PI*2);ctx.fill();
    for(let i=0;i<6;i++){
      const left=i*151-82;
      ctx.fillStyle=i%2?'#416e9b':'#527fa7';
      ctx.beginPath();ctx.moveTo(left,320);ctx.lineTo(left+100,134+i%3*42);ctx.lineTo(left+226,335);ctx.fill();
    }
  }
  for(let i=0;i<48;i++){
    ctx.fillStyle=i%8===0?'#ffe5a8':'#e5f5ff';
    ctx.globalAlpha=.25+i%5*.13;
    const flakeX=(i*73+22+Math.sin(visualTime+i)*10+visualTime*(3+i%4))%W;
    const flakeY=(i*29+visualTime*(12+i%6*4))%H;
    ctx.beginPath();ctx.arc(flakeX,flakeY,1+i%4*.4,0,2*Math.PI);ctx.fill();
  }
  ctx.globalAlpha=1;
  if(mode==='cruza'){
    for(let i=0;i<7;i++){
      const row=322-i*45;
      ctx.fillStyle=i===2||i===5?'#4f91addf':i%2===0?'#d5eeffe0':'#385678dc';
      ctx.fillRect(0,row-16,W,34);
      if(i%2){ctx.strokeStyle='#def3ff8a';ctx.setLineDash([24,20]);ctx.beginPath();ctx.moveTo(0,row+1);ctx.lineTo(W,row+1);ctx.stroke();ctx.setLineDash([]);}
    }
  }
  if(mode!=='salto'&&mode!=='cruza'){
    const snow=ctx.createLinearGradient(0,350,0,H);snow.addColorStop(0,'#f1faff');snow.addColorStop(1,'#a7cde8');
    ctx.fillStyle=snow;ctx.fillRect(0,353,W,37);
    ctx.fillStyle='#6394c23e';
    for(let i=0;i<22;i++){
      const drift=mode==='runner'?visualTime*85:0;
      const px=((i*43-drift)%W+W)%W;
      ctx.beginPath();ctx.ellipse(px,362+i%5*5,4+i%7,1+i%3,.08,0,2*Math.PI);ctx.fill();
    }
  }
  for(const p of steps){
    ctx.fillStyle=p.kind===1?'#369e94':'#6a9ccb';ctx.beginPath();ctx.roundRect(p.x,p.y,p.w,13,6);ctx.fill();
    ctx.fillStyle=p.kind===2?'#ffbfc1':'#edfbff';ctx.beginPath();ctx.roundRect(p.x,p.y-3,p.w,7,6);ctx.fill();
    ctx.fillStyle='#cfeeff88';
    for(let i=8;i<p.w-2;i+=12){ctx.beginPath();ctx.arc(p.x+i,p.y+5,2+i%3,0,2*Math.PI);ctx.fill();}
  }
  for(const o of things){
    if(o.kind==='bad'){
      ctx.fillStyle='#dceefa';ctx.beginPath();ctx.arc(o.x,o.y,13,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#779dc4';ctx.beginPath();ctx.arc(o.x+4,o.y+4,8,0,Math.PI*2);ctx.fill();
    }else if(o.kind==='car'){
      ctx.fillStyle=o.color;ctx.beginPath();ctx.roundRect(o.x-21,o.y-12,45,23,5);ctx.fill();
      ctx.fillStyle='#d6edff';ctx.fillRect(o.x-8,o.y-15,20,10);
    }else if(art.gift?.complete&&art.gift.naturalWidth){
      const bob=Math.sin(visualTime*5+o.x)*2.4;
      if(o.kind==='gold'){ctx.shadowBlur=15;ctx.shadowColor='#ffdf75';}
      ctx.drawImage(art.gift,o.x-15,o.y-15+bob,30,37);
      ctx.shadowBlur=0;
    }else drawGift(ctx,o.x,o.y,o.kind==='gold'?'#ffce71':'#ef5161',o.kind==='gold'?'#fff4cf':'#ffd67a',12);
  }
  ctx.fillStyle='#0c2b4a4d';ctx.beginPath();ctx.ellipse(x,y+22,22,4,0,0,Math.PI*2);ctx.fill();
  if(mode==='atrapa'){
    ctx.fillStyle='#d59a5a';ctx.beginPath();ctx.moveTo(x-24,y-9);ctx.lineTo(x+24,y-9);ctx.lineTo(x+16,y+14);ctx.lineTo(x-16,y+14);ctx.fill();
    ctx.strokeStyle='#ffde9c';ctx.lineWidth=3;ctx.strokeRect(x-22,y-9,44,8);
  }else if(art.actor?.complete&&art.actor.naturalWidth){
    const image=art.actor;
    const tilt=mode==='runner'?Math.sin(visualTime*18)*.09:Math.min(.17,Math.max(-.17,m.v/2400));
    const bob=mode==='runner'?Math.sin(visualTime*19)*2:0;
    ctx.save();ctx.translate(x,y+bob);ctx.rotate(tilt);ctx.drawImage(image,-20,-28,40,48);ctx.restore();
  }else drawGift(ctx,x,y,'#ff6479','#fff2b2',15);
  if(!reduced){
    for(const particle of m.effects){
      ctx.globalAlpha=Math.min(1,particle.life*2.5);ctx.fillStyle=particle.color;
      ctx.beginPath();ctx.arc(particle.x,particle.y,particle.size,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
}
function burst(model,color){
  const count=12;
  for(let i=0;i<count;i++){
    const angle=i*Math.PI*2/count;
    const speed=28+Math.random()*75;
    model.effects.push({x:model.x,y:model.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-30,color,life:.4+Math.random()*.25,size:1+Math.random()*2.3});
  }
  if(model.effects.length>50)model.effects.splice(0,model.effects.length-50);
}
function drawGift(ctx,x,y,box,ribbon,r){
  ctx.fillStyle=box;ctx.beginPath();ctx.roundRect(x-r,y-r*.7,r*2,r*1.7,3);ctx.fill();
  ctx.fillStyle=ribbon;ctx.fillRect(x-r*.16,y-r*.73,r*.32,r*1.72);ctx.fillRect(x-r,y-r*.16,r*2,r*.28);
  ctx.strokeStyle=ribbon;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x-5,y-r*.85,6,3,.43,0,Math.PI*2);ctx.ellipse(x+5,y-r*.85,6,3,-.43,0,Math.PI*2);ctx.stroke();
}
const near=(o,x,y,w=24,h=25)=>Math.abs(x-o.x)<w&&Math.abs(y-o.y)<h;
function update(m,dt,keys,press){
  const {mode}=m;
  m.t+=dt;m.cool=Math.max(0,m.cool-dt);
  const left=keys.has('ArrowLeft'),right=keys.has('ArrowRight'),go=press.has('ArrowUp')||press.has(' ');
  if(mode==='salto'||mode==='atrapa')m.x=Math.min(W-16,Math.max(16,m.x+(right-left)*310*dt));
  if(mode==='salto'){
    const before=m.y;m.v+=550*dt;m.y+=m.v*dt;
    for(const p of m.steps){
      if(m.v>0&&before+17<=p.y&&m.y+17>=p.y&&m.x>p.x-7&&m.x<p.x+p.w+7){
        m.y=p.y-17;m.v=p.kind===1?-450:-360;
        if(p.kind===2){p.used=true;m.bonus+=2;}
      }
    }
    if(m.y<145){
      const extra=145-m.y;m.y=145;m.bonus+=extra*.59;
      for(const p of m.steps)p.y+=extra;
      for(const o of m.things)o.y+=extra;
    }
    m.steps=m.steps.filter(p=>!p.used&&p.y<H+14);
    while(m.steps[0]?.y>7){
      const edge=m.steps[0];
      const width=Math.max(55,102-m.bonus/38);
      const x=Math.max(5,Math.min(W-width-5,edge.x+(Math.random()-.5)*200));
      const p={x,y:edge.y-58-Math.random()*14,w:width,kind:Math.floor(Math.random()*4)};
      m.steps.unshift(p);
      if(Math.random()<.68)m.things.push({x:x+width*.5,y:p.y-33,kind:Math.random()<.18?'gold':Math.random()<.15?'bad':'gift'});
    }
    m.things=m.things.filter(o=>{
      if(near(o,m.x,m.y)){if(o.kind==='bad'){m.lives--;m.v=160;}else m.bonus+=o.kind==='gold'?50:20;return false;}
      return o.y<H+14;
    });
    m.score=Math.floor(m.bonus);
    if(m.y>H+30)m.lives=0;
  }
  if(mode==='runner'||mode==='atrapa'){
    if(mode==='runner'){
      if(go&&m.y>=324)m.v=-365;
      m.v+=790*dt;m.y=Math.min(326,m.y+m.v*dt);
      if(m.y===326)m.v=0;
      m.score=Math.floor(m.t*12)+m.bonus;
    }
    if(m.t>m.next){
      const roll=Math.random(),kind=roll<.3?'bad':roll>.88?'gold':'gift';
      m.things.push({x:mode==='runner'?W+20:24+Math.random()*(W-48),y:mode==='runner'?(kind==='bad'?327:Math.random()<.5?267:314):-20,kind});
      m.next=m.t+Math.max(.32,1.18-m.t*.015)+Math.random()*.35;
    }
    m.things=m.things.filter(o=>{
      if(mode==='runner')o.x-=(205+m.t*4)*dt;
      else o.y+=(145+m.t*5)*dt;
      if(near(o,m.x,m.y,mode==='atrapa'?32:25,23)){
        if(o.kind==='bad'){if(m.cool<=0){m.lives--;m.cool=.7;}m.bonus=Math.max(0,m.bonus-10);}
        else m.bonus+=o.kind==='gold'?55:25;
        return false;
      }
      if(mode==='atrapa'&&o.y>370){if(o.kind==='gift')m.lives--;return false;}
      return o.x>-40;
    });
    if(mode==='atrapa')m.score=m.bonus;
  }
  if(mode==='cruza'){
    if(!m.things.length){
      for(let row=1;row<6;row++)for(let i=0;i<3;i++)m.things.push({x:i*225+row*46,y:322-row*45,kind:'car',color:row%2?'#dc5964':'#c58a43',speed:(row%2?1:-1)*(60+row*12)});
    }
    if(press.has('ArrowLeft'))m.x-=38;if(press.has('ArrowRight'))m.x+=38;
    if(go)m.y-=45;if(press.has('ArrowDown'))m.y+=45;
    m.x=Math.max(15,Math.min(W-15,m.x));m.y=Math.min(322,m.y);
    if(m.y<=52){m.walk++;m.y=322;m.score+=120;}
    for(const o of m.things){
      o.x+=o.speed*(1+m.walk*.29)*dt;
      if(o.x>W+45)o.x=-42;if(o.x<-45)o.x=W+42;
      if(m.cool<=0&&near(o,m.x,m.y,30,19)){m.lives--;m.cool=1;m.y=322;}
    }
    if(go&&m.y<322)m.score+=9;
  }
}
export function Realtime({mode,running,finish,asset}){
  const canvas=useRef(null),model=useRef(null),keys=useRef(new Set()),press=useRef(new Set()),finishRef=useRef(finish),art=useRef({});
  const [scale]=useState(()=>Math.min(window.devicePixelRatio||1,2));
  const [display,setDisplay]=useState({score:0,lives:3,time:0});
  finishRef.current=finish;
  useEffect(()=>{
    const load=url=>{const img=new Image();img.src=url;return img;};
    art.current={actor:load(asset||'/assets/stickers/snowman.webp'),gift:load('/assets/stickers/gift.webp'),scene:load('/assets/arcade-valle.webp')};
  },[asset]);
  useEffect(()=>{
    model.current=blank(mode);
    if(mode==='salto'){
      model.current.steps=[{x:320,y:216,w:100,kind:1},{x:242,y:278,w:112,kind:0},{x:245,y:337,w:120,kind:0}];
    }
    if(mode==='cruza')model.current.y=322;
    if(mode==='runner')model.current.x=126;
    if(mode==='atrapa')model.current.y=337;
    const ctx=canvas.current.getContext('2d');
    ctx.setTransform(scale,0,0,scale,0,0);
    render(ctx,model.current,art.current);
  },[mode]);
  useEffect(()=>{
    if(!running)return;
    let frame,last=0,shown=0;
    const allowed=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '];
    const down=e=>{if(allowed.includes(e.key)&&!['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName)){e.preventDefault();keys.current.add(e.key);if(!e.repeat)press.current.add(e.key);}};
    const up=e=>keys.current.delete(e.key);
    const blur=()=>{keys.current.clear();press.current.clear();};
    const ctx=canvas.current.getContext('2d');
    const tick=time=>{
      const dt=last?Math.min(.037,(time-last)/1000):0;last=time;
      const game=model.current;
      const reduced=document.documentElement.dataset.motion==='off';
      const {bonus,lives,walk}=game;
      update(game,dt,keys.current,press.current);press.current.clear();
      if(mode==='cruza'&&!reduced){
        const actor=game.actor??={x:game.x,y:game.y};
        const blend=1-Math.exp(-18*dt);
        actor.x+=(game.x-actor.x)*blend;actor.y+=(game.y-actor.y)*blend;
      }else game.actor=null;
      if(!reduced){
        if(game.lives<lives)burst(game,'#ff8c9c');
        else if(game.bonus>bonus||game.walk>walk)burst(game,'#ffd584');
        game.effects=game.effects.filter(particle=>{
          particle.life-=dt;particle.vy+=150*dt;particle.x+=particle.vx*dt;particle.y+=particle.vy*dt;
          return particle.life>0;
        });
      }
      render(ctx,game,art.current,reduced);
      const end=game.lives<=0||game.t>=100;
      if(time>shown+95||end){shown=time;setDisplay({score:game.score,lives:Math.max(0,game.lives),time:Math.floor(game.t)});}
      if(end){finishRef.current(game.score);return;}
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
    return()=>{cancelAnimationFrame(frame);blur();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);};
  },[running]);
  return <div className="realtime"><div className="meta"><span>Puntos · {display.score}</span><span>Vidas · {display.lives}</span><span>Tiempo · {display.time}s</span></div>
    <canvas ref={canvas} width={Math.round(W*scale)} height={Math.round(H*scale)} tabIndex={0} aria-label="Escenario navideño del juego" onPointerDown={()=>{if(running&&mode==='runner')press.current.add('ArrowUp');}}/>
    <div className="touch-controls">{touchOptions.filter((_,i)=>mode==='cruza'||(mode==='runner'?i===1:i===0||i===3)).map(([Icon,desc,key])=><button key={key} className="btn btn-outline" aria-label={desc} disabled={!running} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(key);press.current.add(key);}} onPointerUp={()=>keys.current.delete(key)} onPointerCancel={()=>keys.current.delete(key)} onLostPointerCapture={()=>keys.current.delete(key)} onClick={e=>{if(e.detail===0)press.current.add(key);}}><Icon size={22}/></button>)}</div>
  </div>;
}
