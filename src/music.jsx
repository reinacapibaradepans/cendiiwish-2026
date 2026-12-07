import React,{useEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowUp,AudioLines,ExternalLink,Pause,Play,Plus,Shuffle,SkipBack,SkipForward,Trash2,Volume2,VolumeX} from 'lucide-react';
import {isYouTubeLink,youtubeVideoId} from './youtube.mjs';

const localTracks=[
  {title:'Estrellas de caramelo',url:'/assets/estrellas.mp3'},
  {title:'Paseo de madrugada',url:'/assets/paseo.mp3'},
  {title:'Luces en la nieve',url:'/assets/luces.mp3'},
];
function savedVolume(){
  try{const volume=JSON.parse(localStorage.getItem('volume'));if(Number.isFinite(volume))return Math.min(1,Math.max(0,volume));}catch{}
  return .42;
}
function savedVideos(){
  try{
    const values=JSON.parse(localStorage.getItem('cendii-youtube'))??[];
    return Array.isArray(values)?values.filter(track=>typeof track?.title==='string'&&youtubeVideoId(track.url)).slice(0,25):[];
  }catch{return [];}
}
export function Music({music}){
  const [personal,setPersonal]=useState(savedVideos),[url,setUrl]=useState(''),[showLink,setShowLink]=useState(false),[linkStatus,setLinkStatus]=useState('');
  const tracks=[...localTracks,...music,...personal];
  const [index,setIndex]=useState(0),[open,setOpen]=useState(false),[playing,setPlaying]=useState(false);
  const [volume,setVolume]=useState(savedVolume),[mute,setMute]=useState(false),[shuffle,setShuffle]=useState(false);
  const [hint,setHint]=useState(''),[loadedVideo,setLoadedVideo]=useState(null);
  const audio=useRef(null),wanted=useRef(false);
  const track=tracks[index%tracks.length];
  const video=youtubeVideoId(track.url);
  const nextTrackLabel='Pista · '+(index%tracks.length+1)+' de '+tracks.length;

  useEffect(()=>{
    const element=audio.current;
    element.volume=volume;element.muted=mute;
    try{localStorage.setItem('volume',JSON.stringify(volume));}catch{}
  },[volume,mute]);
  function play(){
    setHint('');
    audio.current.play().catch(error=>{if(error.name!=='AbortError')setHint('No se pudo reproducir esta pista.');});
  }
  useEffect(()=>{
    setHint('');
    setLoadedVideo(null);
    if(video){audio.current.pause();wanted.current=false;}
    else if(wanted.current)play();
  },[track.url,video]);
  function step(direction){
    const offset=shuffle&&tracks.length>1?1+Math.floor(Math.random()*(tracks.length-1)):direction;
    const next=(index%tracks.length+offset+tracks.length)%tracks.length;
    if(next===index%tracks.length&&wanted.current&&!video){audio.current.currentTime=0;play();}
    else setIndex(next);
  }
  function choose(value){setIndex(Number(value));}
  function addVideo(event){
    event.preventDefault();
    const raw=url.trim();
    const id=youtubeVideoId(/^https:\/\//i.test(raw)?raw:'https://'+raw);
    if(!id){setLinkStatus('Pega el enlace de un video de YouTube.');return;}
    const existing=tracks.findIndex(item=>youtubeVideoId(item.url)===id);
    if(existing>=0)choose(existing);
    else{
      if(personal.length>=25){setLinkStatus('Tu lista tiene 25 videos. Quita uno para agregar otro.');return;}
      const next=[...personal,{title:'Video de YouTube '+(personal.length+1),url:'https://www.youtube.com/watch?v='+id}];
      setPersonal(next);choose(tracks.length);
      try{localStorage.setItem('cendii-youtube',JSON.stringify(next));}catch{}
    }
    setUrl('');setShowLink(false);setLinkStatus('');
  }
  function removePersonal(){
    const selected=index%tracks.length,offset=localTracks.length+music.length;
    if(selected<offset)return;
    const next=personal.filter((_,i)=>i!==selected-offset);
    setPersonal(next);setIndex(Math.min(selected,offset+next.length-1));
    try{localStorage.setItem('cendii-youtube',JSON.stringify(next));}catch{}
  }

  return <div className="music-float">
    <audio ref={audio} src={video?undefined:track.url} preload="none" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>step(1)}/>
    {open&&<div className={'music-panel '+(video?'music-video-panel':'')}>
      <div className="music-caption"><AudioLines size={17}/><strong>{track.title}</strong></div>
      <label className="music-track-list"><span>{nextTrackLabel}</span><select aria-label="Elegir pista" value={index%tracks.length} onChange={event=>choose(event.target.value)}>
        {tracks.map((item,i)=><option key={i} value={i}>{item.title}</option>)}
      </select></label>
      <div className="audio-controls">
        <button className="icon-btn" aria-label="Aleatorio" aria-pressed={shuffle} onClick={()=>setShuffle(!shuffle)}><Shuffle size={15}/></button>
        <button className="icon-btn" aria-label="Anterior" onClick={()=>step(-1)}><SkipBack size={17}/></button>
        {video?<button className="icon-btn music-play" aria-label={loadedVideo===video?'Cerrar video':'Cargar video de YouTube'} onClick={()=>setLoadedVideo(loadedVideo===video?null:video)}>{loadedVideo===video?<Pause size={17}/>:<Play size={17}/>}</button>:
          <button className="icon-btn music-play" aria-label={playing?'Pausar':'Reproducir'} onClick={()=>{wanted.current=!playing;if(playing)audio.current.pause();else play();}}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>}
        <button className="icon-btn" aria-label="Siguiente" onClick={()=>step(1)}><SkipForward size={17}/></button>
        {!video&&<button className="icon-btn" aria-label={mute?'Activar sonido':'Silenciar'} onClick={()=>setMute(!mute)}>{mute?<VolumeX size={17}/>:<Volume2 size={17}/>}</button>}
      </div>
      {video?<>
        {loadedVideo===video&&<iframe src={'https://www.youtube-nocookie.com/embed/'+video+'?playsinline=1'} title={'YouTube · '+track.title} allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>}
        <a href={'https://www.youtube.com/watch?v='+video} className="music-external" target="_blank" rel="noopener noreferrer">Abrir en YouTube <ExternalLink size={14}/></a>
      </>:<label className="volume">Volumen<input aria-label="Volumen" type="range" min="0" max="1" step=".02" value={volume} onChange={event=>setVolume(+event.target.value)}/></label>}
      <div className="music-youtube-actions">
        <button type="button" className="btn btn-outline" aria-expanded={showLink} onClick={()=>{setShowLink(value=>!value);setLinkStatus('');}}><Plus size={16}/> Añadir enlace de YouTube</button>
        {index%tracks.length>=localTracks.length+music.length&&<button className="icon-btn" onClick={removePersonal} aria-label="Quitar video de mi lista"><Trash2 size={17}/></button>}
      </div>
      {showLink&&<form className="stack-form music-link-form" onSubmit={addVideo}>
        <label>Enlace de YouTube<input type="text" value={url} inputMode="url" autoComplete="off" placeholder="https://youtu.be/…" required maxLength={500} onChange={event=>setUrl(event.target.value)}/></label>
        <button className="btn btn-navy">Agregar a mi lista</button><small>Tu lista se guarda en este navegador.</small>
      </form>}
      {linkStatus&&<small role="status">{linkStatus}</small>}
      {hint&&<small role="status">{hint}</small>}
    </div>}
    <button className="music-trigger" onClick={()=>{if(open)setLoadedVideo(null);setOpen(!open);}} aria-expanded={open} aria-label="Reproductor musical"><AudioLines size={18}/><span>Música</span></button>
  </div>;
}
export function MusicAdmin({tracks,ask,notify}){
  const [title,setTitle]=useState(''),[url,setUrl]=useState(''),[busy,setBusy]=useState(false);
  async function save(value){
    if(busy)return false;
    setBusy(true);
    const result=await ask({action:'adminSave',field:'music',value});
    setBusy(false);
    return Boolean(result);
  }
  async function add(event){
    event.preventDefault();
    if(isYouTubeLink(url)&&!youtubeVideoId(url)){notify('Pega el enlace de un video individual de YouTube.');return;}
    if(await save([...tracks,{title,url}])){setTitle('');setUrl('');notify('Pista añadida al reproductor.');}
  }
  function move(index,step){
    const list=[...tracks];
    [list[index],list[index+step]]=[list[index+step],list[index]];
    void save(list);
  }
  return <section className="panel stack-form"><h2>Lista de reproducción</h2><p>Añade videos individuales de YouTube o archivos de audio. Tus pistas se suman a las canciones originales del pueblo.</p>
    <form className="stack-form" onSubmit={add}>
      <label>Título de la pista<input required maxLength={80} value={title} onChange={event=>setTitle(event.target.value)}/></label>
      <label>Enlace del video o del audio<input required maxLength={500} placeholder="https://youtu.be/…" value={url} onChange={event=>setUrl(event.target.value)}/></label>
      <button className="btn btn-navy" disabled={busy}><Plus size={16}/> Añadir a la lista</button>
    </form>
    {tracks.map((track,i)=><div key={i} className="admin-category music-admin-item">
      <div><strong>{track.title}</strong><small>{youtubeVideoId(track.url)?'YouTube':'Audio'}</small></div>
      <div className="buttons"><button className="icon-btn" aria-label={'Subir '+track.title} disabled={busy||i===0} onClick={()=>move(i,-1)}><ArrowUp size={17}/></button>
      <button className="icon-btn" aria-label={'Bajar '+track.title} disabled={busy||i===tracks.length-1} onClick={()=>move(i,1)}><ArrowDown size={17}/></button>
      <button className="icon-btn" aria-label={'Retirar '+track.title} disabled={busy} onClick={()=>save(tracks.filter((_,index)=>index!==i))}><Trash2 size={17}/></button></div>
    </div>)}
  </section>;
}
