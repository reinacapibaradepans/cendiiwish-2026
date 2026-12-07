import { test } from 'node:test';
import assert from 'node:assert/strict';
import {makeSudoku,solveSudoku,sudokuOptions,maze,matchBoard,matches,hasMatchMove,neighbors,sliding} from '../src/puzzles.mjs';

test('generated Sudoku grids have their supplied unique solution for each difficulty',()=>{
  for(let level=0;level<3;level++)for(let sample=0;sample<3;sample++){
    const {grid,solution}=makeSudoku(level);
    assert.equal(solveSudoku(grid),1);
    assert.ok(grid.every((v,i)=>v===0||v===solution[i]));
    assert.ok(grid.includes(0));
    assert.ok(solution.every((v,i)=>sudokuOptions(solution.map((n,j)=>j===i?0:n),i).join('')===String(v)));
  }
});
test('each maze exit is reachable and there are collectible gifts',()=>{
  for(const size of [9,13,17]){
    const grid=maze(size);
    const start=size+1;
    const visited=new Set([start]);
    const pending=[start];
    while(pending.length)for(const i of neighbors(pending.pop(),size)){
      if(grid[i]&&!visited.has(i)){visited.add(i);pending.push(i);}
    }
    assert.ok(visited.has(grid.indexOf(4)));
    assert.equal(grid.filter(x=>x===2).length,5);
  }
});
test('sliding puzzles preserve every tile; match-three boards start with legal moves and no complete matches',()=>{
  for(const size of [3,4,5]){
    const values=sliding(size);
    assert.equal(new Set(values).size,size*size);
    assert.ok(values.some((v,i)=>v!==i));
  }
  for(let sample=0;sample<5;sample++){
    const board=matchBoard(7);
    assert.equal(matches(board,7).size,0);
    assert.ok(hasMatchMove(board,7));
  }
});
