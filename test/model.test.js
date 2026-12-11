import test from 'node:test';
import assert from 'node:assert/strict';
import { problem, example, exercises, state, step, grade } from '../src/lessons/tsurukame/model.js';
test('example: eight animals and twenty-two feet', () => {
  assert.deepEqual(example,{count:8,feet:22,cranes:5,turtles:3});
  assert.equal(grade(example,'5','3').kind,'correct');
});
test('moving one at a time conserves count; undo removes two feet', () => {
  let s=state(example.count,0);
  const feet=[s.feet];
  for (let i=0;i<3;i++) { s=step(example,s.turtles,1); assert.equal(s.cranes+s.turtles,8); feet.push(s.feet); }
  assert.deepEqual(feet,[16,18,20,22]);
  assert.equal(step(example,s.turtles,-1).feet,20);
  assert.equal(step(example,0,-1).feet,16);
  assert.equal(step(example,3,1).feet,22);
});
test('answer feedback distinguishes missing input and incorrect totals', () => {
  assert.equal(grade(example,'','3').kind,'input');
  assert.equal(grade(example,'5.5','3').kind,'input');
  assert.equal(grade(example,'-1','9').kind,'input');
  assert.equal(grade(example,'５','３').kind,'correct');
  assert.deepEqual(grade(example,'6','2'),{kind:'retry',count:8,feet:20,countGap:0,feetGap:2});
  assert.equal(grade(example,'4','4').feetGap,-2);
  assert.equal(grade(example,'1','5').countGap,2);
});
test('all exercise inputs have exactly one solution, including zero cases', () => {
  for (const p of [...exercises,problem(4,0),problem(0,4)]) {
    const solutions=Array.from({length:p.count+1},(_,n)=>n).filter(n=>grade(p,p.count-n,n).kind==='correct');
    assert.deepEqual(solutions,[p.turtles]);
  }
  assert.throws(()=>problem(-1,9),RangeError);
});
