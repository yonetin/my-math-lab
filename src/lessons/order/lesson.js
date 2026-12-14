import { examples,problems,options,nextOp,reduceAt } from './model.js';
import { showPractice,numberAnswer } from '../../app/practice.js';
function board(host,source,ui,hooks,calculate=false){
  const {element:e,action}=ui;
  host.append(e('h2','','どこから計算する？'));
  const rule=()=>{
    const first=nextOp(tokens);
    const op=tokens[first.i];
    let depth=0;
    for(const t of tokens.slice(0,first.i))depth+=t==='('?1:t===')'?-1:0;
    const kind=op==='×'||op==='÷'?'かけ算・わり算が先。':'たし算・ひき算だけなら、左から。';
    return (depth?'かっこの中が先。かっこが重なったら一番内側を見よう。':'')+
      (depth?'内側では、':'')+kind+' 同じ強さの計算が並んだら、その中の左から。';
  };
  const live=e('div');live.setAttribute('aria-live','polite');
  const expr=e('div','math-expression'), feedback=e('p','feedback'), controls=e('div','controls');
  const compute=e('div','order-calculation');
  live.append(expr,feedback);host.append(live,controls,compute);
  let tokens=source;
  function draw(focus=false){
    expr.textContent=tokens.join(' ');controls.replaceChildren();compute.replaceChildren();
    if(tokens.length===1){feedback.textContent='答えは '+tokens[0]+'！';hooks.done();return;}
    for(const op of options(tokens))controls.append(action(op.label,()=>{
      const next=reduceAt(tokens,op.i);
      if(!next){
        hooks.wrong();
        feedback.textContent=rule();return;
      }
      const advance=()=>{feedback.textContent=op.label+' を計算したよ。';tokens=next;draw(true);};
      if(calculate){
        const value=reduceAt(tokens.slice(op.i-1,op.i+2),1)[0];
        controls.replaceChildren(action('計算する場所を選び直す',()=>draw(true),'btn quiet'));
        feedback.textContent='順番は合ってるよ。次は答えを入れよう。';
        numberAnswer(compute,ui,op.label+' はいくつ？',value,'選んだところだけを見て、もう一度計算しよう。',{wrong:hooks.wrong,done:advance});
        compute.querySelector('input')?.focus();
      }else advance();
    }));
    controls.append(action('ヒント',()=>{feedback.textContent=rule();},'btn quiet'));
    if(focus)controls.querySelector('button')?.focus();
  }
  draw();
}
const easyNote=({element:e})=>e('p','kicker','チャレンジ：順番と計算の両方');
export const order={id:'order',title:'計算の順番',icon:'✕',description:'式の中から、先に計算するところを選ぼう。',goal:'かっこ、かけ算・わり算、左からの順番を、操作して覚えよう。',problems,
  mount(root,mode,ui){
    if(mode==='practice'){showPractice(root,this,ui,(h,p,k)=>{if(problems.indexOf(p)>=3)h.append(easyNote(ui));board(h,p,ui,k,problems.indexOf(p)>=3);});return;}
    const {element:e,action,link,titleBlock}=ui;
    root.append(titleBlock('いっしょに解く',this.title,'かっこ → かけ算・わり算 → たし算・ひき算。同じ強さなら左から。計算した部分を答えに置きかえて、残りの式を見るよ。'));
    const panel=e('section','panel');root.append(panel);
    let i=0;function show(){
      panel.replaceChildren(e('p','kicker','見本 '+(i+1)+' / '+examples.length));
      board(panel,examples[i],ui,{wrong(){},done(){
        if(i+1<examples.length)panel.append(action('次の見本へ →',()=>{i++;show();panel.querySelector('button')?.focus();},'btn primary'));
        else panel.append(e('p','explain','最初の式は14、かっこを使った式は20。同じ数字でも順番で変わるね。'),link('じぶんで挑戦する →','#order/practice','btn primary'));
      }});
    }show();
  }
};
