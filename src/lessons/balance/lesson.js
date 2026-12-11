import { equations,example,answer } from './model.js';
import { showPractice,numberAnswer } from '../../app/practice.js';

import { drawScale } from './scale.js';

function balance(host,p,ui,hooks,learn=false){
  const {element:e,action,link}=ui;
  const [boxes,loose,right]=p, value=answer(p);
  host.append(e('h2','','同じ箱1つの中に、いくつある？'));
  const expr=e('p','math-expression'), diagram=e('figure','balance-scale'), msg=e('p','feedback'), choices=e('div','controls');
  const live=e('div');live.setAttribute('aria-live','polite');
  live.append(expr,diagram,msg);host.append(live,choices);
  let phase=loose?0:1, preview=false, revealed=false, reset;
  function renderScale(){
    const taking=phase===0, dividing=phase===1;
    const leftBoxes=phase===2||(preview&&dividing)?1:boxes;
    const leftWeights=taking&&!preview?loose:0;
    const rightTotal=taking?right:dividing?right-loose:value;
    const rightShown=phase===2&&!learn&&!revealed?null:rightTotal;
    const leftTotal=leftBoxes*value+leftWeights;
    const leftExpression=(leftBoxes>1?leftBoxes+' × □':'□')+(leftWeights?' + '+leftWeights:'');
    // The box value drives the illustration but is not exposed before the answer.
    expr.textContent=leftExpression+(preview?' ≠ ':' = ')+(rightShown===null?'？':rightShown);
    drawScale(diagram,{boxes:leftBoxes,left:leftWeights,right:rightShown,leftTotal,rightTotal});
  }
  function draw(focus=false){
    preview=false;renderScale();choices.replaceChildren();
    if(phase<2){
      const taking=phase===0;
      const correct=taking?'両方から '+loose+'こ取る':'両方を '+boxes+'つに分ける';
      const wrong=taking?'左だけから '+loose+'こ取る':'左だけを '+boxes+'つに分ける';
      const correctButton=action(correct,()=>{
        msg.textContent=taking?'両方から同じ数を取ったから、つり合ったまま。':'両方を同じ数で分けたから、箱1つの数が見えたよ。';
        phase=taking?1:2;draw(true);
      },'btn');
      const wrongButton=action(wrong,()=>{
        hooks.wrong();preview=true;renderScale();reset.hidden=false;
        msg.textContent='片方だけではつり合わないよ。右が重くなって下がったね。';
      });
      reset=action('もとにもどす',()=>{
        preview=false;renderScale();reset.hidden=true;
        msg.textContent='もとのつり合いにもどったよ。';wrongButton.focus();
      });
      reset.hidden=true;
      choices.append(correctButton,wrongButton,reset);
      if(focus)correctButton.focus();
      return;
    }
    const check=e('p','formula','元の式でたしかめ：'+boxes+' × '+value+(loose?' + '+loose:'')+' = '+right);
    if(learn){
      choices.append(check,link('じぶんで挑戦する →','#balance/practice','btn primary'));
      if(focus)choices.querySelector('a')?.focus();
    }else{
      numberAnswer(choices,ui,'箱1つの中は 何こ？',value,'右のおもり '+(right-loose)+'こを '+boxes+'組に分けてみよう。',{
        wrong:hooks.wrong,done(){revealed=true;renderScale();choices.append(check);hooks.done();}
      });
      if(focus)choices.querySelector('input')?.focus();
    }
  }
  draw();
}
export const inverse={id:'balance',title:'□を使った式・逆算',icon:'⚖',description:'てんびんを動かして、箱の中の数を見つけよう。',goal:'左右に同じことをすると、つり合いはどうなる？',problems:equations,
  mount(root,mode,ui){
    if(mode==='practice'){showPractice(root,this,ui,(h,p,k)=>balance(h,p,ui,k));return;}
    root.append(ui.titleBlock('いっしょに解く',this.title,'左右をそろえながら、箱1つだけにしよう。'));
    const panel=ui.element('section','panel');root.append(panel);
    balance(panel,example,ui,{wrong(){},done(){}},true);
  }
};
