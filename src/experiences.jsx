import React,{useState} from 'react';
import {Sparkles,Moon,RotateCcw,Download,Stars} from 'lucide-react';
import {Panel,exportCard} from './ui.jsx';
import {tarot,fortune,signs,signIcons} from './data.mjs';
import {shuffle} from './puzzles.mjs';
export {Customize} from './photo.jsx';

const labels=['Tu energía actual','Lo que viene','Consejo del oráculo'];
const tarotArt=['estrella','estrella','campana','luz','luna','campana','camino','corona','campana','luz','luz','corona','estrella','campana','camino','estrella','corona','luz','camino','luna','luna','corona'];

function Tarot({earn}){
  const [deck,setDeck]=useState(()=>shuffle(tarot.map((card,index)=>({card,art:tarotArt[index]})))),[chosen,choose]=useState([]);
  const revealed=chosen.length===3;
  return <div className="panel tarot">
    <div className="experience-heading"><div><h3>Tarot de tres cartas</h3><p>Elige tres cartas boca abajo. Cada una responde a una parte distinta de la lectura.</p></div>
      <button className="btn btn-outline" onClick={()=>{setDeck(shuffle(deck));choose([]);}}><RotateCcw size={16}/> Barajar</button></div>
    <p className="tarot-count" role="status">{chosen.length} de 3 cartas elegidas</p>
    <div className="tarot-deck" aria-label="Baraja de veintidós cartas">{deck.map(({card},index)=><button type="button" key={card[0]} aria-label={'Elegir carta '+(index+1)} disabled={revealed||chosen.includes(index)} aria-pressed={chosen.includes(index)} onClick={()=>{choose([...chosen,index]);if(chosen.length===2)earn('tarot');}}><span aria-hidden="true">{chosen.includes(index)?'✓':'✧'}</span></button>)}</div>
    <div className="tarot-slots">{labels.map((label,i)=>{
      const selected=deck[chosen[i]];
      return <article key={label} className={'tarot-slot '+(selected?'revealed':'')}>
        <span>{label}</span>
        {selected?<><img className="tarot-illustration" src={'/assets/tarot/'+selected.art+'.webp'} alt="" loading="lazy" width="200" height="270"/><h4>{selected.card[0]}</h4><p>{selected.card[i+2]}.</p></>:<Moon size={28} strokeWidth={1.3}/>}
      </article>;
    })}</div>
    {revealed&&<button className="btn btn-gold" onClick={()=>exportCard('Mi lectura navideña',chosen.map((c,i)=>deck[c].card[0]+' · '+deck[c].card[i+2]))}><Download size={17}/> Descargar mi lectura</button>}
  </div>;
}

function Horoscope({earn}){
  const [sign,setSign]=useState(-1);
  const localDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima',dateStyle:'short'}).format(new Date());
  const day=Number(localDay.replaceAll('-',''));
  const n=(day*17+sign*13)%997;
  const details=[
    ['Energía del día',['Curiosidad','Calma','Entusiasmo','Creatividad'][n%4]],
    ['Color de la suerte',['Azul glaciar','Dorado','Verde pino','Rojo cereza','Lavanda'][n%5]],
    ['Música',['Pop festivo','Jazz alegre','Cumbia para bailar','Electropop','Villancicos acústicos','Indie'][n%6]],
    ['Número de la suerte',1+n%87],
  ];
  return <div className="panel">
    <h3>Horóscopo de hoy</h3><p>Elige tu signo. El mensaje cambia cada día en horario de Lima.</p>
    <div className="zodiac">{signs.map((name,i)=><button type="button" aria-pressed={i===sign} className="btn btn-outline" key={name} onClick={()=>{setSign(i);earn('horoscopo');}}><b aria-hidden="true">{signIcons[i]}</b>{name}</button>)}</div>
    {sign>=0&&<section className="horoscope-reading" aria-live="polite"><h4>{signIcons[sign]} {signs[sign]}</h4><p>{fortune[n%fortune.length]}</p>
      <dl className="horoscope-result">{details.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>}
  </div>;
}

const replies=['La bola dice que sí, cuando termine su chocolatada.','La señal es clara. Que alguien prepare el panetón.','Tal vez. Consulta también con tu grupo.','Tómate un minuto para pensar. Si aún te da curiosidad, haz el primer intento.','Solo si llevas galletas.','Las estrellas se declaran indecisas.','Hay una pista en la última cosa que te hizo reír.'];
function Crystal({earn}){
  const [question,setQuestion]=useState(''),[reply,setReply]=useState(''),[asked,setAsked]=useState('');
  function consult(event){
    event.preventDefault();
    const clean=question.trim();
    if(!clean)return;
    const available=replies.filter(value=>value!==reply);
    setAsked(clean);setReply(available[Math.floor(Math.random()*available.length)]);earn('cristal');
  }
  return <form className="panel stack-form crystal-consult" onSubmit={consult}>
    <h3>Bola de cristal</h3><label>Tu pregunta<input value={question} onChange={e=>setQuestion(e.target.value)} required maxLength={140} placeholder="¿Qué quieres preguntarle al oráculo?"/></label>
    <button className="crystal-sphere" aria-label="Consultar la bola" disabled={!question.trim()}><Stars size={40}/></button>
    <button className="btn btn-gold" disabled={!question.trim()}>Consultar</button>
    {reply&&<div key={reply} className="crystal-answer" role="status"><small>{asked}</small><p>{reply}</p></div>}
  </form>;
}

export function Oracle({earn}){
  const [tab,setTab]=useState('tarot');
  const items=[['tarot','Tarot'],['horoscopo','Horóscopo'],['cristal','Bola de cristal']];
  return <Panel title="El Oráculo de Diago" kicker="La cabaña de las estrellas" description="Tarot, horóscopo y bola de cristal." theme="oracle">
    <p className="oracle-note"><Sparkles size={15}/> Lecturas creativas para divertirse.</p>
    <div className="tabs" aria-label="Lecturas del oráculo">{items.map(([id,label])=><button type="button" key={id} aria-controls={'oraculo-'+id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</div>
    <div id="oraculo-tarot" hidden={tab!=='tarot'}><Tarot earn={earn}/></div>
    <div id="oraculo-horoscopo" hidden={tab!=='horoscopo'}><Horoscope earn={earn}/></div>
    <div id="oraculo-cristal" hidden={tab!=='cristal'}><Crystal earn={earn}/></div>
  </Panel>;
}
