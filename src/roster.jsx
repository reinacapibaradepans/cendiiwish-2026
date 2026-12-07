import React,{useEffect,useId,useState} from 'react';
import {Check,Search,UserRound} from 'lucide-react';

export function PassportName({value,onChange}){
  const id=useId();
  const [selected,setSelected]=useState(''),[search,setSearch]=useState({term:'',names:[],error:false});
  const [active,setActive]=useState(-1);
  const term=value.trim();
  const visible=term.length>=2&&selected!==term&&search.term===term;
  useEffect(()=>{
    if(term.length<2||selected===term)return;
    const cancel=new AbortController();
    const timer=setTimeout(async()=>{
      try{
        const response=await fetch('/api/community?'+new URLSearchParams({buscarIntegrante:term}),{signal:cancel.signal});
        if(!response.ok)throw Error();
        const data=await response.json();
        setSearch({term,names:data.names,error:false});setActive(-1);
      }catch(error){if(error.name!=='AbortError')setSearch({term,names:[],error:true});}
    },180);
    return()=>{clearTimeout(timer);cancel.abort();};
  },[term,selected]);
  function select(name){
    setSelected(name);onChange(name);setActive(-1);
  }
  function key(event){
    if(!visible||!search.names.length)return;
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();
      const count=search.names.length,direction=event.key==='ArrowDown'?1:-1;
      setActive(index=>index===-1?(direction===1?0:count-1):(index+direction+count)%count);
    }
    if(event.key==='Enter'&&active>=0){event.preventDefault();select(search.names[active]);}
  }
  return <div className="passport-search">
    <label htmlFor={id}>Tu nombre en el padrón</label>
    <div className="passport-input"><Search size={18} aria-hidden="true"/><input id={id} autoFocus value={value} name="name" autoComplete="off" maxLength={110} required placeholder="Escribe un nombre o apellido"
      onChange={event=>{setSelected('');setActive(-1);onChange(event.target.value);}} onKeyDown={key}
      role="combobox" aria-autocomplete="list" aria-controls={id+'-choices'} aria-expanded={visible&&search.names.length>0} aria-activedescendant={visible&&active>=0?id+'-choice-'+active:undefined}/>
      {selected===term&&term&&<Check size={18} aria-label="Nombre elegido"/>}
    </div>
    <ul id={id+'-choices'} className="passport-choices" role="listbox" aria-label="Coincidencias del padrón" hidden={!visible||!search.names.length}>
      {search.names.map((name,i)=><li key={name} role="option" id={id+'-choice-'+i} aria-selected={i===active} onClick={()=>select(name)}><UserRound size={16} aria-hidden="true"/>{name}</li>)}
    </ul>
    {visible&&!search.names.length&&<small role="status">{search.error?'El buscador no está disponible. Puedes entrar con tu nombre completo.':'No encontramos coincidencias. Prueba con otro nombre o apellido.'}</small>}
  </div>;
}
