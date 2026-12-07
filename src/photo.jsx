import React,{useEffect,useRef,useState} from 'react';
import {Camera,Download,Shirt,X} from 'lucide-react';
import {Empty,Panel} from './ui.jsx';
import {mascot,wardrobe} from './data.mjs';
import {loadImage} from './upload.mjs';
import {officialAssets} from './official.mjs';

const attire=['Santa','Árbol','Reno','Capa','Corona'];
const colors=['#172e60','#69354d','#244d43','#3e295c'];
const initialCrop={zoom:1,x:50,y:50};
async function decoded(src){
  const img=new Image();
  if(!src.startsWith('data:'))img.crossOrigin='anonymous';
  img.src=src;
  await img.decode();
  return img;
}

function paintPhotoCard(canvas,dog,photo,cfg){
  const ctx=canvas.getContext('2d');
  const {width,height}=canvas;
  const gradient=ctx.createLinearGradient(0,0,width,height);
  gradient.addColorStop(0,cfg.background);gradient.addColorStop(1,'#122841');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
  ctx.lineWidth=3;ctx.strokeStyle='#f5d88f';ctx.strokeRect(25,25,width-50,height-50);
  ctx.lineWidth=1;ctx.strokeRect(34,34,width-68,height-68);
  if(cfg.snow){
    for(let i=0;i<55;i++){
      const x=46+(i*123)%865,y=49+(i*191)%614;
      ctx.beginPath();ctx.arc(x,y,1+(i%5)*.8,0,Math.PI*2);ctx.fillStyle=i%5===0?'#ffeac1c9':'#e7f3ff8c';ctx.fill();
    }
  }
  ctx.textAlign='center';ctx.fillStyle='#ffebba';ctx.font='bold 26px Outfit, sans-serif';ctx.fillText('✦  CENDIIWISH 2026  ✦',width/2,92);
  ctx.fillStyle='#fff9ea';ctx.font='bold 54px Fredoka, sans-serif';ctx.fillText('Una foto con CENDII',width/2,154,820);
  if(dog){
    const scale=Math.min((photo?360:400)/dog.naturalWidth,455/dog.naturalHeight);
    const center=photo?273:480,h=dog.naturalHeight*scale,w=dog.naturalWidth*scale;
    ctx.drawImage(dog,center-w/2,629-h,w,h);
  }
  if(photo){
    const x=668,y=380,radius=151;
    ctx.beginPath();ctx.arc(x,y,radius+11,0,2*Math.PI);ctx.fillStyle='#f4cf82';ctx.fill();
    ctx.beginPath();ctx.arc(x,y,radius+6,0,2*Math.PI);ctx.fillStyle='#fff8dc';ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.clip();
    const scale=Math.max(2*radius/photo.naturalWidth,2*radius/photo.naturalHeight)*cfg.zoom,w=photo.naturalWidth*scale,h=photo.naturalHeight*scale;
    const dx=(w-2*radius)*cfg.x/100,dy=(h-2*radius)*cfg.y/100;
    ctx.drawImage(photo,x-radius-dx,y-radius-dy,w,h);ctx.restore();
    ctx.fillStyle='#fff4cf';ctx.font='bold 30px Fredoka, sans-serif';ctx.fillText('Tú y el perrito',x,595);
  }
  ctx.fillStyle='#fff9e5';ctx.font='bold 23px Outfit, sans-serif';ctx.fillText('Conecta  ·  Vive  ·  Comparte',width/2,664);
}

export function Customize({state,earn}){
  const [variant,setVariant]=useState('santa'),[background,setBackground]=useState(0),[snow,setSnow]=useState(true);
  const [photo,setPhoto]=useState(null),[filename,setFilename]=useState(''),[crop,setCrop]=useState(initialCrop);
  const [dog,setDog]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const canvas=useRef(null),input=useRef(null);
  const available=mascot.filter(key=>state.settings?.mascots?.[key]);
  const selected=available.includes(variant)?variant:available[0];
  const source=state.settings?.mascots?.[selected];
  useEffect(()=>{
    let active=true;
    setDog(null);
    if(source)decoded(source).catch(()=>decoded(officialAssets.mascots[selected])).then(image=>{if(active)setDog(image);}).catch(()=>{});
    return()=>{active=false;};
  },[source,selected]);
  useEffect(()=>{
    if(canvas.current)paintPhotoCard(canvas.current,dog,photo,{background:colors[background],snow,...crop});
  },[dog,photo,background,snow,crop]);

  async function upload(event){
    if(!event.target.files[0])return;
    const file=event.target.files[0];
    setError('');setBusy(true);
    try{
      setPhoto(await decoded(await loadImage(file,10000000)));
      setFilename(file.name);setCrop(initialCrop);
    }catch{
      setError('No se pudo abrir la foto. Usa JPG, PNG o WebP de hasta 10 MB.');
      if(input.current)input.current.value='';
    }finally{setBusy(false);}
  }
  function removePhoto(){setPhoto(null);setFilename('');setCrop(initialCrop);setError('');if(input.current)input.current.value='';}
  function download(){
    const link=document.createElement('a');
    link.href=canvas.current.toDataURL('image/png');link.download='foto-con-cendii.png';link.click();earn('personalizar');
  }
  return <Panel title="Foto con CENDII" kicker="Taller de postales" description="Recorta tu foto y llévate una postal con el perrito.">
    {!selected?<Empty icon={Shirt} title="El taller está en preparación">Los atuendos deben estar disponibles para crear tu postal.</Empty>:<div className="split cendii-photo">
      <div className="photo-preview"><canvas width="960" height="720" ref={canvas} aria-label="Vista previa de la postal con CENDII"/><small>Tu foto se procesa en tu dispositivo.</small></div>
      <div className="panel stack-form">
        <label>Tu foto<input type="file" ref={input} accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={upload}/></label>
        {error&&<p className="alert" role="alert">{error}</p>}
        {photo&&<>
          <div className="photo-file"><Camera size={16}/><span title={filename}>{filename}</span><button className="icon-btn" type="button" onClick={removePhoto} aria-label="Quitar foto"><X size={17}/></button></div>
          <fieldset className="photo-adjust"><legend>Ajustar el recorte</legend>
            {[['zoom','Acercar',1,3,.05],['x','Mover a los lados',0,100,1],['y','Mover arriba y abajo',0,100,1]].map(([key,label,min,max,step])=><label key={key}>{label}<input type="range" min={min} max={max} step={step} value={crop[key]} onChange={e=>setCrop({...crop,[key]:+e.target.value})}/></label>)}
          </fieldset>
        </>}
        <div className="photo-options">
          <label>Atuendo<select value={selected} onChange={e=>setVariant(e.target.value)}>{available.map(v=><option value={v} key={v}>{attire[mascot.indexOf(v)]}</option>)}</select></label>
          <label>Fondo<select value={background} onChange={e=>setBackground(+e.target.value)}>{wardrobe.map((v,i)=><option value={i} key={v}>{v}</option>)}</select></label>
        </div>
        <label><input type="checkbox" checked={snow} onChange={e=>setSnow(e.target.checked)}/> Copos y estrellas</label>
        <button className="btn btn-navy" onClick={download} disabled={!dog||busy}><Download size={17}/> Descargar postal</button>
      </div>
    </div>}
  </Panel>;
}
