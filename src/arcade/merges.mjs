export const bin={width:360,height:398,line:73};
export const ornaments=[
  {name:'Campanita',radius:19,art:'bell',tone:'#ffe0a2'},
  {name:'Copito',radius:25,art:'crystal',tone:'#c9ecfc'},
  {name:'Regalo',radius:32,art:'gift',tone:'#f7c4bb'},
  {name:'Arbolito',radius:39,art:'tree',tone:'#d6edca'},
  {name:'CENDII reno',radius:46,mascot:'reno',tone:'#cae6ed'},
  {name:'CENDII arbolito',radius:55,mascot:'arbol',tone:'#d5e7ba'},
  {name:'CENDII Santa',radius:64,mascot:'santa',tone:'#f8c7b9'},
  {name:'CENDII de gala',radius:75,mascot:'capa',tone:'#ffe3a0'},
  {name:'CENDII con corona',radius:86,mascot:'corona',tone:'#f7dba3'},
];
export const pieceX=(x,radius)=>Math.max(radius,Math.min(bin.width-radius,x));
export function makeBin(){
  return {pieces:[],score:0,highest:0,drops:0,over:false,warning:0,time:0,events:[]};
}
export function addOrnament(model,level,x){
  if(model.over)return false;
  const r=ornaments[level].radius;
  model.pieces.push({level,r,x:pieceX(x,r),y:r+8,vx:0,vy:28,age:0});
  model.drops++;
  return true;
}
function constrain(p){
  const x=pieceX(p.x,p.r);
  if(x!==p.x){p.x=x;p.vx*=-.22;}
  const floor=bin.height-p.r;
  if(p.y>=floor){
    p.y=floor;
    if(p.vy>0)p.vy=p.vy>54?p.vy*-.19:0;
    p.vx*=.9;
  }
}
function combine(model,a,b){
  const level=a.level+1;
  const {radius:r}=ornaments[level];
  const x=pieceX((a.x+b.x)/2,r),y=Math.min(bin.height-r,(a.y+b.y)/2);
  const points=12*2**(level-1);
  model.pieces.push({x,y,r,level,vx:(a.vx+b.vx)*.29,vy:Math.min(20,(a.vy+b.vy)*.23)-42,age:0});
  model.score+=points;
  model.highest=Math.max(level,model.highest);
  model.events.push({x,y,level,points,time:model.time});
}
function resolve(model){
  const pieces=model.pieces,removed=new Set();
  const count=pieces.length;
  for(let i=0;i<count;i++){
    const a=pieces[i];
    if(removed.has(a))continue;
    for(let j=i+1;j<count;j++){
      const b=pieces[j];
      if(removed.has(b))continue;
      const dx=b.x-a.x,dy=b.y-a.y,limit=a.r+b.r;
      const squared=dx*dx+dy*dy;
      if(squared>=limit*limit)continue;
      if(a.level===b.level&&a.level<ornaments.length-1){
        removed.add(a);removed.add(b);combine(model,a,b);break;
      }
      const distance=Math.sqrt(squared);
      const nx=distance>0?dx/distance:1,ny=distance>0?dy/distance:0;
      const aInv=1/(a.r*a.r),bInv=1/(b.r*b.r);
      const weight=aInv/(aInv+bInv);
      const depth=Math.max(0,limit-distance-.05)*.89;
      a.x-=nx*depth*weight;a.y-=ny*depth*weight;
      b.x+=nx*depth*(1-weight);b.y+=ny*depth*(1-weight);
      const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
      if(speed<0){
        const impulse=-(speed)*(speed<-80?1.14:1);
        a.vx-=impulse*nx*weight;a.vy-=impulse*ny*weight;
        b.vx+=impulse*nx*(1-weight);b.vy+=impulse*ny*(1-weight);
      }
    }
  }
  if(removed.size)model.pieces=pieces.filter(piece=>!removed.has(piece));
}
export function stepBin(model,dt){
  if(model.over)return;
  model.time+=dt;
  for(const p of model.pieces){
    p.age+=dt;
    p.vy+=990*dt;p.vx*=Math.exp(-1.04*dt);
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    constrain(p);
  }
  for(let iteration=0;iteration<3;iteration++){
    resolve(model);
    for(const piece of model.pieces)constrain(piece);
  }
  const crowded=model.pieces.some(p=>p.age>.7&&p.y-p.r<bin.line&&Math.abs(p.vy)<45);
  model.warning=crowded?model.warning+dt:Math.max(0,model.warning-dt*2);
  if(model.warning>1.65||model.pieces.length>65)model.over=true;
  model.events=model.events.filter(event=>model.time-event.time<.64);
}
