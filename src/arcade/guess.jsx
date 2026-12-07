import React,{useEffect,useState} from 'react';
import {Check,Clock3,Eye,EyeOff,ImageOff,Lightbulb,RotateCcw,UserRound,X} from 'lucide-react';
import {Mascot} from '../ui.jsx';
import {shuffle} from '../puzzles.mjs';

const outfits=[
  ['renoluz','Uniforme azul y luces','Lleva la medalla de CENDII.'],
  ['capa','Capa de copos','Sobre los hombros tiene copos bordados.'],
  ['santa','Santa con regalos','Trae una bolsa llena de regalos.'],
  ['arbol','Árbol navideño','Su sombrero termina en una estrella dorada.'],
  ['reno','Reno con bufanda','Se abrigó con una bufanda roja y verde.'],
  ['corona','Corona navideña','Se sentó con una corona de hojas y un lazo.'],
];
const ROUND_TIME=16;
function makeRounds(people,settings,practice){
  const roster=practice?outfits.filter(([id])=>settings.mascots?.[id]).map(([id,name,clue])=>({id,name,clue,photo:settings.mascots[id]})):people;
  if(roster.length<3)return [];
  return shuffle(roster.filter(item=>item.photo)).slice(0,6).map(target=>({
    target,
    choices:shuffle([target,...shuffle(roster.filter(p=>p.id!==target.id)).slice(0,3)]),
  }));
}
function Round({round,index,total,practice,points,onAnswer}){
  const [started]=useState(()=>performance.now());
  const [elapsed,setElapsed]=useState(0),[guess,setGuess]=useState(null),[hint,setHint]=useState(false),[unblur,setUnblur]=useState(false),[usedReveal,setUsedReveal]=useState(false),[broken,setBroken]=useState(false);
  const seconds=Math.max(0,Math.ceil(ROUND_TIME-elapsed));
  const answered=guess!==null||seconds===0;
  const correct=guess===round.target.id;
  const earned=correct?Math.max(40,80+seconds*12-(hint?35:0)-(usedReveal?35:0)):0;
  useEffect(()=>{
    if(answered)return;
    const timer=setInterval(()=>setElapsed((performance.now()-started)/1000),110);
    return()=>clearInterval(timer);
  },[answered,started]);
  const blur=answered||unblur?0:Math.max(2,17-elapsed*1.03);
  return <div className="guess-round">
    <div className="round-hud"><span>Ronda <b>{index+1}/{total}</b></span><span><Clock3 size={15}/> <b>{seconds} s</b></span><span><b>{points}</b> puntos</span></div>
    <progress className="round-time" aria-label="Tiempo restante" max={ROUND_TIME} value={seconds}/>
    <div className={'guess-frame '+(practice?'guess-outfit':'')}>
      {broken?<ImageOff size={44} aria-label="La foto no está disponible"/>:<img src={round.target.photo} alt={answered?round.target.name:practice?'Atuendo misterioso':'Retrato autorizado del voluntariado'} onError={()=>setBroken(true)} style={{filter:'blur('+blur+'px)'}}/>}
      {!answered&&<button className="guess-visibility icon-btn" aria-pressed={unblur} aria-label={unblur?'Volver a desenfocar':'Ver sin desenfoque'} title={unblur?'Volver a desenfocar':'Ver sin desenfoque'} onClick={()=>{setUsedReveal(true);setUnblur(value=>!value);}}>{unblur?<EyeOff size={18}/>:<Eye size={18}/>}</button>}
    </div>
    <div className="guess-choices" aria-label="Opciones de respuesta">
      {round.choices.map(person=><button className="btn btn-outline" key={person.id} disabled={answered} data-answer={answered?(person.id===round.target.id?'correct':guess===person.id?'incorrect':''):''} onClick={()=>setGuess(person.id)}>
        {answered&&person.id===round.target.id?<Check size={18}/>:answered&&guess===person.id?<X size={18}/>:null}{person.name}
      </button>)}
    </div>
    {!answered?<div className="guess-flow"><button className="btn btn-outline" disabled={hint} onClick={()=>setHint(true)}><Lightbulb size={16}/> Pista</button>{hint&&<span>{round.target.clue??'Su nombre comienza con '+round.target.name[0]+'.'}</span>}</div>:
      <div className="guess-flow guess-result" role="status"><strong>{correct?'¡Acertaste! +'+earned+' pts':(guess?'Era ':'Se acabó el tiempo. Era ')+round.target.name+'.'}</strong><button className="btn btn-navy" onClick={()=>onAnswer(earned,correct)}>{index+1<total?'Siguiente':'Ver resultado'}</button></div>}
  </div>;
}

export function Guess({state,openProfile,onBegin,onScore,onFinish,restart}){
  const [game,setGame]=useState(null);
  const [index,setIndex]=useState(0),[points,setPoints]=useState(0),[correct,setCorrect]=useState(0);
  const hasPhotos=state.people.length>=3&&state.people.some(person=>person.photo);
  const hasOutfits=outfits.filter(([id])=>state.settings.mascots?.[id]).length>=3;
  function start(practice){
    const rounds=makeRounds(state.people,state.settings,practice);
    if(!rounds.length)return;
    if(!practice)onBegin();
    setGame({practice,rounds});
  }
  function next(earned,acertado){
    const total=points+earned;
    setPoints(total);
    if(acertado)setCorrect(correct+1);
    if(!game.practice)onScore(total);
    setIndex(index+1);
    if(!game.practice&&index+1===game.rounds.length)onFinish(total);
  }

  if(!game)return <div className="guess-start">
    <Mascot settings={state.settings} variant="renoluz"/>
    <div><h2>¿Reconoces a tu equipo?</h2>
      <p>{hasPhotos?'Tienes 16 segundos por foto. Cuanto antes aciertes, más puntos ganas.':state.awardProfile||state.profile.admin?'Las rondas se activan cuando el equipo sube fotos con permiso.':'Entra con tu nombre del padrón para ver las rondas del equipo.'}</p>
      <div className="buttons">
        {hasPhotos?<button className="btn btn-red" onClick={()=>start(false)}>Jugar con el equipo</button>:
          !state.awardProfile&&!state.profile.admin&&<button className="btn btn-navy" onClick={()=>openProfile(true)}><UserRound size={16}/> Mi pasaporte</button>}
        {hasOutfits&&<button className="btn btn-outline" onClick={()=>start(true)}>Practicar con el perrito</button>}
      </div>
    </div>
  </div>;
  if(index===game.rounds.length)return <div className="guess-start guess-summary">
    <Mascot settings={state.settings} variant="corona"/>
    <div><h2>¡Ronda completada!</h2><p><b>{correct}/{game.rounds.length}</b> aciertos · <b>{points}</b> puntos</p><button className="btn btn-red" onClick={()=>restart(game.practice?0:points)}><RotateCcw size={16}/> Volver a jugar</button></div>
  </div>;

  return <Round key={index} round={game.rounds[index]} index={index} total={game.rounds.length} practice={game.practice} points={points} onAnswer={next}/>;
}
