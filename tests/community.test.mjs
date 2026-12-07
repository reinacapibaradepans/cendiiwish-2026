import { test } from 'node:test';
import assert from 'node:assert/strict';
import { community,initial } from '../server/community.mjs';

function fixture(){
  let state=initial();
  const api=community({read:()=>structuredClone(state),change(fn){const draft=structuredClone(state);const result=fn(draft);state=draft;return result;}},
    {secret:'private-automated-test-key',adminPassword:'test-admin',invites:['first-code','second-code']});
  async function call(input,cookie=''){
    const response=await api(new Request('https://example.invalid/api/community',{method:input?'POST':'GET',headers:{'cookie':cookie,'Content-Type':'application/json'},...(input?{body:JSON.stringify(input)}:{})}));
    return {status:response.status,data:await response.json(),cookie:(response.headers.get('set-cookie')??'').split(';')[0]};
  }
  return {call,read:()=>state};
}
test('roles, moderation, anonymous public letters and persistent account identity',async()=>{
  const {call}=fixture();
  const visitor=await call();
  assert.equal(visitor.data.categories.length,7);
  assert.deepEqual(visitor.data.awardRoster,[]);
  assert.equal((await call({action:'login',alias:'Prueba',invite:'unknown'})).status,403);
  const member=(await call({action:'login',alias:'Alias de prueba',invite:'first-code'})).cookie;
  const stranger=(await call({action:'login',alias:'Otra persona',invite:'second-code'})).cookie;
  const admin=(await call({action:'adminLogin',password:'test-admin'})).cookie;
  assert.ok(member&&stranger&&admin);
  assert.equal((await call({action:'adminSave',field:'phase',value:'open'},member)).status,403);
  assert.equal((await call({action:'adminSave',field:'phase',value:'open'},member+'tamper')).status,401);
  const post=await call({action:'letter',kind:'Recuerdo',body:'Gracias por la tarde de juegos. https://example.invalid/recuerdo',anonymous:true},member);
  assert.equal(post.status,200);
  const [letter]=(await call(null,stranger)).data.letters;
  assert.equal(letter.author,'Anónimo');
  assert.equal(letter.user,undefined);
  assert.equal(letter.id,post.data.letters[0].id);
  assert.equal((await call()).data.letters.length,0);
  assert.equal((await call({action:'moderate',collection:'letters',id:letter.id,status:'rejected'},admin)).status,200);
  assert.equal((await call(null,stranger)).data.letters.length,0);
  const sameDeviceIndependent=await call({action:'login',alias:'Alias actualizado',invite:'first-code'});
  assert.equal(sameDeviceIndependent.cookie,member);
});
test('the passport uses the roster, allows open nominations and records one vote per category across devices',async()=>{
  const {call}=fixture();
  const admin=(await call({action:'adminLogin',password:'test-admin'})).cookie;
  const alias=(await call({action:'login',alias:'Votante de prueba',invite:'first-code'})).cookie;
  const phase=value=>call({action:'adminSave',field:'phase',value},admin);
  const save=(field,value)=>call({action:'adminSave',field,value},admin);
  const verify=name=>call({action:'login',name});
  const sameNames=[{id:'p1',name:'Prueba Recinto, Álex',active:true},{id:'p2',name:'Prueba Recinto, Alex',active:true}];
  assert.equal((await phase('open')).status,400);
  assert.equal((await save('categories',[{id:'c1',title:'Categoría de prueba',approved:true}])).status,200);
  assert.equal((await save('people',sameNames)).status,400);
  const people=[...sameNames.map((person,i)=>({...person,distinction:['Equipo norte','Equipo sur'][i]})),{id:'p3',name:'PERALES LIMA, INÉS',active:true}];
  assert.equal((await save('people',people)).status,200);
  assert.equal((await phase('open')).status,200);
  assert.equal((await verify('Otro nombre')).status,403);
  assert.equal((await verify('Alex Prueba Recinto')).status,409);
  assert.equal((await verify('Ines Perales Lima')).data.awardProfile.id,'p3');
  const first=await verify('Prueba Recinto, Alex · Equipo norte');
  const second=await verify('Prueba Recinto, Alex · Equipo sur');
  assert.equal(first.data.awardProfile.id,'p1');
  assert.equal(second.data.awardProfile.id,'p2');
  assert.deepEqual(first.data.awardRoster.filter(person=>person.distinction).map(person=>person.distinction).sort(),['Equipo norte','Equipo sur']);
  assert.deepEqual((await call(null,alias)).data.awardRoster,[]);
  assert.deepEqual((await call(null,alias)).data.people,[]);
  const nomination={action:'nominate',category:'c1',member:'p1'};
  assert.equal((await call(nomination,alias)).status,401);
  const posted=await call(nomination,first.cookie);
  assert.equal(posted.status,200);
  assert.equal(posted.data.nominees.length,1);
  const repeat=await call(nomination,second.cookie);
  assert.equal(repeat.status,409);
  assert.equal(repeat.data.code,'duplicate_nomination');
  const nominee=posted.data.nominees[0].id;
  const vote=cookie=>call({action:'vote',category:'c1',nominee},cookie);
  assert.equal((await vote(alias)).status,401);
  assert.equal((await vote(first.cookie)).status,200);
  assert.equal((await vote(second.cookie)).status,200);
  assert.equal((await vote((await verify('Prueba Recinto, Alex · Equipo norte')).cookie)).status,409);
  assert.equal((await call({action:'moderate',collection:'nominations',id:nominee,status:'rejected'},admin)).status,409);
  assert.equal((await call(null,first.cookie)).data.results,null);
  assert.equal((await phase('closed')).status,200);
  assert.equal((await call({...nomination,member:'p2'},second.cookie)).status,400);
  assert.equal((await call(null,first.cookie)).data.results,null);
  assert.equal((await phase('revealed')).status,200);
  assert.equal((await call(null,first.cookie)).data.results.c1[nominee],2);
});
test('administration stores normalized individual YouTube URLs beside audio tracks',async()=>{
  const {call}=fixture();
  const admin=(await call({action:'adminLogin',password:'test-admin'})).cookie;
  const save=value=>call({action:'adminSave',field:'music',value},admin);
  const track={title:'Villancico',url:'https://youtu.be/abcdefghijk?si=test'};
  const result=await save([track,{title:'Pista local',url:'/assets/luces.mp3'}]);
  assert.equal(result.status,200);
  assert.equal(result.data.music[0].url,'https://www.youtube.com/watch?v=abcdefghijk');
  assert.equal((await save([{...track,url:'https://www.youtube.com/playlist?list=xyz'}])).status,400);
  assert.equal((await save([{...track,url:'javascript:alert(1)'}])).status,400);
});
test('result tickets reject invalid scores and replay, then persist XP and the record',async()=>{
  const {call,read}=fixture();
  const member=(await call({action:'login',alias:'Jugador de prueba',invite:'first-code'})).cookie;
  const ticket=(await call({action:'gameStart',game:'2048'},member)).data.ticket;
  const action=score=>call({action:'gameFinish',ticket,score},member);
  assert.equal((await action(500000)).status,422);
  read().tickets[ticket].started-=4000;
  assert.equal((await action(104)).status,200);
  assert.equal((await action(104)).status,409);
  const {profile,ranking}= (await call(null,member)).data;
  assert.equal(profile.xp,25);
  assert.equal(ranking[0].records[2048],104);
});
