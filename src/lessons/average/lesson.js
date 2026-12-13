import { problems, answer, explain, hintFor, levelOne } from './model.js';
import { showPractice, numberAnswer } from '../../app/practice.js';
import { celebrateAverage } from './celebrate.js';

function practice(host,p,ui,hooks){
  const {element:e,action}=ui;
  host.append(e('h2','',p.story));
  const detail=p.kind==='mean' ? '記録は '+p.values.join('、')+' '+p.unit+'。平均はいくつ？' :
    p.kind==='total' ? p.count+'つの記録の平均は '+p.average+' '+p.unit+'。合計はいくつ？' :
    p.kind==='missing' ? (p.values.length+1)+'つの記録の平均は '+p.average+' '+p.unit+'。分かっている記録は '+p.values.join('、')+' '+p.unit+'。残り1つはいくつ？' :
    'Aは '+p.groups[0][0]+'つの記録で平均 '+p.groups[0][1]+' '+p.unit+'。Bは '+p.groups[1][0]+'つの記録で平均 '+p.groups[1][1]+' '+p.unit+'。全部合わせた平均はいくつ？';
  host.append(e('p','',detail));
  const note=e('p','feedback');note.setAttribute('aria-live','polite');
  host.append(action('ヒントを見る',()=>{note.textContent=hintFor[p.kind];},'btn quiet'),note);
  numberAnswer(host,ui,'答え（'+p.unit+'）',answer(p),hintFor[p.kind],{wrong:hooks.wrong,done(){
    celebrateAverage(host,e,explain(p));hooks.done();
  }},{decimal:true});
}

export const average={id:'average',title:'平均',icon:'≋',
  description:'でこぼこをならして、1つ分の大きさを考えよう。',
  goal:'平均を求めたり、平均から合計や分からない数を見つけたりしよう。',problems,
  mount(root,mode,ui){
    if(mode==='practice'){
      const arena=ui.element('div','average-arena');root.append(arena);
      showPractice(arena,this,ui,(host,p,hooks)=>practice(host,p,ui,hooks));return;
    }
    const {element:e,action,link,titleBlock}=ui;
    root.append(titleBlock('いっしょに解く',this.title,'3つのお皿のおはじきを、同じ数にしよう。'));
    const panel=e('section','panel');root.append(panel);
    panel.append(e('h2','','おはじきは全部で15こ'));
    const graph=e('div','average-graph');
    graph.setAttribute('role','img');
    const feedback=e('p','feedback');feedback.setAttribute('role','status');
    const controls=e('div','controls');panel.append(graph,feedback,controls);
    let values=[2,4,9];
    const move=action('多いお皿から少ないお皿へ1こ移す',()=>{values=levelOne(values);draw(true);},'btn primary');
    const next=link('じぶんで挑戦する →','#average/practice','btn primary');
    function draw(focus=false){
      graph.replaceChildren();
      graph.setAttribute('aria-label','お皿のおはじき：'+values.join('こ、')+'こ');
      for(const [i,value] of values.entries()){
        const col=e('div','average-column');const stack=e('div','average-stack');
        for(let n=0;n<value;n++)stack.append(e('span','average-dot'));
        col.append(stack,e('span','','皿'+(i+1)+'：'+value+'こ'));graph.append(col);
      }
      const level=values.every(x=>x===values[0]);
      feedback.textContent=level?'15 ÷ 3 = 5。1皿あたり平均5こ！':'合計は15このまま。多いお皿から少ないお皿へ移してみよう。';
      if(level){controls.replaceChildren(next);if(focus)next.focus();}
      else if(!controls.contains(move))controls.replaceChildren(move);
    }
    draw();
  }
};
