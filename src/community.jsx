import React,{useEffect,useRef,useState} from 'react';
import {Download,Images,Mail,Send,Flag,Heart,Trophy,Sparkles,Star,ShieldCheck,UserPlus,ArrowUp,ArrowDown,Trash2,Plus,Check} from 'lucide-react';
import {Panel,Empty,Mascot} from './ui.jsx';
import {games,thresholds,levels,mascot} from './data.mjs';
import {loadImage} from './upload.mjs';
import {MusicAdmin} from './music.jsx';
import {awardPhase} from './awards.jsx';

const letterTypes=['Anécdota','Confesión divertida','Agradecimiento','Buenos deseos','Recuerdo','Próximo año'];
const templateArt=['/assets/pueblo.webp','/assets/memes.webp','/assets/arcade.webp'];
const formatter=new Intl.DateTimeFormat('es-PE',{dateStyle:'medium',timeZone:'America/Lima'});
function MemberButton({state,openProfile,online}){
  if(!online)return <p className="alert">La comunidad compartida necesita configuración.</p>;
  if(state.profile.id)return null;
  return <button className="btn btn-outline" type="button" onClick={openProfile}><UserPlus size={17}/> Entrar con mi alias</button>;
}
function MemeEditor({state,ask,notify,openProfile,online}){
  const [photo,setPhoto]=useState(templateArt[0]),[top,setTop]=useState(''),[bottom,setBottom]=useState(''),[color,setColor]=useState('#fff9ef'),[size,setSize]=useState(48),[sticker,setSticker]=useState(''),[title,setTitle]=useState(''),[sending,setSending]=useState(false);
  const canvas=useRef(null);
  useEffect(()=>{
    let current=true;
    const image=new Image();image.src=photo;
    const ctx=canvas.current.getContext('2d');
    ctx.fillStyle='#142e57';ctx.fillRect(0,0,720,540);
    image.decode().then(()=>{
      if(!current)return;
      const zoom=Math.max(720/image.width,540/image.height);
      ctx.drawImage(image,(720-image.width*zoom)/2,(540-image.height*zoom)/2,image.width*zoom,image.height*zoom);
      if(sticker){ctx.font='65px sans-serif';ctx.textAlign='right';ctx.fillText(sticker,688,455);}
      ctx.font='900 '+size+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle='#0b1725';ctx.fillStyle=color;
      for(const [label,y] of [[top,68],[bottom,494]]){ctx.strokeText(label,360,y,678);ctx.fillText(label,360,y,678);}
    }).catch(()=>{});
    return()=>{current=false;};
  },[photo,top,bottom,color,size,sticker]);
  const download=()=>{const a=document.createElement('a');a.download='mi-meme-cendii.png';a.href=canvas.current.toDataURL();a.click();};
  async function publish(e){
    e.preventDefault();
    if(!state.profile.id){openProfile();return;}
    setSending(true);
    const image=canvas.current.toDataURL('image/webp',.86);
    if(await ask({action:'meme',image,title})){notify('Tu meme ya está en Memeland.');setTitle('');}
    setSending(false);
  }
  return <section className="panel"><h2>Crea un meme</h2><div className="split">
    <canvas className="meme-preview" width="720" height="540" ref={canvas} aria-label="Vista previa del meme"/>
    <form className="stack-form" onSubmit={publish}>
      <label>Plantilla<select onChange={e=>setPhoto(templateArt[+e.target.value])} defaultValue="0"><option value="0">Pueblo nevado</option><option value="1">Álbum navideño</option><option value="2">Regalos saltarines</option></select></label>
      <label>Tu imagen<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{try{const picture=await loadImage(e.target.files[0],4000000);if(picture)setPhoto(picture);}catch(error){notify(error.message);}}}/></label>
      <label>Texto superior<input value={top} maxLength={95} onChange={e=>setTop(e.target.value)} placeholder="Cuando alguien dice…"/></label>
      <label>Texto inferior<input value={bottom} maxLength={95} onChange={e=>setBottom(e.target.value)}/></label>
      <div className="meme-edit-options"><label>Color<input type="color" value={color} onChange={e=>setColor(e.target.value)}/></label><label>Tamaño<input type="range" min="18" max="84" value={size} onChange={e=>setSize(+e.target.value)}/></label><label>Sticker<select value={sticker} onChange={e=>setSticker(e.target.value)}>{['','❄️','🎄','🎁','✨','🧣'].map(s=><option value={s} key={s}>{s||'Ninguno'}</option>)}</select></label></div>
      <label>Título para publicar<input value={title} maxLength={60} required onChange={e=>setTitle(e.target.value)}/></label>
      <div className="buttons"><button type="button" className="btn btn-outline" onClick={download}><Download size={16}/> Descargar</button><button className="btn btn-navy" disabled={!online||sending}><Send size={16}/> Publicar</button></div>
    </form>
  </div></section>;
}
function MemeCard({meme,ask,state,openProfile,notify}){
  const [report,setReport]=useState(false),[reason,setReason]=useState('');
  function action(input){if(!state.profile.id){openProfile();return null;}return ask({...input,id:meme.id});}
  return <article className="meme-card" id={'meme-'+meme.id}><img src={meme.image} alt={meme.title}/><div className="meme-card-body"><h3>{meme.title}</h3><p>{meme.author} · {formatter.format(meme.date)}</p>
    <div className="buttons">{['❤️','😂','✨'].map(emoji=><button className="btn btn-outline emoji-react" key={emoji} aria-label={'Reaccionar '+emoji} aria-pressed={meme.own===emoji} onClick={()=>action({action:'reaction',reaction:emoji})}>{emoji} {meme.reactions.filter(r=>r===emoji).length}</button>)}
      <button className="btn btn-outline emoji-react" aria-label="Votar como favorito" aria-pressed={meme.voted} onClick={()=>action({action:'memeVote'})}><Star size={16} fill={meme.voted?'currentColor':'none'}/>{meme.votes}</button>
      <button className="icon-btn" aria-expanded={report} aria-label="Reportar meme" onClick={()=>setReport(!report)}><Flag size={17}/></button></div>
    {report&&<form className="stack-form" onSubmit={async e=>{e.preventDefault();if(await action({action:'report',reason})){notify('Reporte recibido.');setReport(false);setReason('');}}}><label>Motivo del reporte<input value={reason} onChange={e=>setReason(e.target.value)} minLength={3} maxLength={220} required/></label><button className="btn btn-navy">Enviar reporte</button></form>}
  </div></article>;
}
export function Memes(props){
  const [view,setView]=useState('Más recientes');
  const all=props.state.memes;
  let visible=[...all].sort((a,b)=>b.date-a.date);
  if(view==='Más populares')visible.sort((a,b)=>b.votes+b.reactions.length-a.votes-a.reactions.length);
  if(view==='Favoritos')visible=visible.filter(m=>m.voted);
  if(view==='Memes del año')visible=visible.filter(m=>m.year);
  return <Panel title="Memeland" kicker="El álbum del pueblo" description="Crea un meme, compártelo con el equipo y guarda tus favoritos." theme="memes">
    <MemeEditor {...props}/>
    <div className="experience-heading gallery-heading"><h2 className="section-title">Galería compartida</h2><label>Orden <select value={view} onChange={e=>setView(e.target.value)}>{['Más recientes','Más populares','Favoritos','Memes del año'].map(v=><option key={v}>{v}</option>)}</select></label></div>
    {all.length>0&&<div className="light-string" aria-label="Guirnalda de memes">{all.slice(0,12).map((m,i)=><button key={m.id} title={m.title} aria-label={'Abrir '+m.title} style={{'--light':['#d94556','#e9ae36','#4c8fbd','#3c9274'][i%4]}} onClick={()=>{setView('Más recientes');requestAnimationFrame(()=>document.getElementById('meme-'+m.id)?.scrollIntoView({block:'center'}));}}/>)}</div>}
    {visible.length?<div className="card-grid">{visible.map(m=><MemeCard {...props} key={m.id} meme={m}/>)}</div>:<Empty icon={Images} title="Aquí todavía no hay memes">Publica el primero desde el editor.</Empty>}
  </Panel>;
}
export function Letters(props){
  const {state,ask,notify,online}=props;
  const [kind,setKind]=useState(letterTypes[1]),[body,setBody]=useState(''),[anonymous,setAnonymous]=useState(true),[open,setOpen]=useState({}),[sending,setSending]=useState(false);
  async function send(event){
    event.preventDefault();
    if(sending)return;
    setSending(true);
    const result=await ask({action:'letter',kind,body,anonymous});
    if(result){
      const published=result.letters.at(-1);
      if(published)setOpen(current=>({...current,[published.id]:true}));
      setBody('');notify('Tu confesión ya está publicada.');
    }
    setSending(false);
  }
  return <Panel title="Confesiones CENDII" kicker="El buzón del equipo" description="Cuenta una anécdota, deja un agradecimiento o comparte una confesión." theme="letters">
    <div className="split">
      <form className="panel stack-form" onSubmit={send}><h3>Escribe tu confesión</h3>
        <label>Tema<select value={kind} onChange={e=>setKind(e.target.value)}>{letterTypes.map(t=><option key={t}>{t}</option>)}</select></label>
        <label>Tu mensaje<textarea value={body} onChange={e=>setBody(e.target.value)} maxLength={500} minLength={3} required placeholder="Querido CENDII…"/></label><small>{body.length}/500</small>
        <label><input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)}/> Publicar de forma anónima</label>
        <MemberButton {...props}/>
        {state.profile.id&&<button className="btn btn-red" disabled={!online||sending}><Mail size={17}/> Publicar confesión</button>}
      </form>
      <div><h3 className="section-title section-title-top">Confesiones publicadas</h3>
        {state.letters.length?<div className="letter-stack">{[...state.letters].reverse().map(item=><article className={'letter '+(open[item.id]?'letter-open':'')} key={item.id}><button className="letter-toggle" aria-expanded={Boolean(open[item.id])} onClick={()=>setOpen({...open,[item.id]:!open[item.id]})}><Mail size={23}/><span><strong>{item.type}</strong><small>{item.author} · {formatter.format(item.date)}</small></span><span aria-hidden="true">{open[item.id]?'−':'+'}</span></button>{open[item.id]&&<p>{item.body}</p>}</article>)}</div>:<Empty icon={Mail} title="El buzón está en blanco">Las confesiones aparecen aquí en cuanto se publican.</Empty>}
      </div>
    </div>
  </Panel>;
}
export function Ranking({state,openProfile,online}){
  const [game,setGame]=useState('xp');
  const score=row=>game==='xp'?row.xp:(row.records[game]??0);
  const rows=[...state.ranking].filter(row=>score(row)>0).sort((a,b)=>score(b)-score(a)||a.alias.localeCompare(b.alias));
  const position=rows.findIndex(row=>row.id===state.profile.id);
  return <Panel title="Ranking CENDII XP" kicker="Marcador del pueblo" description="Sigue los récords del equipo y las marcas de tu pasaporte.">
    <div className="experience-heading ranking-heading"><label>Clasificación <select value={game} onChange={e=>setGame(e.target.value)}><option value="xp">General · XP</option>{games.map(([id,title])=><option value={id} key={id}>{title}</option>)}</select></label>
    {state.profile.id?<span className="chip">{position>=0?'Tu posición · '+(1+position):'Aún sin posición'}</span>:<MemberButton state={state} openProfile={openProfile} online={online}/>}</div>
    {rows.length?<><div className="podium">{rows.slice(0,3).map((row,i)=><article key={row.id} className={'panel podium-'+i}><Trophy size={24}/><span>#{i+1}</span><h2>{row.alias}</h2><strong>{score(row)} {game==='xp'?'XP':'puntos'}</strong></article>)}</div>
    <div className="panel table-wrap"><table><thead><tr><th>Posición</th><th>Alias</th><th>{game==='xp'?'Nivel':'Récord'}</th><th>{game==='xp'?'XP':'Puntos'}</th></tr></thead><tbody>{rows.map((r,i)=><tr key={r.id} className={r.id===state.profile.id?'my-rank':''}><td>{i+1}</td><td>{r.alias}</td><td>{game==='xp'?levels[thresholds.findLastIndex(n=>r.xp>=n)]:games.find(item=>item[0]===game)[1]}</td><td>{score(r)}</td></tr>)}</tbody></table></div></>:<Empty icon={Trophy} title="El marcador espera su primer resultado">Las partidas registradas con un alias aparecerán aquí.</Empty>}
  </Panel>;
}
function JsonEditor({title,field,value,ask,notify,help}){
  const [text,setText]=useState(()=>JSON.stringify(value,null,2));
  useEffect(()=>setText(JSON.stringify(value,null,2)),[JSON.stringify(value)]);
  return <form className="panel stack-form" onSubmit={async e=>{e.preventDefault();try{const parsed=JSON.parse(text);if(await ask({action:'adminSave',field,value:parsed}))notify('Cambios guardados.');}catch{notify('Revisa el formato JSON.');}}}><h2>{title}</h2><p>{help}</p><label>Contenido JSON<textarea value={text} onChange={e=>setText(e.target.value)} spellCheck="false" className="json"/></label><button className="btn btn-navy">Guardar</button></form>;
}
function CategoriesAdmin({value,ask,notify,locked}){
  const [rows,setRows]=useState(value);
  useEffect(()=>setRows(value),[JSON.stringify(value)]);
  const modify=(i,change)=>setRows(rows.map((r,j)=>j===i?{...r,...change}:r));
  const move=(i,j)=>{const next=[...rows];[next[i],next[j]]=[next[j],next[i]];setRows(next);};
  return <form className="panel stack-form" onSubmit={async e=>{e.preventDefault();if(await ask({action:'adminSave',field:'categories',value:rows}))notify('Categorías guardadas.');}}><h2>Categorías</h2><p>Las siete categorías originales están listas para postular. Puedes ajustar cuáles se muestran antes de abrir los votos.</p>
    <fieldset className="admin-fieldset" disabled={locked}><legend>Editar y ordenar</legend>{rows.map((r,i)=><div className="admin-category" key={r.id}><input value={r.title} onChange={e=>modify(i,{title:e.target.value})} aria-label={'Nombre de categoría '+(i+1)} required maxLength={120}/><label><input type="checkbox" checked={r.approved} onChange={e=>modify(i,{approved:e.target.checked})}/> Aprobada</label>
      <div className="buttons"><button type="button" className="icon-btn" aria-label="Subir categoría" disabled={i===0} onClick={()=>move(i,i-1)}><ArrowUp size={17}/></button><button type="button" className="icon-btn" aria-label="Bajar categoría" disabled={i===rows.length-1} onClick={()=>move(i,i+1)}><ArrowDown size={17}/></button><button type="button" className="icon-btn" aria-label="Eliminar categoría" onClick={()=>setRows(rows.filter((_,j)=>j!==i))}><Trash2 size={17}/></button></div></div>)}
      <div className="buttons"><button type="button" className="btn btn-outline" onClick={()=>setRows([...rows,{id:crypto.randomUUID(),title:'',approved:false}])}><Plus size={16}/> Añadir</button><button className="btn btn-navy">Guardar categorías</button></div>
    </fieldset>
  </form>;
}
function PeopleAdmin({state,ask,notify}){
  const [rows,setRows]=useState(state.admin.people);
  const [photos,setPhotos]=useState({}),[pasted,setPasted]=useState('');
  const [busy,setBusy]=useState(false);
  const metadata=rows.map(({id,name,distinction,active})=>({id,name,distinction:distinction??'',active}));
  const saved=state.admin.people.map(({id,name,distinction,active})=>({id,name,distinction:distinction??'',active}));
  const dirty=JSON.stringify(metadata)!==JSON.stringify(saved)||Object.keys(photos).length>0;
  useEffect(()=>setRows(state.admin.people),[JSON.stringify(state.admin.people)]);
  const modify=(i,change)=>setRows(rows.map((r,j)=>j===i?{...r,...change}:r));
  async function save(e){
    e.preventDefault();setBusy(true);
    if(await ask({action:'adminSave',field:'people',value:metadata})){
      const remaining={};
      for(const row of rows)if(Object.hasOwn(photos,row.id)){
        if(!await ask({action:'adminSave',field:'personPhoto',value:{id:row.id,photo:photos[row.id]}}))remaining[row.id]=photos[row.id];
      }
      setPhotos(remaining);
      if(!Object.keys(remaining).length)notify('Integrantes guardados.');
    }
    setBusy(false);
  }
  function importRows(){
    const entries=pasted.split(/\r?\n/).map(line=>line.split(/\t|\|/).map(value=>value.trim())).filter(fields=>fields[0]);
    if(!entries.length)return;
    if(rows.length+entries.length>500){notify('El padrón admite hasta 500 integrantes.');return;}
    setRows([...rows,...entries.map(([name,distinction=''])=>({id:crypto.randomUUID(),name,distinction,active:true,photo:''}))]);
    setPasted('');
  }
  function exportRoster(){
    const list=saved.filter(person=>person.active).map(person=>person.name+(person.distinction?' | '+person.distinction:'')).join('\n');
    const url=URL.createObjectURL(new Blob([list],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='padron-cendii.txt';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <form className="panel stack-form" onSubmit={save}><h2>Padrón de CENDII</h2>
    <p>Carga el nombre de cada integrante. Si dos comparten el mismo nombre, escribe una inicial o equipo diferente en cada ficha. Los integrantes entran en Mi pasaporte con su nombre del padrón.</p>
    <details className="nomination-form"><summary>Pegar una lista de nombres</summary><div className="stack-form">
      <label>Un nombre por línea. Puedes agregar el distintivo después de una tabulación o una barra vertical.<textarea value={pasted} onChange={e=>setPasted(e.target.value)} placeholder="Nombre completo | Equipo"/></label>
      <button type="button" className="btn btn-outline" disabled={!pasted.trim()||busy} onClick={importRows}>Añadir filas al padrón</button>
    </div></details>
    {rows.map((r,i)=><fieldset key={r.id} className="stack-form admin-fieldset"><legend>Integrante {i+1}</legend>
      <div className="split roster-fields"><label>Nombre<input required value={r.name} maxLength={70} onChange={e=>modify(i,{name:e.target.value})}/></label>
      <label>Distintivo para homónimos<input value={r.distinction??''} maxLength={32} onChange={e=>modify(i,{distinction:e.target.value})}/></label></div>
      <label><input type="checkbox" checked={r.active} onChange={e=>modify(i,{active:e.target.checked})}/> Activo</label>
      <label>Foto autorizada para el juego del voluntario<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{try{if(e.target.files[0]){const photo=await loadImage(e.target.files[0]);setPhotos(current=>({...current,[r.id]:photo}));}}catch(error){notify(error.message);}}}/></label>
      {(photos[r.id]??r.photo)&&<div className="buttons"><img className="admin-preview" src={photos[r.id]??r.photo} alt="Foto autorizada"/><button className="btn btn-outline" type="button" onClick={()=>setPhotos({...photos,[r.id]:''})}>Quitar foto</button></div>}
      <button type="button" className="btn btn-outline" disabled={busy} onClick={()=>setRows(rows.filter((_,j)=>i!==j))}>Retirar fila</button>
    </fieldset>)}
    <div className="buttons"><button type="button" className="btn btn-outline" disabled={busy||rows.length>=500} onClick={()=>setRows([...rows,{id:crypto.randomUUID(),name:'',distinction:'',active:true,photo:''}])}><Plus size={16}/> Añadir integrante</button><button className="btn btn-navy" disabled={busy||!dirty}>Guardar integrantes</button><button type="button" className="btn btn-outline" disabled={!saved.some(person=>person.active)} onClick={exportRoster}><Download size={16}/> Exportar padrón</button></div>
  </form>;
}
function csvDownload(state){
  const safe=value=>'"'+String(value).replace(/^[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"';
  const rows=[['Categoría','Nominado','Votos'],...state.admin.categories.flatMap(c=>state.admin.nominations.filter(n=>n.category===c.id).map(n=>[c.title,state.admin.people.find(p=>p.id===n.member)?.name??'',state.admin.results[c.id]?.[n.id]??0]))];
  const file=new Blob(['\ufeff'+rows.map(r=>r.map(safe).join(',')).join('\r\n')],{type:'text/csv'});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='cendii-awards-resultados.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function Moderation({state,ask}){
  return <div className="split">{[['letters','Confesiones'],['memes','Memes'],['nominations','Nominaciones']].map(([collection,title])=><section className="panel" key={collection}><h2>{title}</h2>
    {!state.admin[collection].length&&<p>Sin elementos para revisar.</p>}
    {[...state.admin[collection]].reverse().map(item=><article className="moderation-item" key={item.id}>
      <strong>{item.status} · {item.title||item.type||state.admin.people.find(p=>p.id===item.member)?.name}</strong>
      <p>{item.body||item.reason||item.author}</p>
      {(item.image||item.photo)&&<img className="admin-preview" src={item.image||item.photo} alt="Revisión de imagen"/>}
      {item.reports?.map(r=><p key={r.user}>Reporte · {r.reason}</p>)}
      <div className="buttons">
        <button className="btn btn-outline" onClick={()=>ask({action:'moderate',collection,id:item.id,status:'approved',year:item.year})}>Aprobar</button>
        <button className="btn btn-outline" onClick={()=>ask({action:'moderate',collection,id:item.id,status:'rejected'})}>Rechazar</button>
        {collection==='nominations'&&item.photo&&<button className="btn btn-outline" onClick={()=>ask({action:'moderate',collection,id:item.id,removePhoto:true})}>Retirar foto</button>}
        {collection==='memes'&&item.status==='approved'&&<button className="btn btn-outline" onClick={()=>ask({action:'moderate',collection,id:item.id,status:'approved',year:!item.year})}>{item.year?'Quitar destacado':'Meme del año'}</button>}
      </div>
    </article>)}
  </section>)}</div>;
}
export function Admin(props){
  const {state,ask,notify,online}=props;
  const [password,setPassword]=useState(''),[tab,setTab]=useState('Awards'),[pendingPhase,setPendingPhase]=useState(false);
  if(!state.profile.admin)return <Panel title="Administración" kicker="CENDIIWISH 2026" description="Área de gestión para el equipo autorizado.">
    <form className="panel stack-form admin-login" onSubmit={async e=>{e.preventDefault();if(await ask({action:'adminLogin',password}))setPassword('');}}><h2>Acceso</h2><label>Contraseña administrativa<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="btn btn-navy" disabled={!online}><ShieldCheck size={17}/> Entrar</button></form>
  </Panel>;
  const phase={draft:['open','Abrir votaciones'],open:['closed','Cerrar votaciones'],closed:['revealed','Revelar ganadores']}[state.phase];
  return <Panel title="Administración" kicker="CENDIIWISH 2026" description="Gestiona el padrón, las votaciones y las publicaciones de la comunidad.">
    <div className="tabs">{['Awards','Integrantes','Moderación','Música y recursos','Puntuaciones'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);setPendingPhase(false);}}>{t}</button>)}</div>
    {tab==='Awards'&&<div className="split"><CategoriesAdmin value={state.admin.categories} ask={ask} notify={notify} locked={state.phase!=='draft'}/>
      <section className="panel stack-form"><h2>Votación y revelación</h2><p>Estado · {awardPhase[state.phase]}</p>{phase&&(pendingPhase?<div className="buttons"><button className="btn btn-red" onClick={async()=>{if(await ask({action:'adminSave',field:'phase',value:phase[0]}))setPendingPhase(false);}}>Confirmar {phase[1].toLowerCase()}</button><button className="btn btn-outline" onClick={()=>setPendingPhase(false)}>Cancelar</button></div>:<button className="btn btn-navy" onClick={()=>setPendingPhase(true)}>{phase[1]}</button>)}<button className="btn btn-outline" onClick={()=>csvDownload(state)}><Download size={17}/> Resultados en CSV</button>
      {state.admin.nominations.map(n=><p key={n.id}>{state.admin.people.find(p=>p.id===n.member)?.name} · {state.admin.results[n.category]?.[n.id]??0} votos</p>)}</section>
    </div>}
    {tab==='Integrantes'&&<PeopleAdmin {...props}/>}
    {tab==='Moderación'&&<Moderation {...props}/>}
    {tab==='Música y recursos'&&<div className="split"><MusicAdmin tracks={state.music} ask={ask} notify={notify}/><JsonEditor field="settings" title="Identidad y aviso de la página" value={state.settings} ask={ask} notify={notify} help={'Usa note, logo y mascots. Claves de mascots: '+mascot.join(', ')+', gala. Acepta rutas /assets/ o URL HTTPS.'}/></div>}
    {tab==='Puntuaciones'&&<section className="panel"><h2>Récords registrados</h2>{state.ranking.flatMap(r=>Object.entries(r.records).map(([game,score])=><div className="admin-category" key={r.id+game}><span>{r.alias} · {games.find(g=>g[0]===game)?.[1]??game} · {score}</span><button className="btn btn-outline" onClick={()=>ask({action:'adminSave',field:'record',value:{user:r.id,game}})}>Retirar récord</button></div>))}</section>}
  </Panel>;
}
