import React,{useEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp,RotateCcw,Undo2} from 'lucide-react';
import {addNumber,blockedNumbers,directions,moveNumbers} from './numbers.mjs';

const arrows=[ArrowLeft,ArrowUp,ArrowDown,ArrowRight];
const labels=['Izquierda','Arriba','Abajo','Derecha'];
const newBoard=()=>addNumber(addNumber(Array(16).fill(null),0),1);

export function Numbers({best,onScore,onFinish,restart}){
  const [game,setGame]=useState(()=>({board:newBoard(),score:0,nextId:2,previous:null}));
  const [saved,setSaved]=useState(false);
  const point=useRef(null);
  const blocked=blockedNumbers(game.board);
  const largest=Math.max(0,...game.board.map(tile=>tile?.value??0));

  function move(direction){
    setGame(current=>{
      const moved=moveNumbers(current.board,direction);
      if(!moved.changed)return current;
      return {board:addNumber(moved.board,current.nextId),score:current.score+moved.score,nextId:current.nextId+1,previous:{board:current.board,score:current.score}};
    });
  }
  function undo(){
    if(saved)return;
    setGame(current=>current.previous?{...current,...current.previous,previous:null}:current);
  }
  useEffect(()=>{onScore(game.score);},[game.score,onScore]);
  useEffect(()=>{
    const keys=event=>{
      if(!directions.includes(event.key)||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target.closest?.('input,textarea,select,dialog,[contenteditable]'))return;
      event.preventDefault();
      move(event.key);
    };
    window.addEventListener('keydown',keys);
    return()=>window.removeEventListener('keydown',keys);
  },[]);
  function swipe(event){
    if(!point.current)return;
    const dx=event.clientX-point.current.x,dy=event.clientY-point.current.y;
    point.current=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
    move(Math.abs(dx)>Math.abs(dy)?dx>0?'ArrowRight':'ArrowLeft':dy>0?'ArrowDown':'ArrowUp');
  }

  return <div className="number-game">
    <div className="number-toolbar">
      <dl className="game-hud"><div><dt>Puntos</dt><dd>{game.score}</dd></div><div><dt>Récord</dt><dd>{Math.max(game.score,best)}</dd></div></dl>
      <div className="buttons"><button className="btn btn-navy" onClick={()=>restart(game.score)}><RotateCcw size={16}/> Nueva</button>
        <button className="btn btn-outline" onClick={undo} disabled={!game.previous||saved}><Undo2 size={16}/> Deshacer</button></div>
    </div>
    <div className="number-board" role="group" tabIndex={0} aria-label="Tablero numérico 4 por 4"
      onPointerDown={event=>{if(event.button!==0)return;event.currentTarget.setPointerCapture(event.pointerId);point.current={x:event.clientX,y:event.clientY};}}
      onPointerUp={swipe} onPointerCancel={()=>{point.current=null;}}>
      <div className="number-spaces" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i}/>)}</div>
      <div className="number-layer">{game.board.map((tile,index)=>tile&&<div className="number-tile" key={tile.id} style={{'--col':index%4,'--row':Math.floor(index/4)}} aria-label={'Fila '+(Math.floor(index/4)+1)+', columna '+(index%4+1)+': '+tile.value}>
        <span key={tile.value} data-value={tile.value} data-large={tile.value>=1024}>{tile.value}</span>
      </div>)}</div>
    </div>
    {blocked?<div className="arcade-message" role="status"><strong>Tablero lleno.</strong>{game.score>0&&!saved&&<button className="btn btn-navy" onClick={()=>{setSaved(true);onFinish(game.score);}}>Guardar resultado</button>}</div>:
      largest>=2048?<p className="arcade-message" role="status">¡Llegaste a 2048! Puedes seguir sumando.</p>:null}
    <div className="touch-controls arcade-arrows" aria-label="Mover fichas">{arrows.map((Icon,i)=><button key={labels[i]} className="btn btn-outline" aria-label={labels[i]} onClick={()=>move(directions[i])}><Icon size={21}/></button>)}</div>
  </div>;
}
