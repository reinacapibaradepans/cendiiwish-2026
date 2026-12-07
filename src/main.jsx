import React,{useState,useEffect,useCallback} from 'react';
import {createRoot} from 'react-dom/client';
import {Menu,X,UserRound,Snowflake,Settings2,Gift} from 'lucide-react';
import {Brand,Home,HomeSection,Footer,Mascot,nav,sections,goToSection,Link} from './ui.jsx';
import {Arcade} from './arcade.jsx';
import {PassportName} from './roster.jsx';
import {Oracle,Customize} from './experiences.jsx';
import {Memes,Letters,Ranking,Admin} from './community.jsx';
import {Awards} from './awards.jsx';
import {Music} from './music.jsx';
import {levels,thresholds,fortune,gameMap} from './data.mjs';
import {officialAssets} from './official.mjs';
import './style.css';
import './winter.css';
import './village.css';

const initial={revision:-1,profile:{alias:'',xp:0,records:{},stamps:[]},ranking:[],memes:[],letters:[],categories:[],nominees:[],people:[],questions:[],music:[],settings:{},myBallots:{},awardProfile:null,rosterReady:false,awardRoster:[],awardNominations:[],phase:'draft'};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
const route=()=>location.hash==='#mapa'?['arcade']:location.hash.startsWith('#/')?location.hash.slice(2).split('/'):[ 'inicio' ];
async function api(input){
  const result=await fetch('/api/community',input?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)}:undefined);
  const payload=await result.json().catch(()=>({}));
  if(!result.ok)throw Object.assign(new Error(payload.error??'Comunidad compartida pendiente de configuración.'),{code:payload.code});
  return payload;
}
const opening=['Preparando la chocolatada…','Encendiendo las luces…','Buscando a los voluntarios perdidos…','Envolviendo regalos…','Despertando al perrito…','Calentando la chocolatada…'];
function App(){
  const [[page,sub],setRoute]=useState(route);
  const [state,setState]=useState(initial),[online,setOnline]=useState(false),[loading,setLoading]=useState(true),[menu,setMenu]=useState(false),[profile,setProfile]=useState(false),[toast,setToast]=useState(''),[help,setHelp]=useState(null);
  const [alias,setAlias]=useState(''),[invite,setInvite]=useState('');
  const [name,setName]=useState(''),[nameMode,setNameMode]=useState(false),[passportError,setPassportError]=useState(''),[entering,setEntering]=useState(false);
  const [reduce,setReduce]=useState(()=>read('motion',matchMedia('(prefers-reduced-motion: reduce)').matches));
  const passportDialog=React.useRef(null),afterPassport=React.useRef(null);
  useEffect(()=>{if(profile&&passportDialog.current&&!passportDialog.current.open)passportDialog.current.showModal();},[profile]);
  const [loadingMessage]=useState(()=>opening[Math.floor(Math.random()*opening.length)]);
  useEffect(()=>{
    const change=()=>{setRoute(route());setMenu(false);setHelp(null);};
    window.addEventListener('hashchange',change);
    const refresh=()=>api().then(next=>{setState(current=>next.revision>=current.revision?next:current);setOnline(true);}).catch(()=>{});
    refresh().finally(()=>setLoading(false));
    const poll=setInterval(()=>{if(!document.hidden)void refresh();},16000);
    return()=>{clearInterval(poll);window.removeEventListener('hashchange',change);};
  },[]);
  useEffect(()=>{document.documentElement.dataset.motion=reduce?'off':'on';write('motion',reduce);},[reduce]);
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      if(page==='admin'||(page==='arcade'&&Object.hasOwn(gameMap,sub))){window.scrollTo({top:0,behavior:'instant'});return;}
      goToSection(page);
    });
    return()=>cancelAnimationFrame(frame);
  },[page,sub,loading]);

  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),4300);return()=>clearTimeout(timer);},[toast]);
  const ask=useCallback(async(input,silent=false,onError)=>{
    try{const result=await api(input);if(result.profile)setState(current=>result.revision>=current.revision?result:current);return result;}
    catch(error){onError?.(error);if(!silent)setToast(error.message);return null;}
  },[]);
  const earn=useCallback(activity=>{if(state.profile.id)void ask({action:'activity',activity},true);},[state.profile.id,ask]);
  const openProfile=(forAwards=false,afterEntry=null)=>{
    afterPassport.current=afterEntry;
    setAlias(state.profile.alias??'');
    setName('');
    setNameMode(forAwards===true||(state.rosterReady&&!state.profile.id));
    setPassportError('');
    setProfile(true);
  };
  const profileLabel=state.awardProfile?'Mi pasaporte':state.profile.alias||'Mi pasaporte';
  async function enterPassport(event){
    event.preventDefault();
    if(entering)return;
    setPassportError('');setEntering(true);
    const result=await ask(nameMode?{action:'login',name}:{action:'login',alias,invite},true,error=>setPassportError(error.message));
    setEntering(false);
    if(result){
      setProfile(false);setToast('Tu pasaporte está listo.');
      if(result.awardProfile)afterPassport.current?.();
      afterPassport.current=null;
    }
  }
  const mode=!online?'Comunidad por configurar':state.demo?'Vista previa · modo de demostración':'';
  const settings={...state.settings,logo:state.settings.logo||officialAssets.logo,mascots:{...officialAssets.mascots,...state.settings.mascots}};
  const content={state:{...state,settings},ask,earn,online,openProfile,notify:setToast,sub};
  const selectedLevel=levels[thresholds.findLastIndex(n=>state.profile.xp>=n)];
  const components={arcade:Arcade,destino:Oracle,mascota:Customize,memes:Memes,cartitas:Letters,awards:Awards,ranking:Ranking};
  const main=page==='admin'?<Admin {...content}/>:page==='arcade'&&Object.hasOwn(gameMap,sub)?<Arcade {...content}/>:
    <Home settings={settings} earn={earn} motion={!reduce}>
      {sections.map(([id,title,Icon,description])=>{
        const Component=components[id];
        return <HomeSection key={id} id={id} title={title} Icon={Icon} description={description}>
          <Component {...content} embedded sub={page===id?sub:undefined}/>
        </HomeSection>;
      })}
    </Home>;
  return <>
    <a className="skip" href="#main" onClick={e=>{e.preventDefault();const current=document.getElementById('main');current?.setAttribute('tabindex','-1');current?.focus();}}>Saltar al contenido</a>
    <header className="header"><div className="header-inner wrap">
      <Brand settings={settings}/>
      <nav aria-label="Principal" className={menu?'primary-nav open':'primary-nav'}>
        {nav.map(([id,title,Icon])=><Link key={id} to={id} aria-current={page===id?'page':undefined}><Icon size={15}/>{title}</Link>)}
      </nav>
      <div className="header-actions">
        <button className="icon-btn motion-toggle" aria-pressed={reduce} aria-label="Reducir movimiento" title="Reducir movimiento" onClick={()=>setReduce(!reduce)}><Settings2 size={18}/></button>
        <button className="profile-trigger" aria-label={profileLabel} onClick={()=>openProfile()}><UserRound size={16}/><span>{profileLabel}</span></button>
        <button className="icon-btn mobile-menu" aria-expanded={menu} aria-label="Menú" onClick={()=>setMenu(!menu)}>{menu?<X size={23}/>:<Menu size={23}/>}</button>
      </div>
    </div></header>
    {main}
    <Footer settings={settings} mode={mode}/>
    <Music music={state.music}/>
    {!sub&&<div className="help-float">{help&&<div className="help-message"><button className="icon-btn" aria-label="Minimizar ayuda" onClick={()=>setHelp(null)}><X size={16}/></button><p>{help}</p><Link to="arcade">Ir al Arcade</Link></div>}
      <button className="help-trigger" aria-expanded={Boolean(help)} aria-label="Ayuda del pueblo" onClick={()=>setHelp(help?null:fortune[Math.floor(Math.random()*fortune.length)])}><Mascot settings={settings} variant="capa" fallback={<Gift size={21}/>}/></button></div>}
    {toast&&<div className="toast" role="status">{toast}</div>}
    {loading&&<div className="loading" role="status"><Mascot settings={settings} fallback={<Snowflake size={39}/>}/><strong>{loadingMessage}</strong><progress aria-label="Cargando"/></div>}
    {profile&&<dialog ref={passportDialog} className="profile-dialog" aria-labelledby="profile-title" onCancel={e=>{e.preventDefault();setProfile(false);}}>
      <button aria-label="Cerrar pasaporte" className="icon-btn dialog-close" onClick={()=>setProfile(false)}><X size={21}/></button>
      <span className="eyebrow"><Snowflake size={15}/> CENDII XP</span><h2 id="profile-title">Mi pasaporte</h2>
      {state.profile.id&&(!nameMode||state.awardProfile)?<>
        <p>{state.awardProfile?.name||state.profile.alias||'Administración'}</p>
        <p className="passport-xp">{selectedLevel} · {state.profile.xp} XP</p>
        <div className="stamp-list">{state.profile.stamps.length?state.profile.stamps.map(s=><span key={s}>{s.replace('juego:','').replace('récord:','Récord · ')}</span>):<p>Tu primer sello te espera en el Arcade.</p>}</div>
        <div className="buttons">
          {!state.awardProfile&&state.rosterReady&&<button className="btn btn-navy" onClick={()=>{setPassportError('');setNameMode(true);}}>Activar con mi nombre</button>}
          <button className="btn btn-outline" onClick={async()=>{if(await ask({action:'logout'}))setProfile(false);}}>Cerrar sesión</button>
        </div>
      </>:
      <form className="stack-form" onSubmit={enterPassport}>
        {nameMode?<><p>Escribe unas letras y elige tu nombre de la lista.</p>
          <PassportName value={name} onChange={setName}/>
        </>:<>
          <p>{online?(state.demo?'Crea un alias para probar el pasaporte.':'Usa un alias y tu invitación para entrar al pueblo.'):'El pasaporte compartido necesita la configuración de comunidad.'}</p>
          <label>Tu alias<input autoFocus value={alias} minLength={2} maxLength={26} required onChange={e=>setAlias(e.target.value)}/></label>
          {!state.demo&&<label>Código de invitación<input type="password" value={invite} required onChange={e=>setInvite(e.target.value)}/></label>}
        </>}
        {passportError&&<p className="alert" role="alert">{passportError}</p>}
        <div className="buttons"><button className="btn btn-red" disabled={!online||entering}>Entrar al pueblo</button>
          {state.rosterReady&&page!=='awards'&&<button className="btn btn-outline" type="button" onClick={()=>{setPassportError('');setNameMode(!nameMode);}}>{nameMode?'Entrar con alias':'Entrar con mi nombre'}</button>}</div>
      </form>}
    </dialog>}
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);
