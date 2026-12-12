import { example, exercises, state, step, grade } from './model.js';

import { saveHistory } from '../../app/history.js';

const art = {
  crane: '<svg viewBox="0 0 70 60" aria-hidden="true"><path d="M35 39l-2 14m10-14 4 14" stroke="#344944" stroke-width="3" stroke-linecap="round"/><path d="M51 32c0 9-8 13-19 13-7 0-16-6-20-13 7 2 12 1 17-2l10-9c2-7 2-13 8-15 5-2 10 2 10 6-5 0-7 4-7 8z" fill="#fffdf0" stroke="#344944" stroke-width="2.5" stroke-linejoin="round"/><path d="M56 11l10 4-11 2" fill="#ec9c53"/><circle cx="52" cy="11" r="1.6" fill="#263d39"/><path d="M34 34l-9 4m20-30 5-2" stroke="#ed8765" stroke-width="3" stroke-linecap="round"/></svg>',
  turtle: '<svg viewBox="0 0 70 60" aria-hidden="true"><path d="M16 39l-3 10m14-8-3 10m17-10 2 10m9-13 3 10" stroke="#344944" stroke-width="4" stroke-linecap="round"/><path d="M10 36l-7 6 13 1" fill="#6cb59a"/><circle cx="56" cy="32" r="9" fill="#9fd39c" stroke="#344944" stroke-width="2.5"/><path d="M11 39a20 20 0 0 1 40 0l-2 4H14z" fill="#84c292" stroke="#344944" stroke-width="2.5"/><path d="M22 38c0-7 3-12 9-18m4 18c0-7-2-12-4-18" stroke="#4d876f" stroke-width="2"/><circle cx="59" cy="30" r="1.5" fill="#263d39"/></svg>'
};
const question = p => {
  const start = 'ぜんぶで' + p.count + 'ひき。';
  if(p.mode==='extra') return start+'足は、ぜんぶつるの場合より'+(p.feet-2*p.count)+'本多い。つるとかめは何びきずつ？';
  if(p.mode==='less') return start+'足は、ぜんぶかめの場合より'+(4*p.count-p.feet)+'本少ない。つるとかめは何びきずつ？';
  return start+'足は'+p.feet+'本。つるとかめは何びきずつ？';
};
const hints = ['ぜんぶつるだと考えると、足は何本？','ぜんぶつるの足は、問題の足の数より何本少ない？','つる1ぴきをかめにかえると、足は2本増える。足りない分を2本ずつに分けてみよう。'];

function drawBoard(box, s, ui) {
  const { element: e } = ui;
  box.replaceChildren();
  box.setAttribute('aria-label', 'つる' + s.cranes + 'ひき、かめ' + s.turtles + 'ひき');
  for (let i = 0; i < s.count; i++) {
    const turtle = i < s.turtles;
    const card = e('li', 'animal ' + (turtle ? 'turtle' : 'crane'));
    card.innerHTML = turtle ? art.turtle : art.crane; // fixed, locally authored SVG
    card.append(e('span', '', turtle ? 'かめ · 4本' : 'つる · 2本'));
    box.append(card);
  }
}
function learn(root, ui) {
  const {element:e, action,link,titleBlock,meter} = ui;
  const p = example;
  root.append(titleBlock('いっしょに解く', '池の足あとをしらべよう', question(p)));
  const panel = e('section', 'panel');
  const progress = e('div');
  const explanation = e('p', 'explain');
  const board = e('ul', 'board');
  const status = e('p', 'counter');
  status.setAttribute('role', 'status');
  const controls = e('div','controls');
  const finish = e('section','result');
  let turtles = 0;
  let phase = 1;
  const forward = action('ぜんぶつるにする', () => {
    if (phase === 1) phase = 2;
    else if (phase === 2) phase = 3;
    else if (phase === 3) {
      if (turtles < p.turtles) turtles = step(p, turtles, 1).turtles;
      else phase = 4;
    }
    render();
    if (phase === 4) finish.querySelector('h2').focus();
  }, 'btn primary');
  const back = action('1手もどす', () => {
    turtles = step(p, turtles, -1).turtles;
    render();
    if (back.disabled) forward.focus();
  });
  const again = action('はじめから', () => { phase = 1; turtles = 0; render(); forward.focus(); });
  controls.append(forward, back, again);
  panel.append(progress, explanation, board, status, controls, finish);
  root.append(panel);
  function render() {
    const s = state(p.count, turtles);
    progress.replaceChildren(meter(phase, 4));
    board.hidden = phase === 1;
    if (phase >= 2) drawBoard(board,s,ui);
    status.hidden = phase === 1;
    if (phase >= 2) {
      const remaining = p.feet - s.feet;
      status.textContent = '動物 ' + s.count + 'ひき ／ 足 ' + s.feet + '本 ／ ' +
        (remaining ? 'あと' + remaining + '本' : '目標の' + p.feet + '本！');
    }
    explanation.textContent = [
      '', 'まず、池にいる8ひきがぜんぶつるだったら、と考えてみよう。',
      'つるの足は2本。8 × 2 = 16本。22本にするには、あと6本いるね。',
      'つるを1ぴき、同じ場所でかめにかえよう。動物の数はそのまま、足だけが2本増えるよ。',
      '何回かえたかを、今度は式でたしかめよう。'
    ][phase];
    forward.textContent = phase === 1 ? 'ぜんぶつるにする' : phase === 2 ? '入れ替えを試す' :
      turtles < p.turtles ? 'つる1ぴきを かめに かえる' : '式でたしかめる';
    forward.hidden = phase === 4;
    back.hidden = phase !== 3;
    back.disabled = !turtles;
    again.hidden = phase !== 4;
    finish.hidden = phase !== 4;
    if (phase === 4) {
      const h = e('h2','','つる5ひき、かめ3びき！'); h.tabIndex = -1;
      finish.replaceChildren(h,e('p','','足りない6本を、1回に2本ずつ増やしたね。だから、かめは 6 ÷ 2 = 3びき。'),
        e('p','formula','5 + 3 = 8ひき ／ 5 × 2 + 3 × 4 = 22本'),
        link('じぶんで挑戦する →','#tsurukame/practice','btn'));
    }
  }
  render();
}
function practice(root, ui) {
  const {element:e,action,link,titleBlock,meter} = ui;
  root.append(titleBlock('じぶんで挑戦','足あとクイズ','まちがえても大丈夫。数がどこで合わないか、さがしてみよう。'));
  const slot = e('section','panel'); root.append(slot);
  let index = 0, first = 0;
  function show(focus = false) {
    slot.replaceChildren(meter(index+1,exercises.length,'問題'));
    const p = exercises[index];
    let wrong = false, solved = false, saved = false;
    const heading = e('h2','',question(p)); heading.tabIndex = -1;
    slot.append(heading);
    if (focus) heading.focus();
    const picture = e('ul','board'); picture.id = 'practice-picture'; picture.hidden = true;
    const allTurtles = p.mode === 'less';
    const pictureLabel = allTurtles ? 'ぜんぶかめの絵を見る' : 'ぜんぶつるの絵を見る';
    drawBoard(picture,state(p.count,allTurtles?p.count:0),ui);
    const toggle = action(pictureLabel, () => {
      picture.hidden = !picture.hidden;
      toggle.textContent = picture.hidden ? pictureLabel : '絵をとじる';
      toggle.setAttribute('aria-expanded',String(!picture.hidden));
    },'btn quiet');
    toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-controls',picture.id);
    slot.append(toggle,picture);
    const form = e('form','quiz');
    function field(label,name) {
      const wrap = e('label','field',label);
      const input = e('input');
      input.name = name; input.type = 'text'; input.inputMode = 'numeric'; input.maxLength = 2;
      input.autocomplete = 'off';
      wrap.append(input);
      return [wrap,input];
    }
    const [cw,ci] = field('つるは 何びき？','cranes'), [tw,ti] = field('かめは 何びき？','turtles');
    const answer = e('button','btn primary','答えをたしかめる'); answer.type = 'submit';
    const inputs = e('div','inputs'); inputs.append(cw,tw);
    form.append(inputs,answer); slot.append(form);
    const feedback = e('p','feedback'); feedback.setAttribute('role','status');
    const hintText = e('ol','hints'); hintText.id='hints'; hintText.setAttribute('aria-live','polite');
        const problemHints = p.mode==='extra'
      ? ['もしぜんぶつるなら、足は何本？','つる1ぴきをかめにかえると、足は2本増える。','多い足の数を2で割ると、かめの数になるよ。']
      : p.mode==='less'
        ? ['もしぜんぶかめなら、足は何本？','かめ1ぴきをつるにかえると、足は2本減る。','少ない足の数を2で割ると、つるの数になるよ。']
        : hints;
    const more = action('ヒントを見る',() => {
      hintText.append(e('li','',problemHints[hintText.children.length]));
      more.textContent = '次のヒントを見る';
      if (hintText.children.length === problemHints.length) more.hidden = true;
    },'btn quiet');
    more.setAttribute('aria-controls',hintText.id);
    const next = action(index+1 < exercises.length ? '次の問題へ →' : '結果を見る →', () => {
      if (++index < exercises.length) show(true);
      else {
        const done = e('h2','',exercises.length+'問クリア！'); done.tabIndex=-1;
        slot.replaceChildren(done,e('p','','動物の数と足の数、両方をたしかめられたね。'),e('p','', saved?'このブラウザにきろくを保存したよ。':'このブラウザではきろくを保存できなかったよ。'),link('学習のきろくを見る','#history','btn'),action('もう一度とく',()=>{index=0;first=0;show(true);},'btn primary'),link('解き方を見なおす','#tsurukame/learn','btn'));
        done.focus();
      }
    },'btn primary');
    next.hidden = true;
    slot.append(feedback,next,more,hintText);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if(solved)return;
      const g = grade(p,ci.value,ti.value);
      feedback.classList.toggle('correct',g.kind==='correct');
      if (g.kind==='input') { feedback.textContent='つるとかめの両方に、0から99までの数字を入れてね。'; return; }
      const counted = '動物 ' + g.count + 'ひき、足 ' + g.feet + '本。';
      if (g.kind==='correct') {
        solved=true; if(!wrong)first++;
        if(index+1===exercises.length)saved=saveHistory('tsurukame',exercises.length,first);
        const message = counted+' 両方ぴったり！';
        if (index===0) {
          const badge = e('span','answer-celebration');
          const star = () => {
            const mark = e('span','answer-celebration__star','✦');
            mark.setAttribute('aria-hidden','true');
            return mark;
          };
          badge.append(star(),e('strong','','できた！'),star());
          feedback.replaceChildren(badge,e('span','',message));
        } else feedback.textContent=message;
        ci.readOnly=true; ti.readOnly=true; answer.disabled=true;
        next.hidden=false; more.hidden=true; next.focus(); return;
      }
      wrong=true;
      const gap = Math.abs(g.feetGap)+'本'+(g.feetGap>0?'足りない':'多い');
      feedback.textContent=counted+' '+(g.countGap ? 'まず動物を'+p.count+'ひきにしてみよう。' :
        '動物の数は合ってるよ。足が'+gap+'ね。どっちを入れ替える？');
    });
  }
  show();
}
export const tsurukame = Object.freeze({
  id:'tsurukame', title:'つるかめ算', icon:'🐢', description:'池の動物の数と、足の数から、つるとかめの数を当てよう。',
  goal:'つるをかめにかえると、足はどう変わる？ 図を動かしてたしかめよう。',
  exercises, grade, hints, mount(root, mode, ui) { (mode==='learn'?learn:practice)(root,ui); }
});
