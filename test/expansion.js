import { animalCases, balanceCases, geometryCases, angleCases, orderCases } from './fixtures/answers.js';
const report=document.querySelector('#report');
let checks=0;
function assert(ok,message){if(!ok)throw Error(message);checks++;}
function frame(route,width=375){return new Promise(resolve=>{
  const f=document.createElement('iframe'); f.width=width;f.height=720;f.title=route;
  f.onload=()=>resolve(f); f.src='../index.html#'+route;document.body.append(f);
});}
function click(d,name){
  const b=[...d.querySelectorAll('button')].find(b=>!b.hidden&&!b.disabled&&b.textContent===name);
  if(!b)throw Error('ボタンがない: '+name);b.click();
}
function width(d,tag){assert(d.documentElement.scrollWidth<=d.documentElement.clientWidth,tag+' width');}
async function test(){
 const key='my-math-lab.practice.v1', backup=localStorage.getItem(key);
 try {
  localStorage.removeItem(key);
  const top=await frame('');let d=top.contentDocument;
  assert(d.querySelectorAll('.lesson-card').length===5,'five cards');width(d,'home');top.remove();
  const quiz=await frame('order/practice');d=quiz.contentDocument;
  click(d,'7 + 3');
  assert(d.querySelector('.feedback').textContent.includes('かけ算'),'wrong operation feedback');
  const finishPractice=(d,i,cases)=>click(d,i+1<cases.length?'次の問題へ →':'結果を見る →');
  const enter=(op,n)=>{click(d,op);d.querySelector('input').value=n;click(d,'答えをたしかめる');};
  for(const [i,p] of orderCases.entries()){
    for(const [k,step] of p.steps.entries()){
      if(typeof step==='string')click(d,step);
      else if(i===3&&k===0){
        click(d,step[0]);d.querySelector('input').value=step[1]-1;click(d,'答えをたしかめる');
        assert(d.querySelector('.order-calculation .feedback').textContent.includes('もう一度計算'),'arithmetic mistake retains chosen subexpression');
        d.querySelector('input').value=step[1];click(d,'答えをたしかめる');
      }else enter(...step);
    }
    finishPractice(d,i,orderCases);
  }
  assert(d.body.textContent.includes(orderCases.length+'問クリア'),'order finish');width(d,'order');quiz.remove();
  const h=await frame('history');d=h.contentDocument;
  assert(d.querySelector('.history-entry')?.textContent.includes('正解 23問'),'history survives a newly loaded page');width(d,'history');h.remove();
  for(const w of [375,1000]){
    const g=await frame('geometry/learn',w);d=g.contentDocument;
    click(d,'傾いた三角形も見る');assert(d.querySelectorAll('.shape polygon').length===1,'single geometry piece');
    click(d,'コピーを半回転して合わせる');assert(d.querySelectorAll('.shape polygon').length===2,'matched pair');
    click(d,'ななめの辺');assert(d.querySelector('.feedback').textContent.includes('赤い点線'),'height feedback');
    click(d,'底辺に直角な線');assert(d.querySelector('.formula').textContent.includes('16 cm²'),'geometry calculation');
    width(d,'geometry');g.remove();
    const a=await frame('balance/practice',w);d=a.contentDocument;
    const scale=()=>d.querySelector('.balance-scale');
    const beam=()=>d.querySelector('.scale-beam');
    const level=()=>scale().dataset.state==='level'&&beam().getAttribute('y1')===beam().getAttribute('y2');
    const rightLower=()=>scale().dataset.state==='right-heavy'&&Number(beam().getAttribute('y2'))>Number(beam().getAttribute('y1'));
    assert(level(),'the initial scale is level');
    click(d,'左だけから 4こ取る');
    assert(rightLower()&&d.querySelector('.feedback').textContent.includes('片方だけ'),'only removing left weights lowers the right pan');
    assert(d.querySelector('.math-expression').textContent==='2 × □ ≠ 14','wrong removal previews the changed weights');
    click(d,'もとにもどす');assert(level(),'undo restores level');
    click(d,'両方から 4こ取る');assert(level(),'equal removal preserves level');
    click(d,'左だけを 2つに分ける');assert(rightLower(),'dividing only the left also lowers the right pan');
    click(d,'両方を 2つに分ける');assert(level(),'dividing both restores level');
    assert(scale().querySelector('svg').getAttribute('aria-label').includes('数は ？'),'answer stays hidden until checked');
    assert(d.querySelector('input')===d.activeElement,'numeric answer focus');
    d.querySelector('input').value='5';click(d,'答えをたしかめる');
    assert(d.querySelector('.formula').textContent.includes('2 × 5 + 4 = 14'),'inverse verifies original equation');
    width(d,'balance');a.remove();
  }
  const tg=await frame('tsurukame/practice');d=tg.contentDocument;
  for(const [i,[a,b]] of animalCases.entries()){
    d.querySelector('input[name=cranes]').value=a;d.querySelector('input[name=turtles]').value=b;
    click(d,'答えをたしかめる');finishPractice(d,i,animalCases);
  }
  assert(d.body.textContent.includes('25問クリア'),'tsurukame five');tg.remove();
  const areas=await frame('geometry/practice');d=areas.contentDocument;
  for(const [i,[,n]] of geometryCases.entries()){
    if(i===0){d.querySelector('input').value=24;click(d,'答えをたしかめる');assert(d.body.textContent.includes('1枚分の面積を出そう'),'area feedback');}
    d.querySelector('input').value=n;click(d,'答えをたしかめる');finishPractice(d,i,geometryCases);
  }
  assert(d.body.textContent.includes('25問クリア'),'geometry five');areas.remove();
  const weights=await frame('balance/practice');d=weights.contentDocument;
  for(const [i,[b,l,a]] of balanceCases.entries()){
    if(l)click(d,'両方から '+l+'こ取る');click(d,'両方を '+b+'つに分ける');
    d.querySelector('input').value=a;click(d,'答えをたしかめる');finishPractice(d,i,balanceCases);
  }
  assert(d.body.textContent.includes('25問クリア'),'balance five');weights.remove();
  const intro=await frame('angles/learn');d=intro.contentDocument;
  for(let i=0;i<3;i++)click(d,'角を1つならべる');
  assert(d.querySelector('.formula').textContent.includes('180°'),'three angles make a straight line');
  click(d,'五角形へ →');click(d,'対角線を1本引く');click(d,'対角線を1本引く');
  assert(d.querySelector('.formula').textContent.includes('540°'),'pentagon partitions into three triangles');
  width(d,'angle lesson');intro.remove();
  const angle=await frame('angles/practice');d=angle.contentDocument;
  for(const [i,v] of angleCases.entries()){
    if(i===2){click(d,'ヒントを見る');assert(d.body.textContent.includes('右下の内角と125°'),'exterior angle hint');}
    d.querySelector('input').value=v;click(d,'答えをたしかめる');finishPractice(d,i,angleCases);
  }
  assert(d.body.textContent.includes('25問クリア'),'angle five');angle.remove();
  const a=await frame('history');assert(a.contentDocument.querySelectorAll('.history-entry').length===5,'all five saved sessions');a.remove();
 } finally {
   if(backup===null)localStorage.removeItem(key);else localStorage.setItem(key,backup);
 }
}
test().then(()=>{report.textContent='検証完了：'+checks+'件成功';document.title='PASS '+checks+' - 算数ラボ拡張';},
   error=>{report.textContent='検証失敗：'+error.message;document.title='FAIL - 算数ラボ拡張';});
