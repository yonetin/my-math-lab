import { saveHistory } from './history.js';
import { celebrateCorrect } from '../lessons/average/celebrate.js';

export const readWhole = input => {
  const s = String(input ?? '').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-0xff10));
  return /^\d{1,4}$/.test(s) ? Number(s) : null;
};

export const readDecimal = input => {
  const s = String(input ?? '').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-0xff10)).replaceAll('．','.');
  return /^\d{1,4}(?:\.\d{1,2})?$/.test(s) ? Number(s) : null;
};

export function showPractice(root, lesson, ui, renderProblem) {
  const {element:e,titleBlock,action,link,meter}=ui;
  root.append(titleBlock('じぶんで挑戦',lesson.title+'の練習',lesson.problems.length+'問に挑戦しよう。まちがえても、同じ問題でやり直せるよ。'));
  const panel=e('section','panel'); root.append(panel);
  let i=0, first=0;
  function show(focus=false) {
    const host=e('div','practice-body');
    const foot=e('div','controls');
    let mistake=false, solved=false;
    panel.replaceChildren(meter(i+1,lesson.problems.length,'問題'),host,foot);
    renderProblem(host,lesson.problems[i],{
      wrong(){if(!solved)mistake=true;},
      done(formula){
        if(solved)return;
        solved=true; if(!mistake)first++;
        celebrateCorrect(host,e,formula);
        const last=i===lesson.problems.length-1;
        const saved=last ? saveHistory(lesson.id,lesson.problems.length,first) : false;
        const next=action(last?'結果を見る →':'次の問題へ →',()=>{
          if(!last){i++;show(true);return;}
          const h=e('h2','',lesson.problems.length+'問クリア！');h.tabIndex=-1;
          panel.replaceChildren(h,e('p','',lesson.problems.length+'問中、最初の答えで正解したのは'+first+'問。'),
            e('p','',saved?'このブラウザにきろくを保存したよ。':'このブラウザではきろくを保存できなかったよ。'),
            link('学習のきろくを見る','#history','btn'),action('もう一度とく',()=>{i=0;first=0;show(true);},'btn'));
          h.focus();
        },'btn primary');
        foot.append(next);next.focus();
      }
    });
    if(focus){const h=host.querySelector('h2');if(h){h.tabIndex=-1;h.focus();}}
  }
  show();
}

export function numberAnswer(host,ui,label,expected,feedback,hooks,{decimal=false}={}) {
  const {element:e}=ui;
  const form=e('form','quiz'), l=e('label','field',label), input=e('input');
  input.type='text'; input.inputMode=decimal?'decimal':'numeric'; input.maxLength=decimal?7:4; input.autocomplete='off';
  l.append(input);
  const submit=e('button','btn primary','答えをたしかめる'); submit.type='submit';
  const msg=e('p','feedback');msg.setAttribute('role','status');
  form.append(l,submit,msg);host.append(form);
  form.addEventListener('submit',ev=>{
    ev.preventDefault();
    const n=(decimal?readDecimal:readWhole)(input.value);
    if(n===null){msg.textContent='数字を入れてね。';return;}
    if(n!==expected){msg.textContent=feedback;hooks.wrong();return;}
    msg.classList.add('correct');msg.textContent='ぴったり！ '+expected;
    input.readOnly=true;submit.disabled=true;hooks.done();
  });
}
