export const directions=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'];
const width=4;
const cell=(direction,line,offset)=>({
  ArrowLeft:line*width+offset,
  ArrowRight:line*width+(3-offset),
  ArrowUp:offset*width+line,
  ArrowDown:(3-offset)*width+line,
}[direction]);

export function moveNumbers(board,direction){
  if(!directions.includes(direction))return {board,score:0,changed:false};
  const next=Array(16).fill(null);
  let score=0;
  for(let line=0;line<4;line++){
    const indices=Array.from({length:4},(_,i)=>cell(direction,line,i));
    const tiles=indices.map(i=>board[i]).filter(Boolean);
    let output=0;
    for(let i=0;i<tiles.length;i++){
      let tile=tiles[i];
      if(tile.value===tiles[i+1]?.value){
        tile={...tile,value:tile.value*2};score+=tile.value;i++;
      }
      next[indices[output++]]=tile;
    }
  }
  return {board:next,score,changed:next.some((tile,i)=>tile!==board[i])};
}
export function addNumber(board,id,random=Math.random){
  const cells=board.flatMap((tile,i)=>tile?[]:[i]);
  if(!cells.length)return board;
  const next=[...board];
  next[cells[Math.floor(random()*cells.length)]]={id,value:random()<.9?2:4};
  return next;
}
export function blockedNumbers(board){return !directions.some(direction=>moveNumbers(board,direction).changed);}
