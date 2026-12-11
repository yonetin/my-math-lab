import { makeApp } from '../src/app/app.js';
import { lessons } from '../src/lessons/registry.js';
const report=document.querySelector('#report');
const checks=[];
function assert(ok,label) { if (!ok) throw Error(label); checks.push('PASS '+label); }
function iframe(width,route) {
  return new Promise((resolve,reject)=>{
    const frame=document.createElement('iframe'); frame.width=width; frame.height=560; frame.title='Test '+width;
    frame.onload=()=>resolve(frame);frame.onerror=reject;
    frame.src=new URL('../index.html#'+route,location.href);
    document.body.append(frame);
  });
}
const btn=(doc,label)=>[...doc.querySelectorAll('button')].find(b=>!b.hidden && b.textContent===label);
function click(doc,label){ const b=btn(doc,label);if(!b || b.disabled)throw Error('Missing button: '+label);b.click(); }
function checkWidth(doc,label){assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth,label);}
try {
  const fixture=document.createElement('main');document.body.append(fixture);
  const fixtureLesson={id:'intervals',title:'木と区間',description:'test',goal:'test',
    mount(root,mode,ui){
      const diagram=ui.element('ol','','木｜区間｜木');const input=ui.element('input');input.type='range';input.min=0;input.max=3;
      const result=ui.element('output');root.append(diagram,input,ui.action('区間を採点',()=>{result.textContent=(Number(input.value)===1?'正解':'もう一度');}),result);
    }};
  const harness=makeApp(fixture,[...lessons,fixtureLesson]);harness.render();
  assert(fixture.querySelector('a[href="#intervals"]'),'fixture is listed through registry');
  harness.render('intervals/practice');
  fixture.querySelector('input').value='1';click(fixture,'区間を採点');
  assert(fixture.querySelector('ol') && fixture.querySelector('output').textContent==='正解','fixture uses different diagram and answer control');
  fixture.remove();
  for (const width of [375,1000]) {
    const f=await iframe(width,'tsurukame/learn');const d=f.contentDocument;
    const heading=d.querySelector('h1');
    assert(heading?.textContent.includes('池の足あと'),width+' learn view');
    click(d,'ぜんぶつるにする');click(d,'入れ替えを試す');
    for (const n of [18,20,22]) {
      click(d,'つる1ぴきを かめに かえる');
      assert(d.querySelector('.counter').textContent.includes('足 '+n+'本') && d.querySelectorAll('.board li').length===8,width+' count/feet '+n);
    }
    click(d,'1手もどす');assert(d.querySelector('.counter').textContent.includes('足 20本'),width+' undo');
    click(d,'つる1ぴきを かめに かえる');click(d,'式でたしかめる');
    assert(d.querySelector('.result').textContent.includes('6 ÷ 2 = 3'),width+' explanation');
    checkWidth(d,width+' no horizontal overflow on learn'); f.remove();
    const pf=await iframe(width,'tsurukame/practice');const pd=pf.contentDocument;
    click(pd,'答えをたしかめる');
    assert(pd.querySelector('.feedback').textContent.includes('数字を入れて'),width+' blank');
    const c=pd.querySelector('input[name="cranes"]'),t=pd.querySelector('input[name="turtles"]');
    c.value='5';t.value='1';click(pd,'答えをたしかめる');
    assert(pd.querySelector('.feedback').textContent.includes('2本足りない'),width+' incorrect feedback');
    click(pd,'ヒントを見る');assert(pd.querySelector('.hints li'),width+' hint');
    click(pd,'ぜんぶつるの絵を見る');assert(!pd.querySelector('#practice-picture').hidden,width+' picture');
    c.value='4';t.value='2';click(pd,'答えをたしかめる');
    assert(pd.querySelector('.feedback').textContent.includes('ぴったり'),width+' retry correct');
    click(pd,'次の問題へ →');assert(pd.querySelector('h2').textContent.includes('10ひき'),width+' next exercise');
    checkWidth(pd,width+' no horizontal overflow on practice');pf.remove();
  }
  report.textContent='検証完了：'+checks.length+'件成功\n'+checks.join('\n');
  document.title='PASS '+checks.length+' - 算数ラボ';
} catch (error) {
  report.textContent='検証失敗：'+error.message+'\n'+checks.join('\n');
  document.title='FAIL - 算数ラボ';
}
