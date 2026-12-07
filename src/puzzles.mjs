export function shuffle(list,random=Math.random){
  const result=[...list];
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export function sudokuOptions(grid,index){
  const row=Math.floor(index/9),col=index%9;
  const used=new Set();
  for(let i=0;i<9;i++){
    used.add(grid[row*9+i]);used.add(grid[i*9+col]);
    used.add(grid[(Math.floor(row/3)*3+Math.floor(i/3))*9+Math.floor(col/3)*3+i%3]);
  }
  return [1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n));
}
export function solveSudoku(grid,limit=2){
  let total=0;
  const work=[...grid];
  function visit(){
    if(total>=limit)return;
    let best=-1, options=null;
    for(let i=0;i<81;i++)if(!work[i]){
      const current=sudokuOptions(work,i);
      if(!current.length)return;
      if(!options||current.length<options.length){best=i;options=current;if(options.length===1)break;}
    }
    if(best===-1){total++;return;}
    for(const n of options){work[best]=n;visit();work[best]=0;if(total>=limit)return;}
  }
  visit();return total;
}
export function makeSudoku(level){
  const order=shuffle([1,2,3,4,5,6,7,8,9]);
  const groups=[0,1,2];
  const rows=shuffle(groups).flatMap(b=>shuffle(groups).map(r=>3*b+r));
  const cols=shuffle(groups).flatMap(b=>shuffle(groups).map(c=>3*b+c));
  const solution=rows.flatMap(r=>cols.map(c=>order[(3*r+Math.floor(r/3)+c)%9]));
  const grid=[...solution];
  let removed=0;
  const limit=[36,45,53][level];
  for(const i of shuffle(Array.from({length:81},(_,i)=>i))){
    grid[i]=0;
    if(solveSudoku(grid)!==1)grid[i]=solution[i];else if(++removed===limit)break;
  }
  return {grid,solution};
}
export const neighbors=(index,size)=>[
  ...(index%size>0?[index-1]:[]),...(index%size<size-1?[index+1]:[]),
  ...(index>=size?[index-size]:[]),...(index<size*(size-1)?[index+size]:[]),
];
export function sliding(size){
  const values=Array.from({length:size*size},(_,i)=>i);
  let empty=values.length-1, previous=-1;
  for(let i=0;i<31+size*16;i++){
    const index=shuffle(neighbors(empty,size).filter(n=>n!==previous))[0];
    [values[empty],values[index]]=[values[index],values[empty]];
    previous=empty;empty=index;
  }
  return values;
}
export function maze(size){
  const map=Array(size*size).fill(0);
  map[size+1]=1;
  const dirs=[[0,2],[2,0],[0,-2],[-2,0]];
  function carve(row,col){
    for(const [y,x] of shuffle(dirs)){
      const r=row+y,c=col+x;
      if(r<1||r>=size-1||c<1||c>=size-1||map[r*size+c])continue;
      map[(row+y/2)*size+col+x/2]=1;map[r*size+c]=1;carve(r,c);
    }
  }
  carve(1,1);
  const exit=(size-2)*size+size-2;
  const paths=shuffle(map.flatMap((n,i)=>n&&i!==size+1&&i!==exit?[i]:[]));
  for(const i of paths.slice(0,5))map[i]=2;
  for(const i of paths.slice(5,8))map[i]=3;
  map[exit]=4;
  return map;
}
export function matches(grid,size){
  const hit=new Set();
  for(let i=0;i<grid.length;i++){
    const value=grid[i];
    if(i%size<size-2&&value===grid[i+1]&&value===grid[i+2])[i,i+1,i+2].forEach(x=>hit.add(x));
    if(i<size*(size-2)&&value===grid[i+size]&&value===grid[i+size*2])[i,i+size,i+size*2].forEach(x=>hit.add(x));
  }
  return hit;
}
export const tile = ()=>Math.floor(Math.random()*5);
export function swap(grid,i,j){const copy=[...grid];[copy[i],copy[j]]=[copy[j],copy[i]];return copy;}
export function hasMatchMove(grid,size){
  return grid.some((_,i)=>neighbors(i,size).some(j=>j>i&&matches(swap(grid,i,j),size).size));
}
export function matchBoard(size){
  let grid;
  do{
    grid=[];
    for(let i=0;i<size*size;i++){
      let value;
      do{value=tile();}while((i%size>=2&&value===grid[i-1]&&value===grid[i-2])||(i>=size*2&&value===grid[i-size]&&value===grid[i-size*2]));
      grid.push(value);
    }
  }while(!hasMatchMove(grid,size));
  return grid;
}
