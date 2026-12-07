import test from 'node:test';
import assert from 'node:assert/strict';
import {addNumber,blockedNumbers,moveNumbers} from '../src/arcade/numbers.mjs';
import {addOrnament,bin,makeBin,stepBin} from '../src/arcade/merges.mjs';

const tiles=values=>Array.from({length:16},(_,id)=>values[id]?{id,value:values[id]}:null);
const values=board=>board.map(tile=>tile?.value??0);

test('2048 combines each tile once and adds the value of the combination',()=>{
  const board=tiles([2,2,4,4,2,2,2,2]);
  const result=moveNumbers(board,'ArrowLeft');
  assert.deepEqual(values(result.board).slice(0,8),[4,8,0,0,4,4,0,0]);
  assert.equal(result.score,20);
  assert.deepEqual(values(board).slice(0,4),[2,2,4,4]);
});
test('2048 checks all directions and keeps invalid moves from changing the board',()=>{
  const board=tiles([2,0,0,0,2]);
  assert.equal(moveNumbers(board,'ArrowUp').board[0].value,4);
  assert.equal(moveNumbers(board,'ArrowDown').board[12].value,4);
  assert.equal(moveNumbers(tiles([2]),'ArrowLeft').changed,false);
  const full=tiles(Array.from({length:16},(_,i)=>(i%4+Math.floor(i/4))%2?2:4));
  assert.equal(blockedNumbers(full),true);
  assert.equal(blockedNumbers(addNumber(board,16,()=>0)),false);
});
test('falling ornaments merge by contact, score once, and stay within the walls',()=>{
  const model=makeBin();
  addOrnament(model,0,0);
  for(let i=0;i<80;i++)stepBin(model,1/120);
  addOrnament(model,0,0);
  for(let i=0;i<260;i++)stepBin(model,1/120);
  assert.equal(model.score,12);
  assert.equal(model.highest,1);
  assert.equal(model.pieces.length,1);
  const [p]=model.pieces;
  assert.ok(p.x>=p.r&&p.x<=bin.width-p.r);
  assert.ok(Math.abs(p.y-(bin.height-p.r))<1);
});
