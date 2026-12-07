import React,{createContext,useContext,useEffect,useState} from 'react';
import {ArrowRight,ArrowUpRight,Gamepad2,Sparkles,Images,Mail,Trophy,ChartNoAxesColumnIncreasing,House,Snowflake,Gift,Shirt,ChevronDown} from 'lucide-react';
import {mascot} from './data.mjs';

export const sections=[
  ['arcade','Arcade',Gamepad2,'Tres juegos para compartir con el perrito CENDII.'],
  ['destino','El Oráculo de Diago',Sparkles,'Tarot, horóscopo y bola de cristal.'],
  ['mascota','Foto con CENDII',Shirt,'Prepara una postal con tu retrato y el perrito.'],
  ['memes','Memeland',Images,'Crea y comparte tus memes.'],
  ['cartitas','Confesiones CENDII',Mail,'Deja un mensaje con tu alias o en anónimo.'],
  ['awards','CENDII Awards',Trophy,'Postula a alguien y vota por tus favoritos.'],
  ['ranking','Ranking',ChartNoAxesColumnIncreasing,'Consulta los récords del equipo.'],
];
export const nav=[['inicio','Inicio',House],...sections];
const InlinePanel=createContext(false);

export function goToSection(id,motion=false){
  if(id==='inicio'){window.scrollTo({top:0,behavior:motion?'smooth':'instant'});return;}
  const element=document.getElementById('seccion-'+id);
  if(!element)return;
  if(element instanceof HTMLDetailsElement)element.open=true;
  element.scrollIntoView({block:'start',behavior:motion?'smooth':'instant'});
}
export function Link({to,children,onClick,...props}){
  return <a href={'#/'+to} {...props} onClick={event=>{
    onClick?.(event);
    if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    if(location.hash==='#/'+to&&(!to.includes('/'))){
      event.preventDefault();goToSection(to,document.documentElement.dataset.motion!=='off');
    }
  }}>{children}</a>;
}
export function HomeSection({id,title,Icon,description,children}){
  return <details className={'home-section home-section-'+id} id={'seccion-'+id} open>
    <summary>
      <span className="home-section-icon"><Icon size={22}/></span>
      <span className="home-section-title"><strong role="heading" aria-level={2}>{title}</strong><small>{description}</small></span>
      <ChevronDown className="home-section-arrow" size={21}/>
    </summary>
    <InlinePanel.Provider value={true}>{children}</InlinePanel.Provider>
  </details>;
}
export function Brand({settings={},footer=false}){
  return <Link to="inicio" className="brand" aria-label="CENDIIWISH 2026, inicio">
    {settings.logo?<img className="official-logo" src={settings.logo} alt="Logo oficial CENDII"/>:<span className="brand-mark"><Snowflake size={24}/></span>}
    <span><b>{footer?'CENDII XP':'CENDIIWISH'}</b><small>{footer?'Conecta · Vive · Comparte':'NAVIDAD 2026'}</small></span>
  </Link>;
}
export function Mascot({settings,variant='santa',className='',fallback=null}){
  const source=settings?.mascots?.[variant]??settings?.mascots?.santa;
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[source]);
  return source&&!failed?<img className={className} src={source} alt="Mascota oficial de CENDII" onError={()=>setFailed(true)}/>:fallback;
}
export function Panel({theme='sky',title,kicker,description,children}){
  const inline=useContext(InlinePanel);
  if(inline)return <div className={'route route-'+theme+' home-panel'}><div className="route-body">{children}</div></div>;
  return <main id="main" className={'route route-'+theme}>
    <header className="route-heading"><div className="wrap"><span className="eyebrow"><Snowflake size={15}/>{kicker}</span><h1>{title}</h1><p>{description}</p></div></header>
    <div className="wrap route-body">{children}</div>
  </main>;
}
export function Empty({icon:Icon=Snowflake,title,children}){
  return <div className="empty"><span><Icon size={28}/></span><h3>{title}</h3>{children&&<p>{children}</p>}</div>;
}
export function Home({settings,earn,motion,children}){
  const [secret,setSecret]=useState('');
  const [offset,setOffset]=useState(0);
  const [lit,setLit]=useState(false),[scene,setScene]=useState({id:'',count:0});
  function activate(id){
    setScene(current=>({id,count:current.count+1}));
    if(id==='tree')setLit(value=>!value);
    if(id==='gift')discover('hero');
  }
  useEffect(()=>{
    if(!motion){setOffset(0);return;}
    let scheduled=false;
    const scroll=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{setOffset(Math.min(scrollY,760)*.26);scheduled=false;});}};
    window.addEventListener('scroll',scroll,{passive:true});
    return()=>window.removeEventListener('scroll',scroll);
  },[motion]);
  const discover=place=>{setSecret(place);earn('secret');};
  return <main id="main">
    <section className="hero">
      <div className="hero-landscape" style={{transform:'translateY('+offset+'px)'}}/>
      <div className="hero-shade"/>
      <div className="snow" aria-hidden="true">{Array.from({length:30},(_,i)=><i key={i} style={{left:((i*37+9)%100)+'%',top:((i*29+13)%99)+'%',animationDelay:-(i%13)+'s',animationDuration:(9+i%11)+'s',opacity:.22+(i%5)*.14}}/>)}</div>
      <span className="hero-sparkle sparkle-a" aria-hidden="true">✦</span><span className="hero-sparkle sparkle-b" aria-hidden="true">✧</span>
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <span className="hero-label"><Snowflake size={15}/> CENDII XP <span></span> AREQUIPA, PERÚ</span>
          <h1>Cendiiwish <strong>2026<span>.</span></strong></h1>
          <p className="hero-script">Una Navidad, mil historias.</p>
          <p className="hero-tagline">Conecta · Vive · Comparte</p>
          <div className="hero-actions">
            <Link className="btn btn-red" to="recorrido"><ChevronDown size={19}/> Explorar el universo <ArrowRight size={18}/></Link>
            <Link className="btn btn-glass" to="arcade"><Gamepad2 size={21}/> Empezar a jugar</Link>
          </div>
          <div className="hero-shortcuts"><Link to="destino">Visita el Oráculo <ArrowUpRight size={14}/></Link><Link to="awards">Ir a los Awards <ArrowUpRight size={14}/></Link></div>
        </div>
        <div className="hero-playground" aria-label="Escena navideña interactiva">
          <div className="scene-snowbed" aria-hidden="true"/>
          {[['mascot','Saludar al perrito CENDII'],['tree','Cambiar las luces del árbol'],['gift','Abrir regalo escondido']].map(([id,label])=>
            <button type="button" key={id} className={'scene-piece scene-piece-'+id} aria-label={label} aria-pressed={id==='tree'?lit:undefined} onClick={()=>activate(id)}>
              <span className={'piece-figure '+(scene.id===id?'piece-pop':'')} key={scene.id===id?scene.count:0}>
                {id==='mascot'?<Mascot settings={settings} variant="renoluz"/>:<img src={'/assets/stickers/'+id+'.webp'} alt=""/>}
                {id==='tree'&&lit&&<span className="tree-lights" aria-hidden="true">{[[49,24],[38,40],[60,42],[32,56],[50,59],[67,59],[44,71],[61,74]].map(([x,y],i)=><i key={i} style={{left:x+'%',top:y+'%','--light':i%3}}/>)}</span>}
                {id==='gift'&&secret==='hero'&&<span className="gift-stars" aria-hidden="true">✦ ✧ ✦</span>}
              </span>
            </button>)}
          {scene.id&&<p className="scene-note" role="status">{scene.id==='mascot'?'¡Hola, soy CENDII!':scene.id==='tree'?(lit?'¡Luces encendidas!':'Luces apagadas'):'¡Encontraste la estrella del pueblo!'}</p>}
        </div>
      </div>
      <div className="hero-snowbank" aria-hidden="true"><svg viewBox="0 0 1440 45" preserveAspectRatio="none"><path d="M0 20C142 35 225 40 455 24c279-19 382 7 520 9 214 4 321-38 465-21v33H0z" fill="#fff9ef"/></svg></div>
    </section>
    <div className="home-boulevard">
      <div className="boulevard-landscape" aria-hidden="true"/>
      {motion&&<div className="boulevard-snow" aria-hidden="true">{Array.from({length:29},(_,i)=><i key={i} style={{'--snow-x':((i*47+9)%100)+'%','--snow-d':-(i%17)*1.3+'s','--snow-time':(12+i%10)+'s','--snow-size':(2+i%3)+'px'}}/>)}</div>}
      <div className="wrap home-sections">
        <nav className="section-jumps" id="seccion-recorrido" aria-label="Secciones de la página">{sections.map(([id,title,Icon])=><Link to={id} key={id}><Icon size={16}/>{title}</Link>)}</nav>
        {settings.note&&<p className="alert">{settings.note}</p>}
        {children}
      </div>
    </div>
  </main>;
}
export function Footer({settings,mode}){
  return <footer className="footer"><div className="wrap footer-inner">
    <div><Brand settings={settings} footer/><p>Hecho con cariño y chocolatada.</p></div>
    <Mascot settings={settings} variant="corona" className="footer-mascot"/>
    <div className="footer-links"><strong>CENDIIWISH 2026</strong>{mode&&<span>{mode}</span>}<Link to="admin">Administración</Link></div>
  </div></footer>;
}

export async function exportCard(title,lines,{image='',background='#10264b'}={}){
  const canvas=document.createElement('canvas');
  canvas.width=900;canvas.height=900;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,900,900);
  gradient.addColorStop(0,background);gradient.addColorStop(1,'#271945');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,900,900);
  if(image){
    const img=new Image();img.crossOrigin='anonymous';img.src=image;
    try{await img.decode();const scale=Math.min(470/img.width,500/img.height);ctx.drawImage(img,450-img.width*scale/2,690-img.height*scale,img.width*scale,img.height*scale);}catch{}
  }
  ctx.strokeStyle='#f4c64e';ctx.lineWidth=3;ctx.strokeRect(35,35,830,830);
  ctx.textAlign='center';ctx.fillStyle='#f4c64e';ctx.font='bold 30px sans-serif';ctx.fillText('✦   CENDIIWISH 2026   ✦',450,105);
  ctx.font='bold 56px sans-serif';ctx.fillStyle='#fff9ef';ctx.fillText(title,450,185,750);
  ctx.font='31px sans-serif';
  let y=image?745:268;
  for(const line of lines){
    let row='';
    for(const word of line.split(' ')){
      const next=(row+' '+word).trim();
      if(ctx.measureText(next).width>726&&row){ctx.fillText(row,450,y);y+=45;row=word;}else row=next;
    }
    if(row)ctx.fillText(row,450,y);y+=58;
  }
  const link=document.createElement('a');link.download='cendiiwish.png';link.href=canvas.toDataURL();link.click();
}
export {mascot};
