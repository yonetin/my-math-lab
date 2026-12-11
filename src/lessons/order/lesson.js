import { examples,problems,options,nextOp,reduceAt } from './model.js';
import { showPractice } from '../../app/practice.js';
function board(host,source,ui,hooks){
  const {element:e,action}=ui;
  host.append(e('h2','','どこから計算する？'));
  const live=e('div');live.setAttribute('aria-live','polite');
  const expr=e('div','math-expression'), feedback=e('p','feedback'), controls=e('div','controls');
  live.append(expr,feedback);host.append(live,controls);
  let tokens=source;
  function draw(focus=false){
    expr.textContent=tokens.join(' ');controls.replaceChildren();
    if(tokens.length===1){feedback.textContent='答えは '+tokens[0]+'！';hooks.done();return;}
    for(const op of options(tokens))controls.append(action(op.label,()=>{
      const next=reduceAt(tokens,op.i);
      if(!next){
        hooks.wrong();
        feedback.textContent=tokens.includes('(')?'かっこの中で、先に計算できる場所を見てみよう。':
          'かけ算・わり算が先。同じ強さの記号なら左からだよ。';return;
      }
      feedback.textContent=op.label+' を計算したよ。';tokens=next;draw(true);
    }));
    controls.append(action('ヒント',()=>{feedback.textContent='次は「'+nextOp(tokens).label+'」を計算してみよう。';},'btn quiet'));
    if(focus)controls.querySelector('button')?.focus();
  }
  draw();
}
export const order={id:'order',title:'計算の順番',icon:'✕',description:'式の中から、先に計算するところを選ぼう。',goal:'かっこ、かけ算・わり算、左からの順番を、操作して覚えよう。',problems,
  mount(root,mode,ui){
    if(mode==='practice'){showPractice(root,this,ui,(h,p,k)=>board(h,p,ui,k));return;}
    const {element:e,action,link,titleBlock}=ui;
    root.append(titleBlock('いっしょに解く',this.title,'式を一手ずつ短くしよう。'));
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
