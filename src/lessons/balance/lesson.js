import { equations,example,answer } from './model.js';
import { showPractice,numberAnswer } from '../../app/practice.js';

function balance(host,p,ui,hooks,learn=false){
  const {element:e,action,link}=ui;
  const [boxes,loose,right]=p, value=answer(p);
  host.append(e('h2','','同じ箱1つの中に、いくつある？'));
  const expr=e('p','math-expression'), pans=e('div','pans'), msg=e('p','feedback'), choices=e('div','controls');
  const live=e('div');live.setAttribute('aria-live','polite');
  live.append(expr,pans,msg);host.append(live,choices);
  let phase=0;
  const pan=(label,count,weights)=>{
    const side=e('div','pan');side.append(e('strong','',label));
    const row=e('div','pan-tokens');row.setAttribute('aria-hidden','true');
    for(let i=0;i<count;i++)row.append(e('span','crate','□'));
    if(weights)row.append(e('span','weight','● '+weights+'こ'));
    side.append(row,e('span','', (count?'箱 '+count+'こ':'箱なし')+'・おもり '+weights+'こ'));
    return side;
  };
  function draw(focus=false){
    const l=phase===0?loose:0, r=phase===0?right:phase===1?right-loose:value, b=phase<2?boxes:1;
    expr.textContent=(phase<2?b+' × □':'□')+(l?' + '+l:'')+' = '+(phase===2&&!learn?'？':r);
    const equal=e('strong','equals','=');equal.setAttribute('aria-label','つり合い');
    pans.replaceChildren(pan('左のおさら',b,l),equal,phase===2&&!learn?e('div','pan','右のおさら：1組は何こ？'):pan('右のおさら',0,r));
    choices.replaceChildren();
    if(phase<2){
      const correct=phase===0&&loose?'両方から '+loose+'こ取る':'両方を '+boxes+'つに分ける';
      const wrong=phase===0&&loose?'左だけから '+loose+'こ取る':'左だけを '+boxes+'つに分ける';
      choices.append(action(correct,()=>{
        msg.textContent=phase===0&&loose?'両方から同じ数を取ったから、つり合ったまま。':'両方を同じ数で分けたから、箱1つの数が見えたよ。';
        phase=phase===0&&loose?1:2;draw(true);
      },'btn'),action(wrong,()=>{hooks.wrong();msg.textContent='片方だけではつり合わないよ。両方に同じことをしよう。';}));
      if(focus)choices.querySelector('button')?.focus();
      return;
    }
    const check=e('p','formula','元の式でたしかめ：'+boxes+' × '+value+(loose?' + '+loose:'')+' = '+right);
    if(learn){
      choices.append(check,link('じぶんで挑戦する →','#balance/practice','btn primary'));
      if(focus)choices.querySelector('a')?.focus();
    }else{
      numberAnswer(choices,ui,'箱1つの中は 何こ？',value,'右のおもり '+(right-loose)+'こを '+boxes+'組に分けてみよう。',{
        wrong:hooks.wrong,done(){choices.append(check);hooks.done();}
      });
      if(focus)choices.querySelector('input')?.focus();
    }
  }
  if(loose===0)phase=1;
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
