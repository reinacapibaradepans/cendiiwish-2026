import { randomUUID, createHmac, timingSafeEqual, createHash } from 'node:crypto';
import { categories, gameMap, activities } from '../src/data.mjs';
import {isYouTubeLink,youtubeVideoId} from '../src/youtube.mjs';

export const initial = () => ({
  players:{}, tickets:{}, memes:[], letters:[], ballots:{}, nominations:[],
  categories:categories.map((title,index)=>({id:String(index+1),title,approved:true})),
  phase:'draft', revision:0, people:[], questions:[], music:[], settings:{}, limits:{},
});
const limaDay = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima',dateStyle:'short'});
const blank = {alias:'',xp:0,records:{},stamps:[]};
const reactions = ['❤️','😂','✨'];
const letterTypes = ['Anécdota','Confesión divertida','Agradecimiento','Buenos deseos','Recuerdo','Próximo año'];
const error = (message,status=400,code) => {throw Object.assign(new Error(message),{status,code});};
const str = (value,max,min=1) => {
  if(typeof value!=='string'||value.trim().length<min||value.trim().length>max) error('Revisa el largo de los campos.');
  return value.trim();
};
const hash = value => createHash('sha256').update(value).digest('hex');
const signature = (id,secret) => createHmac('sha256',secret).update(id).digest('hex');
const equal = (a,b) => typeof a==='string' && typeof b==='string' && Buffer.byteLength(a)===Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a),Buffer.from(b));
const image = (value,optional=false) => {
  if(optional&&!value) return '';
  if(typeof value!=='string'||value.length>1100000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) error('Selecciona una imagen JPG, PNG o WebP de hasta 800 KB.');
  const [type,encoded]=value.split(',');
  const bytes=Buffer.from(encoded,'base64');
  if(!((type.includes('png')&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))||
    (type.includes('jpeg')&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)||
    (type.includes('webp')&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'))) error('El formato del archivo no coincide con la imagen.');
  return value;
};
const mediaUrl = value => {
  const url=str(value,500);
  if(!/^\/assets\/[\w./-]+$/.test(url)&&!/^https:\/\/[^\s]+$/i.test(url)) error('Usa una URL HTTPS o una ruta dentro de /assets/.');
  return url;
};
const lookupName=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function matchRoster(people,name){
  const key=lookupName(name);
  const matches=people.filter(person=>{
    if(!person.active)return false;
    const [surname,given]=person.name.split(',');
    return [person.name,given?`${given.trim()} ${surname}`:person.name,displayName(person)].some(value=>lookupName(value)===key);
  });
  if(matches.length>1)error('Hay más de una persona con ese nombre. Agrega el distintivo que figura en el padrón.',409);
  return matches[0];
}
const publicPerson=person=>({id:person.id,name:person.name,distinction:person.distinction??''});
const displayName=person=>person.distinction?person.name+' · '+person.distinction:person.name;
const itemId = value => {
  const id=str(value,50);
  if(!/^[A-Za-z0-9-]{1,50}$/.test(id)||['constructor','prototype'].includes(id))error('Usa un ID con letras, números o guiones.');
  return id;
};
const moderation = value => {
  if(/https?:\/\/|\b[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[ .-]?){8,}/i.test(value)) error('Retira enlaces y datos personales.');
  return value;
};
const award = (p,stamp,xp) => {
  if(!p.stamps.includes(stamp)){p.stamps.push(stamp);p.xp+=xp;}
};
function daily(player,key,xp){
  const day=limaDay.format(new Date());
  if(player.daily?.day!==day)player.daily={day,claimed:[]};
  if(!player.daily.claimed.includes(key)){player.daily.claimed.push(key);player.xp+=xp;}
}
function counts(state){
  const totals={};
  for(const {category,nominee} of Object.values(state.ballots)){
    const categoryTotals=totals[category]??={};
    categoryTotals[nominee]=(categoryTotals[nominee]??0)+1;
  }
  return totals;
}
const mediaRef=(type,id,revision=0)=>'/api/community?media='+type+'&id='+encodeURIComponent(id)+'&v='+revision;
function getMedia(state,id,query,awardMember){
  const player=state.players[id];
  const target=query.get('id'),kind=query.get('media');
  if(kind==='nomination'||kind==='person'?!(awardMember||player?.admin):!player)error('Acceso limitado a integrantes.',401);
  let picture='';
  if(kind==='meme'){
    const record=state.memes.find(item=>item.id===target&&(player?.admin||item.status==='approved'));
    picture=record?.image;
  }else if(kind==='person'){
    const record=state.people.find(item=>item.id===target&&(player.admin||item.active));
    picture=record?.photo;
  }else if(kind==='nomination'){
    const record=state.nominations.find(item=>item.id===target&&(player?.admin||item.status==='approved'));
    picture=record?.photo;
  }
  if(!picture)error('Imagen no disponible.',404);
  const [mime,data]=picture.split(',');
  return new Response(Buffer.from(data,'base64'),{headers:{'Content-Type':mime.slice(5).split(';')[0],'Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff'}});
}
function publicState(state,id,demo,awardMember=null){
  const player=state.players[id];
  const admin=Boolean(player?.admin);
  return {
    demo, revision:state.revision??0, profile:player?{id,alias:player.alias,xp:player.xp,records:player.records,stamps:player.stamps,admin}:blank,
    ranking:Object.entries(state.players).filter(([,person])=>person.alias).map(([pid,person])=>({id:pid,alias:person.alias,xp:person.xp,records:person.records})).sort((a,b)=>b.xp-a.xp||a.alias.localeCompare(b.alias)),
    letters:(player?state.letters:[]).filter(item=>item.status==='approved').map(({id,body,author,type,date})=>({id,body,author,type,date})),
    memes:(player?state.memes:[]).filter(item=>item.status==='approved').map(item=>({id:item.id,image:mediaRef('meme',item.id,item.date),title:item.title,author:item.author,date:item.date,year:item.year,reactions:Object.values(item.reactions),own:item.reactions[id],votes:Object.keys(item.votes).length,voted:Boolean(item.votes[id])})),
    categories:state.categories.filter(c=>c.approved), phase:state.phase,
    awardProfile:awardMember?publicPerson(awardMember):null,
    rosterReady:state.people.some(person=>person.active),
    awardRoster:awardMember?state.people.filter(person=>person.active).map(publicPerson).sort((a,b)=>displayName(a).localeCompare(displayName(b),'es')):[],
    awardNominations:awardMember?state.nominations.filter(item=>item.status!=='rejected').map(({category,member})=>({category,member})):[],
    nominees:(awardMember||admin?state.nominations:[]).filter(item=>item.status==='approved').map(({id,category,member,reason,photo})=>{
      const person=state.people.find(item=>item.id===member);
      return {id,category,member:person?displayName(person):'Participante retirado',reason,photo:photo?mediaRef('nomination',id):''};
    }),
    people:(awardMember||admin?state.people:[]).filter(i=>i.active).map(({id,name,photo,photoVersion})=>({id,name,photo:photo?mediaRef('person',id,photoVersion):''})),
    questions:player?state.questions:[], music:state.music, settings:state.settings,
    myBallots:Object.fromEntries(Object.values(state.ballots).filter(ballot=>awardMember&&(ballot.person===awardMember.id||(!ballot.person&&ballot.user&&ballot.user===id))).map(ballot=>[ballot.category,ballot.nominee])),
    results:(awardMember||admin)&&state.phase==='revealed'?counts(state):null,
    ...(admin?{admin:{categories:state.categories,nominations:state.nominations.map(item=>({...item,photo:item.photo?mediaRef('nomination',item.id):''})),people:state.people.map(({awardCodeHash,...item})=>({...item,photo:item.photo?mediaRef('person',item.id,item.photoVersion):''})),letters:state.letters,memes:state.memes.map(item=>({...item,image:mediaRef('meme',item.id,item.date)})),results:counts(state)}}:{})
  };
}
export function community(store,{secret='',adminPassword='',invites=[],demo=false,secure=true,clientIpHeader='x-nf-client-connection-ip'}={}){
  const activeAccounts=new Set(invites.map(code=>'m-'+hash(code).slice(0,40)));
  const attempts=new Map();
  function limitSignIn(request){
    const peer=(request.headers.get(clientIpHeader)??'local').slice(0,80);
    const now=Date.now();
    for(const [key,entry] of attempts)if(entry.until<=now)attempts.delete(key);
    const entry=attempts.get(peer)??{count:0,until:now+60000};
    if(entry.count>=18)error('Demasiados intentos. Vuelve en un minuto.',429);
    attempts.set(peer,{...entry,count:entry.count+1});
  }
  return async request => {
    const response = (payload,status=200,cookie='') => Response.json(payload,{status,headers:{'Cache-Control':'no-store',...(cookie?{'Set-Cookie':cookie}:{})}});
    if(!secret||!store) return response({error:'La comunidad compartida necesita una base de datos configurada.'},503);
    const cookieHeader=request.headers.get('cookie')??'';
    const cookieValue=name=>cookieHeader.split(';').map(item=>item.trim()).find(item=>item.startsWith(name+'='))?.slice(name.length+1)??'';
    const [session,sig]=cookieValue('cendii_session').split('.');
    const rosterId=session&&session.startsWith('roster-')?session.slice(7):null;
    const signed=Boolean(session&&equal(signature(session,secret),sig));
    const memberFromCookie=state=>signed&&rosterId?state.people.find(person=>person.active&&person.id===rosterId):null;
    const sessionId=state=>signed&&(rosterId?Boolean(memberFromCookie(state)):demo||session==='admin'||activeAccounts.has(session))?session:null;
    const cookie = value => `cendii_session=${value}.${signature(value,secret)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure?'; Secure':''}`;
    try {
      if(request.method==='GET'){
        const state=await store.read();
        const query=new URL(request.url).searchParams;
        if(query.has('buscarIntegrante')){
          const term=lookupName(query.get('buscarIntegrante').slice(0,110));
          if(term.length<2)return response({names:[]});
          const tokens=term.split(' ');
          const names=state.people.filter(person=>person.active&&tokens.every(token=>lookupName(displayName(person)).split(' ').some(part=>part.startsWith(token))))
            .map(displayName).sort((a,b)=>a.localeCompare(b,'es')).slice(0,12);
          return response({names});
        }
        const voter=memberFromCookie(state);
        const id=sessionId(state);
        return query.has('media')?getMedia(state,id,query,voter):response(publicState(state,id,demo,voter));
      }
      if(request.method!=='POST') return response({error:'Método no admitido.'},405);
      const site=request.headers.get('sec-fetch-site');
      if(site==='cross-site') error('Origen no permitido.',403);
      const raw=await request.text();
      if(Buffer.byteLength(raw)>1350000) error('La solicitud supera el límite.',413);
      let input; try {input=JSON.parse(raw);} catch {error('Solicitud inválida.');}
      if(!input||typeof input!=='object'||Array.isArray(input)) error('Solicitud inválida.');
      const {action}=input;
      if(['login','adminLogin'].includes(action))limitSignIn(request);
      let changedCookie='';
      const result=await store.change(state=>{
        const now=Date.now();
        const voter=memberFromCookie(state);
        const id=sessionId(state);
        state.revision=(state.revision??0)+1;
        for(const [key,ticket] of Object.entries(state.tickets)) if(ticket.started<now-7200000) delete state.tickets[key];
        const limited=(key,ms)=>{if((state.limits[key]??0)>now-ms)error('Espera un momento antes de volver a intentarlo.',429);state.limits[key]=now;};
        if(action==='logout'){changedCookie='cendii_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0';return publicState(state,null,demo);}
        if(action==='login'){
          if(input.name!==undefined){
            const person=matchRoster(state.people,str(input.name,110));
            if(!person)error('Ese nombre no figura en el padrón de CENDII.',403);
            const userId='roster-'+person.id;
            state.players[userId]??={alias:'',xp:0,records:{},stamps:[]};
            if(!state.players[userId].alias){
              const suffix=hash(userId).slice(0,8).toUpperCase();
              state.players[userId].alias='Copito '+suffix;
            }
            changedCookie=cookie(userId);
            return publicState(state,userId,demo,person);
          }
          const alias=moderation(str(input.alias,26,2));
          const invite=typeof input.invite==='string'?input.invite:'';
          if(!demo&&!invites.some(code=>equal(code,invite))) error('Código de invitación inválido.',403);
          const userId=demo?(id&&id!=='admin'&&!rosterId?id:randomUUID()):'m-'+hash(invite).slice(0,40);
          if(Object.entries(state.players).some(([key,user])=>key!==userId&&user.alias.toLowerCase()===alias.toLowerCase()))error('Ese alias ya está en uso.',409);
          state.players[userId]??={alias,xp:0,records:{},stamps:[]};
          state.players[userId].alias=alias;
          changedCookie=cookie(userId);
          return publicState(state,userId,demo);
        }
        if(action==='adminLogin'){
          if(!adminPassword||!equal(adminPassword,input.password)) error('Acceso administrativo inválido.',403);
          state.players.admin??={alias:'',admin:true,xp:0,records:{},stamps:[]};
          changedCookie=cookie('admin');
          return publicState(state,'admin',demo);
        }
        if(action==='nominate'||action==='vote'){
          if(!voter)error('Entra con tu nombre del padrón en Mi pasaporte.',401);
          const category=state.categories.find(c=>c.id===input.category&&c.approved);
          if(action==='nominate'){
            if(!category||!['draft','open'].includes(state.phase)||!state.people.some(person=>person.id===input.member&&person.active))error('La postulación no está disponible.');
            if(state.nominations.some(n=>n.category===category.id&&n.member===input.member&&n.status!=='rejected'))error('Esta persona ya fue postulada en esta categoría. Ve a Votación para apoyarla.',409,'duplicate_nomination');
            limited(voter.id+'-nominate',1000);
            const photo=image(input.photo,true);
            const previous=state.nominations.find(n=>n.category===category.id&&n.member===input.member);
            if(previous)Object.assign(previous,{photo,status:'approved'});
            else state.nominations.push({id:randomUUID(),category:category.id,member:input.member,photo,status:'approved'});
          }else{
            const nominee=state.nominations.find(n=>n.id===input.nominee&&n.category===category?.id&&n.status==='approved'&&state.people.some(person=>person.id===n.member&&person.active));
            if(state.phase!=='open'||!category||!nominee)error('Voto no disponible.');
            const key='person:'+voter.id+'|'+category.id;
            if(state.ballots[key]||(id&&state.ballots[id+'|'+category.id]))error('Ya votaste en esta categoría.',409,'duplicate_vote');
            state.ballots[key]={person:voter.id,category:category.id,nominee:nominee.id};
          }
          return publicState(state,id,demo,voter);
        }
        const p=state.players[id];
        if(!p) error('Entra con tu alias para continuar.',401);
        if(action==='gameStart'){
          if(!Object.hasOwn(gameMap,input.game)) error('Juego desconocido.');
          limited(id+'-start',500);
          const ticket=randomUUID();
          state.tickets[ticket]={user:id,game:input.game,started:now};
          return {ticket};
        }
        if(action==='gameFinish'){
          const ticket = typeof input.ticket==='string' && Object.hasOwn(state.tickets,input.ticket) && state.tickets[input.ticket];
          if(!ticket||ticket.user!==id) error('La partida ya se registró o caducó.',409);
          const score=input.score;
          const game=Object.hasOwn(gameMap,ticket.game)?gameMap[ticket.game]:null;
          if(!game)error('Esta partida ya no está disponible.',409);
          if(!Number.isInteger(score)||score<1||score>game[6]||now-ticket.started<1200||score>250+Math.floor((now-ticket.started)/1000)*220) error('La puntuación no pudo validarse.',422);
          delete state.tickets[input.ticket];
          const played=p.stamps.includes('juego:'+ticket.game);
          award(p,'juego:'+ticket.game,15);
          if(!played)daily(p,'juego:'+ticket.game,0);else daily(p,'juego:'+ticket.game,5);
          if(score>(p.records[ticket.game]??0)){
            const hadRecord=Boolean(p.records[ticket.game]);
            p.records[ticket.game]=score;award(p,'récord:'+ticket.game,10);
            if(!hadRecord)daily(p,'récord:'+ticket.game,0);else daily(p,'récord:'+ticket.game,5);
          }
        } else if(action==='activity'){
          if(!Object.hasOwn(activities,input.activity)) error('Actividad desconocida.');
          award(p,input.activity,activities[input.activity]);
        } else if(action==='letter'){
          if(!letterTypes.includes(input.kind))error('Elige el tema de tu confesión.');
          const body=str(input.body,500,3);limited(id+'-letter',20000);
          state.letters.push({id:randomUUID(),user:id,body,type:input.kind,author:input.anonymous?'Anónimo':p.alias,date:now,status:'approved'});
        } else if(action==='meme'){
          const title=str(input.title,60);const picture=image(input.image);limited(id+'-meme',30000);
          state.memes.push({id:randomUUID(),user:id,title,image:picture,author:p.alias,date:now,status:'approved',reactions:{},votes:{},year:false,reports:[]});
        } else if(['reaction','memeVote','report'].includes(action)){
          const item=state.memes.find(item=>item.id===input.id&&item.status==='approved');
          if(!item) error('Meme no disponible.',404);
          if(action==='reaction'){
            if(!reactions.includes(input.reaction))error('Reacción desconocida.');
            if(item.reactions[id]===input.reaction)delete item.reactions[id];else item.reactions[id]=input.reaction;
          }
          if(action==='memeVote'){ if(item.votes[id])delete item.votes[id];else item.votes[id]=true; }
          if(action==='report'&&!item.reports.some(report=>report.user===id))item.reports.push({user:id,reason:moderation(str(input.reason,220,3))});
        } else if(action==='adminSave'){
          if(!p.admin)error('Se necesita autorización administrativa.',403);
          const value=input.value;
          if(input.field==='phase'){
            const next={draft:'open',open:'closed',closed:'revealed'}[state.phase];
            if(value!==next||(value==='open'&&(!state.categories.some(c=>c.approved)||!state.people.some(person=>person.active))))error('Para abrir la votación, habilita una categoría y registra el padrón.');
            state.phase=value;
          } else if(input.field==='settings'){
            state.settings={note:str(value?.note??'',300,0),logo:value?.logo?mediaUrl(value.logo):'',mascots:Object.fromEntries(Object.entries(value?.mascots??{}).filter(([key])=>/^[a-z-]{1,20}$/.test(key)).map(([key,url])=>[key,mediaUrl(url)]))};
          } else if(input.field==='personPhoto'){
            const person=state.people.find(item=>item.id===value?.id);
            if(!person)error('Integrante no encontrado.',404);
            person.photo=image(value.photo,true);
            person.photoVersion=now;
          } else if(input.field==='record'){
            const user=Object.hasOwn(state.players,value?.user)&&state.players[value.user];
            if(!user||!Object.hasOwn(user.records,value?.game))error('Récord no encontrado.');
            delete user.records[value.game];
          } else {
            const maxItems=input.field==='people'?500:80;
            if(!Array.isArray(value)||value.length>maxItems)error('Ingresa una lista de hasta '+maxItems+' elementos.');
            if(input.field==='categories'){
              if(state.phase!=='draft')error('Las categorías quedaron fijadas al abrir la votación.');
              state.categories=value.map(item=>({id:itemId(item.id),title:str(item.title,120),approved:item.approved===true}));
              if(new Set(state.categories.map(c=>c.id)).size!==state.categories.length)error('Los ID deben ser únicos.');
            } else if(input.field==='people'){
              if(state.phase!=='draft'&&state.people.some(person=>!value.some(item=>item.id===person.id&&Boolean(item.active)===person.active)))error('Conserva a los participantes durante la gala.');
              const previous=new Map(state.people.map(person=>[person.id,person]));
              const people=value.map(item=>{
                const id=itemId(item.id);
                const existing=previous.get(id);
                return {
                  id,name:str(item.name,70),distinction:str(item.distinction??'',32,0),active:item.active===true,
                  photoVersion:item.photo===undefined?existing?.photoVersion:now,
                  photo:item.photo===undefined?(existing?.photo??''):image(item.photo,true),
                };
              });
              if(new Set(people.map(person=>person.id)).size!==people.length)error('Los ID deben ser únicos.');
              const labels=people.filter(person=>person.active).map(person=>lookupName(displayName(person)));
              if(new Set(labels).size!==labels.length)error('Hay integrantes con el mismo nombre. Distingue a cada uno por equipo o inicial.');
              const candidates=new Set(state.nominations.filter(item=>item.status!=='rejected').map(item=>item.member));
              if([...candidates].some(id=>!people.some(person=>person.id===id&&person.active)))error('Resuelve las postulaciones de un integrante antes de retirarlo.');
              state.people=people;
            } else if(input.field==='questions'){
              state.questions=value.map(item=>{
                if(!Array.isArray(item.options)||item.options.length!==4||!Number.isInteger(item.answer)||item.answer<0||item.answer>3)error('Cada pregunta requiere cuatro opciones y una respuesta de 0 a 3.');
                return {question:str(item.question,200),category:str(item.category,40),options:item.options.map(o=>str(o,90)),answer:item.answer,hint:str(item.hint??'',130,0)};
              });
            } else if(input.field==='music'){
              state.music=value.map(item=>{
                const url=mediaUrl(item.url);
                const video=youtubeVideoId(url);
                if(isYouTubeLink(url)&&!video)error('Pega el enlace de un video individual de YouTube.');
                return {title:str(item.title,80),url:video?'https://www.youtube.com/watch?v='+video:url};
              });
            } else error('Configuración desconocida.');
          }
        } else if(action==='moderate'){
          if(!p.admin)error('Se necesita autorización administrativa.',403);
          if(!['memes','letters','nominations'].includes(input.collection))error('Colección inválida.');
          const item=state[input.collection].find(item=>item.id===input.id);
          if(!item)error('Elemento inválido.');
          if(input.collection==='nominations'&&input.removePhoto===true){
            item.photo='';
          }else{
            if(!['approved','rejected','pending'].includes(input.status))error('Elemento inválido.');
            if(input.collection==='nominations'&&input.status!=='approved'&&Object.values(state.ballots).some(ballot=>ballot.nominee===item.id))error('Esta postulación ya recibió votos. Puedes retirar solo su foto.',409);
            item.status=input.status;
          }
          if(input.collection==='memes')item.year=Boolean(input.year);
        } else error('Acción desconocida.');
        return publicState(state,id,demo,memberFromCookie(state));
      });
      return response(result,200,changedCookie);
    } catch(e){
      if(!e.status)console.error('Error de comunidad',e);
      return response({error:e.status?e.message:'No se pudo guardar. Intenta nuevamente.',code:e.code},e.status??500);
    }
  };
}
