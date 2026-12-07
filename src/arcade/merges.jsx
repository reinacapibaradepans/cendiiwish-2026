import React,{useEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowLeft,ArrowRight,RotateCcw,Sparkles} from 'lucide-react';
import {addOrnament,bin,makeBin,ornaments,pieceX,stepBin} from './merges.mjs';
import {Mascot} from '../ui.jsx';

const randomPiece=()=>{const n=Math.random();return n<.48?0:n<.82?1:2;};
const artPath=(item,settings)=>item.mascot?settings.mascots?.[item.mascot]:'/assets/stickers/'+item.art+'.webp';
function drawToken(ctx,images,level,x,y,r,opacity=1){
  ctx.save();
  ctx.globalAlpha=opacity;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=ornaments[level].tone;ctx.fill();
  ctx.lineWidth=2.1;ctx.strokeStyle='#4a3c5890';ctx.stroke();
  ctx.clip();
  ctx.beginPath();ctx.ellipse(x-r*.31,y-r*.43,r*.47,r*.22,-.38,0,Math.PI*2);ctx.fillStyle='#ffffff77';ctx.fill();
  const img=images[level];
  if(img?.complete&&img.naturalWidth){
    const scale=Math.min(r*1.64/img.naturalWidth,r*1.66/img.naturalHeight);
    ctx.drawImage(img,x-img.naturalWidth*scale/2,y-img.naturalHeight*scale/2,img.naturalWidth*scale,img.naturalHeight*scale);
  }
  ctx.restore();
}
function paint(ctx,model,images,current,x,ready,reduced){
  const {width:w,height:h,line}=bin;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#ffffff66';ctx.fillRect(0,line,w,h-line);
  ctx.strokeStyle=model.warning>.15?'#c74245':'#9c5e5670';ctx.lineWidth=1.2;ctx.setLineDash([6,5]);
  ctx.beginPath();ctx.moveTo(0,line);ctx.lineTo(w,line);ctx.stroke();
  if(ready&&!model.over){
    ctx.strokeStyle='#30558267';ctx.beginPath();ctx.moveTo(x,42);ctx.lineTo(x,h);ctx.stroke();ctx.setLineDash([]);
    drawToken(ctx,images,current,x,ornaments[current].radius+8,ornaments[current].radius,.88);
  }
  ctx.setLineDash([]);
  for(const p of model.pieces)drawToken(ctx,images,p.level,p.x,p.y,p.r);
  for(const event of model.events){
    const elapsed=model.time-event.time;
    ctx.save();ctx.globalAlpha=Math.max(0,1-elapsed/.64);
    ctx.fillStyle='#143b6c';ctx.textAlign='center';ctx.font='bold 18px sans-serif';
    ctx.fillText('+'+event.points,event.x,event.y-15-(reduced?0:elapsed*64));
    if(!reduced){
      ctx.fillStyle='#d88329';
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4;
        ctx.beginPath();ctx.arc(event.x+Math.cos(angle)*elapsed*105,event.y+Math.sin(angle)*elapsed*105,2.4,0,2*Math.PI);ctx.fill();
      }
    }
    ctx.restore();
  }
}

export function Fusion({settings,best,onScore,onFinish,restart}){
  const model=useRef(null);
  if(!model.current)model.current=makeBin();
  const canvas=useRef(null),images=useRef([]),x=useRef(bin.width*.5),nextAt=useRef(0);
  const sequence=useRef(null);
  if(!sequence.current)sequence.current=[0,0];
  const [hud,setHud]=useState({score:0,drops:0,highest:0,over:false,next:0,warning:false});
  const [announcement,setAnnouncement]=useState('');
  const callbacks=useRef({onScore,onFinish});
  callbacks.current={onScore,onFinish};
  const drag=useRef(null);
  const [dpr]=useState(()=>Math.min(window.devicePixelRatio||1,2));

  useEffect(()=>{
    images.current=ornaments.map(item=>{
      const image=new Image(),source=artPath(item,settings);
      if(source)image.src=source;
      return image;
    });
  },[settings.mascots?.reno,settings.mascots?.arbol,settings.mascots?.santa,settings.mascots?.capa,settings.mascots?.corona]);

  function aim(value){x.current=pieceX(value,ornaments[sequence.current[0]].radius);}
  function drop(){
    const state=model.current;
    if(state.over||state.time<nextAt.current)return;
    const [level,next]=sequence.current;
    addOrnament(state,level,x.current);
    sequence.current=[next,state.drops===1?1:randomPiece()];
    aim(x.current);
    nextAt.current=state.time+.47;
  }
  useEffect(()=>{
    const ctx=canvas.current.getContext('2d');
    ctx.scale(dpr,dpr);
    let frame,last=0,clock=0,lastHud='',previousScore=0;
    function tick(stamp){
      const state=model.current;
      if(last&&!state.over)clock+=Math.min(.05,(stamp-last)/1000);
      last=stamp;
      while(clock>=1/120){stepBin(state,1/120);clock-=1/120;}
      const ready=state.time>=nextAt.current;
      paint(ctx,state,images.current,sequence.current[0],x.current,ready,document.documentElement.dataset.motion==='off');
      const next={score:state.score,drops:state.drops,highest:state.highest,over:state.over,next:sequence.current[1],warning:state.warning>.3};
      const info=Object.values(next).join('/');
      if(info!==lastHud){lastHud=info;setHud(next);}
      if(state.score!==previousScore){
        previousScore=state.score;callbacks.current.onScore(state.score);
        const event=state.events.at(-1);
        if(event)setAnnouncement(ornaments[event.level].name+' · +'+event.points+' puntos');
      }
      if(state.over){callbacks.current.onFinish(state.score);return;}
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(frame);
  },[dpr]);
  useEffect(()=>{
    const keys=event=>{
      if(!['ArrowLeft','ArrowRight',' ','ArrowDown'].includes(event.key)||event.target.closest?.('input,textarea,select,dialog,[contenteditable],button,a'))return;
      event.preventDefault();
      if(event.key==='ArrowLeft'||event.key==='ArrowRight')aim(x.current+(event.key==='ArrowLeft'?-17:17));
      else if(!event.repeat)drop();
    };
    window.addEventListener('keydown',keys);
    return()=>window.removeEventListener('keydown',keys);
  },[]);
  function pointerAim(event){
    const box=event.currentTarget.getBoundingClientRect();
    aim((event.clientX-box.left)*bin.width/box.width);
  }
  return <div className="fusion-game">
    <div className="fusion-toolbar">
      <dl className="game-hud"><div><dt>Puntos</dt><dd>{hud.score}</dd></div><div><dt>Récord</dt><dd>{Math.max(best,hud.score)}</dd></div></dl>
      <div className="fusion-next"><span>Siguiente</span><img src={artPath(ornaments[hud.next],settings)} alt={ornaments[hud.next].name}/></div>
    </div>
    <div className={'fusion-stage '+(hud.warning?'fusion-warning':'')}>
      <canvas width={bin.width*dpr} height={bin.height*dpr} ref={canvas} tabIndex={0} aria-label="Tablero de fusión. Mueve con las flechas y suelta con espacio."
        onPointerMove={event=>{if(!hud.over&&(event.pointerType==='mouse'||drag.current===event.pointerId))pointerAim(event);}}
        onPointerDown={event=>{if(hud.over||event.button!==0)return;event.currentTarget.focus({preventScroll:true});event.currentTarget.setPointerCapture(event.pointerId);drag.current=event.pointerId;pointerAim(event);}}
        onPointerUp={event=>{if(drag.current!==event.pointerId)return;drag.current=null;pointerAim(event);drop();}}
        onPointerCancel={()=>{drag.current=null;}}/>
      {hud.over&&<div className="fusion-end"><Mascot settings={settings} variant="corona"/><h2>¡La caja se llenó!</h2><p>{hud.score} puntos · {hud.drops} lanzamientos</p><button className="btn btn-red" onClick={()=>restart(hud.score)}><RotateCcw size={17}/> Otra partida</button></div>}
    </div>
    {!hud.over&&<div className="touch-controls arcade-arrows"><button className="btn btn-outline" onClick={()=>aim(x.current-22)} aria-label="Apuntar a la izquierda"><ArrowLeft size={20}/></button>
      <button className="btn btn-red" onClick={drop}><ArrowDown size={18}/> Soltar adorno</button>
      <button className="btn btn-outline" onClick={()=>aim(x.current+22)} aria-label="Apuntar a la derecha"><ArrowRight size={20}/></button></div>}
    <p className="fusion-feedback" role="status">{hud.warning?'Los adornos están llegando a la línea superior.':announcement||<><Sparkles size={14}/> Junta dos adornos iguales.</>}</p>
    <ol className="fusion-collection" aria-label="Orden de evolución">{ornaments.map((item,i)=><li key={item.name} title={item.name} data-seen={i<=Math.max(2,hud.highest)}><img src={artPath(item,settings)} alt={item.name}/></li>)}</ol>
  </div>;
}
