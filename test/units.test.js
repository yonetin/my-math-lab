import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons } from '../src/lessons/registry.js';
import { examples,problems,solve,reduceAt,nextOp } from '../src/lessons/order/model.js';
import { equations,answer } from '../src/lessons/balance/model.js';
import { scaleGeometry } from '../src/lessons/balance/scale.js';
import { problems as angleProblems,answer as angleAnswer,angleSum } from '../src/lessons/angles/model.js';
import { triangles,area,answer as areaAnswer,points } from '../src/lessons/geometry/model.js';
import { readHistory,saveHistory } from '../src/app/history.js';

test('five published lessons, five practice problems each',()=>{
  assert.equal(lessons.length,5);
  assert.deepEqual(lessons.map(x=>(x.problems??x.exercises).length),[5,5,5,5,5]);
});
test('order: parentheses, precedence, and ties go left to right',()=>{
  assert.deepEqual(examples.map(solve),[14,8,20]);
  assert.deepEqual(problems.map(solve),[19,12,15,4,4]);
  assert.equal(reduceAt(examples[0],1),null);
  assert.equal(nextOp(examples[1]).label,'24 ÷ 6');
  assert.equal(nextOp(examples[2]).label,'2 + 3');
});
test('balance: every answer satisfies the original equation',()=>{
  assert.deepEqual(equations.map(answer),[5,6,7,9,8]);
  for(const p of equations)assert.equal(p[0]*answer(p)+p[1],p[2]);
});
test('geometry: double the triangle to get parallelogram area, with an outside height',()=>{
  assert.deepEqual(triangles.map(area),[12,20,33,24,30]);
  assert.deepEqual(triangles.map(areaAnswer),[12,20,33,6,12]);
  for(const p of triangles){
    const {a,b,c,d}=points(p); assert.equal(b[0]+c[0]-a[0],d[0]);
    assert.equal(b[1]+c[1]-a[1],d[1]); assert.equal(2*area(p),p.base*p.height);
  }
});
test('history survives new reader, ignores corrupt data and handles unavailable storage',()=>{
  const table=new Map(), storage={getItem:k=>table.get(k),setItem:(k,x)=>table.set(k,x)};
  const at=new Date('2026-12-11T22:00:00Z');
  assert.equal(saveHistory('order',5,4,storage,at),true);
  assert.deepEqual(readHistory(storage),[{id:'order',total:5,firstTry:4,at:at.toISOString()}]);
  for(let i=0;i<65;i++)saveHistory('balance',5,5,storage,at);
  assert.equal(readHistory(storage).length,50);
  const bad={getItem:()=>'{bad',setItem(){throw Error('blocked')}};
  assert.deepEqual(readHistory(bad),[]);assert.equal(saveHistory('order',5,5,bad,at),false);
});
test('angle sums, missing angles, exterior angle and regular pentagon',()=>{
  assert.deepEqual([3,4,5,6].map(angleSum),[180,360,540,720]);
  assert.deepEqual(angleProblems.map(angleAnswer),[60,70,73,81,108]);
  assert.throws(()=>angleSum(2),RangeError);
});

test('balance: the heavier pan moves down and equal pans stay level',()=>{
  assert.deepEqual(scaleGeometry(14,14),{leftY:72,rightY:72,state:'level'});
  assert.deepEqual(scaleGeometry(10,14),{leftY:46,rightY:98,state:'right-heavy'});
  assert.deepEqual(scaleGeometry(14,10),{leftY:98,rightY:46,state:'left-heavy'});
});
