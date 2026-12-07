import React,{useEffect,useId,useState} from 'react';
import {ArrowRight,Check,Gift,Mail,Sparkles,Trophy,UserRound,Vote} from 'lucide-react';
import {Panel} from './ui.jsx';
import {loadImage} from './upload.mjs';

export const awardPhase={draft:'Postulaciones abiertas',open:'Votación abierta',closed:'Votación cerrada',revealed:'Ganadores revelados'};
const personLabel=person=>person.distinction?person.name+' · '+person.distinction:person.name;
const normalize=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es');
const duplicate='Esta persona ya fue postulada en esta categoría.';
const decorations=['mitten','gamepad','gift','bell','snowman','crystal','tree'];
const accents=['#a62b3d','#244d84','#26664e','#80511f','#624482','#116582','#973753'];

function NominationForm({category,state,ask,onSuccess}){
  const [member,setMember]=useState(''),[photo,setPhoto]=useState(''),[message,setMessage]=useState('');
  const [uploading,setUploading]=useState(false),[sending,setSending]=useState(false);
  const [filter,setFilter]=useState('');
  const tokens=normalize(filter).trim().split(/\s+/).filter(Boolean);
  const matching=state.awardRoster.filter(person=>person.id===member||tokens.every(token=>normalize(personLabel(person)).includes(token)));
  const duplicateNomination=state.awardNominations.some(item=>item.category===category&&item.member===member)||message===duplicate;
  async function submit(event){
    event.preventDefault();
    if(sending||uploading||duplicateNomination)return;
    setSending(true);setMessage('');
    const result=await ask({action:'nominate',category,member,photo},true,error=>setMessage(error.code==='duplicate_nomination'?duplicate:error.message));
    setSending(false);
    if(result)onSuccess();
  }
  async function upload(event){
    const input=event.currentTarget;
    setUploading(true);setPhoto('');setMessage('');
    try{setPhoto(await loadImage(input.files[0]));}
    catch(error){input.value='';setMessage(error.message);}
    finally{setUploading(false);}
  }
  return <form className="stack-form nomination-inline" onSubmit={submit}>
    <label>Buscar en el padrón<input type="search" placeholder="Nombre o apellido" value={filter} onChange={event=>setFilter(event.target.value)}/></label>
    <label>¿A quién postulas?<select value={member} required onChange={event=>{setMember(event.target.value);setMessage('');}}>
      <option value="">Elige a alguien del padrón</option>
      {matching.map(person=><option value={person.id} key={person.id}>{personLabel(person)}</option>)}
    </select></label>
    {!matching.length&&<small role="status">No hay coincidencias en el padrón.</small>}
    <label className="photo-drop">Foto autorizada · opcional<input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/></label>
    {photo&&<img className="admin-preview" src={photo} alt="Vista previa de la foto de postulación"/>}
    {duplicateNomination?<p className="award-duplicate" role="status">{duplicate} Puedes elegirla desde la pestaña Votar.</p>:message&&<p role="alert" className="alert">{message}</p>}
    <button className="btn btn-red" disabled={duplicateNomination||uploading||sending}>Publicar postulación <ArrowRight size={15}/></button>
  </form>;
}
function AwardCard({category,index,state,ask,notify,openProfile,mode}){
  const [selected,setSelected]=useState(''),[revealed,setRevealed]=useState(false),[busy,setBusy]=useState(false),[expanded,setExpanded]=useState(false);
  const formId=useId();
  const nominees=state.nominees.filter(n=>n.category===category.id);
  const locked=state.myBallots[category.id];
  const votes=state.results?.[category.id]??{};
  const highest=Math.max(0,...Object.values(votes));
  const winners=highest?nominees.filter(n=>votes[n.id]===highest):[];
  const canNominate=['draft','open'].includes(state.phase);
  const identity=state.awardProfile;
  async function vote(){
    setBusy(true);
    if(await ask({action:'vote',category:category.id,nominee:selected}))notify('¡Tu voto quedó guardado!');
    setBusy(false);
  }
  function toggleNomination(){
    if(!identity){openProfile(true,()=>setExpanded(true));return;}
    setExpanded(value=>!value);
  }
  return <article className="award-card" data-expanded={expanded} style={{'--award-accent':accents[index%accents.length]}}>
    <header className="award-card-top">
      <span className="award-seal"><Trophy size={12}/> Categoría {index+1}</span>
      <img className="award-card-sticker" src={'/assets/stickers/'+decorations[index%decorations.length]+'.webp'} alt="" width="118" height="118"/>
      <h2>{category.title}</h2>
    </header>
    {mode==='nominate'?<div className="award-card-body">
      {identity&&<p className="award-mini-count">{nominees.length} {nominees.length===1?'persona postulada':'personas postuladas'}</p>}
      {canNominate?<div className="buttons award-card-actions">
        <button className={'btn '+(expanded?'btn-navy':'btn-outline')} onClick={toggleNomination} aria-expanded={expanded} aria-controls={expanded?formId:undefined}><UserRound size={16}/> {expanded?'Cerrar postulación':'Postular en esta categoría'}</button>
      </div>:<p>Las postulaciones ya cerraron.</p>}
      {expanded&&identity&&canNominate&&<div id={formId}><NominationForm category={category.id} state={state} ask={ask} onSuccess={()=>{setExpanded(false);notify('¡Postulación publicada!');}}/></div>}
    </div>:state.phase==='revealed'?identity?revealed?<div className="award-reveal"><Trophy size={34}/><strong>{winners.map(n=>n.member).join(' y ')||'Sin votos válidos'}</strong>{highest>0&&<p>{highest} {highest===1?'voto':'votos'} por ganador</p>}</div>:
      <button className="btn btn-gold" onClick={()=>setRevealed(true)}><Mail size={18}/> Abrir el sobre</button>:
      <button className="btn btn-outline" onClick={()=>openProfile(true)}>Abrir mi pasaporte</button>:
      <div className="award-card-body">
        {identity&&nominees.length>0?<fieldset className="award-options"><legend>Personas postuladas</legend>
          {nominees.map(n=><label key={n.id}>
            <input type="radio" name={formId+'-candidate'} disabled={state.phase!=='open'||Boolean(locked)||busy} checked={(locked||selected)===n.id} onChange={()=>setSelected(n.id)}/>
            {n.photo&&<img src={n.photo} alt="" loading="lazy"/>}<span><strong>{n.member}</strong>{n.reason&&<small>{n.reason}</small>}</span>
          </label>)}
        </fieldset>:identity?<p className="nomination-empty"><Gift size={19}/> Todavía no hay postulaciones.</p>:null}
        {locked&&<p className="vote-stamp" role="status"><Check size={17}/> Voto guardado</p>}
        {!identity&&<button className="btn btn-outline" onClick={()=>openProfile(true)}><UserRound size={16}/> Ver postulados con mi pasaporte</button>}
        {state.phase==='open'&&identity&&!locked&&nominees.length>0&&<button className="btn btn-red" disabled={!selected||busy} onClick={vote}><Vote size={16}/> Confirmar voto</button>}
        {state.phase==='closed'&&<p>La votación ha cerrado.</p>}
      </div>}

  </article>;
}
export function Awards(props){
  const {state,openProfile,sub}=props;
  const [mode,setMode]=useState(sub==='postular'?'nominate':'vote');
  useEffect(()=>{if(sub==='postular')setMode('nominate');if(sub==='votar')setMode('vote');},[sub]);
  return <Panel title="CENDII Awards" kicker="La gala de CENDIIWISH" description="Postula en tus categorías favoritas y elige a quién le das tu voto." theme="awards">
    <div className="gala-board">
      <div className="gala-garland" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{'--bulb':i%3,'--drop':Math.sin(i/15*Math.PI)*24+'px'}}/>)}</div>
      <div className="award-session">
        <span className="gala-state"><Sparkles size={16}/> {awardPhase[state.phase]}</span>
        {state.awardProfile?<p><Check size={17}/> Un voto por categoría · {personLabel(state.awardProfile)}</p>:
          <button className="btn btn-gold" onClick={()=>openProfile(true)}><UserRound size={16}/> Mi pasaporte</button>}
      </div>
      <div className="award-action-tabs" aria-label="Acciones de los Awards">
        <button className="btn" aria-pressed={mode==='vote'} onClick={()=>setMode('vote')}><Vote size={17}/> Votar y ver postulados</button>
        <button className="btn" aria-pressed={mode==='nominate'} onClick={()=>setMode('nominate')}><UserRound size={17}/> Postular</button>
      </div>
      <div className="award-cards">{state.categories.map((category,index)=><AwardCard key={mode+category.id} {...props} category={category} index={index} mode={mode}/>)}</div>
    </div>
  </Panel>;
}
