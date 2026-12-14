import { problems,problemInfo } from './model.js';
import { showPractice } from '../../app/practice.js';

function bars(host,e,filled,combined=false){
  const board=e('div','fraction-bars');
  board.setAttribute('role','img');
  board.setAttribute('aria-label',combined?'半分ずつ数えて3切れ':'半分が2切れのまとまりと、半分が1切れ');
  for(const n of (combined?[3]:filled)){
    const row=e('div','fraction-bar');
    row.style.gridTemplateColumns='repeat('+ (combined?3:2) +',minmax(0,1fr))';
    for(let i=0;i<(combined?3:2);i++)row.append(e('span',i<n?'filled':'',i<n?'1/2':''));
    board.append(row);
  }
  host.append(board);
}

function practice(host,row,ui,hooks){
  const {element:e,action}=ui;
  const {prompt,hint,explanation,correct,choices}=problemInfo(row,problems.indexOf(row));
  const heading=e('h2','',prompt);host.append(heading);
  const options=e('div','fraction-choices');
  options.setAttribute('role','group');options.setAttribute('aria-label','答えの選択肢');
  const note=e('p','feedback');note.setAttribute('role','status');
  const detail=e('p','fraction-explanation');detail.hidden=true;
  const showHint=()=>{note.textContent=hint;note.scrollIntoView({block:'nearest'});};
  const help=action('ヒントを見る',showHint,'btn quiet');
  let solved=false;
  for(const value of choices){
    options.append(action(value,()=>{
      if(solved)return;
      if(value!==correct){hooks.wrong();showHint();return;}
      solved=true;
      for(const b of options.children)b.disabled=true;
      help.hidden=true;
      note.classList.add('correct');
      note.textContent='ぴったり！ '+correct;
      detail.textContent=explanation;detail.hidden=false;
      hooks.done();
    },'btn'));
  }
  host.append(options,help,note,detail);
}

export const fractions=Object.freeze({
  id:'fractions',title:'帯分数',icon:'½',description:'まるごとと残りを数えて、分数を書きかえよう。',goal:'1と1/2って、半分が何切れ？ 図で見てから練習しよう。',problems,
  mount(root,mode,ui){
    if(mode==='practice'){showPractice(root,this,ui,(h,p,k)=>practice(h,p,ui,k));return;}
    const {element:e,titleBlock,action,link,meter}=ui;
    root.append(titleBlock('いっしょに解く','帯分数の見本','まるごと1つと、半分1つを数えてみよう。'));
    const panel=e('section','panel');root.append(panel);
    const steps=[
      ['1と 1/2 を見てみよう','帯分数は「まるごと」と「残り」を分けて書くよ。1と 1/2 は、まるごと1つと半分1つ。'],
      ['半分が何切れある？','まるごと1つは、半分2切れ。そのとなりに半分が1切れ。全部で3切れだから、3/2。'],
      ['3/2 を帯分数に戻そう','半分2切れでまるごと1つ。3切れから2切れをまとめると、半分1切れが残る。だから、1と 1/2。'],
    ];
    let index=0;
    function draw(focus=false){
      const [title,detail]=steps[index];
      panel.replaceChildren(meter(index+1,3),e('h2','',title));
      bars(panel,e,[2,1],index===1);
      panel.append(e('p','explain',detail));
      panel.append(index<2?action('次の見本へ →',()=>{index++;draw(true);},'btn primary'):
        link('じぶんで挑戦する →','#fractions/practice','btn primary'));
      if(focus)panel.querySelector('button,a').focus();
    }
    draw();
  }
});
