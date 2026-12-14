import { problems,answer,angleSum,explanation } from './model.js';
import { showPractice,numberAnswer } from '../../app/practice.js';
const ns='http://www.w3.org/2000/svg', inks=['#a43c22','#126551','#375b9e'], fills=['#ffd4b8','#c6ead8','#c9dafa','#fff0bb'];
function svgNode(tag,attrs={},value){
  const n=document.createElementNS(ns,tag);
  for(const [key,v] of Object.entries(attrs))n.setAttribute(key,v);
  if(value!==undefined)n.textContent=value;
  return n;
}
const line=(a,b,attrs={})=>svgNode('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#27584b','stroke-width':2,...attrs});
const poly=(pts,fill,stroke='#27584b')=>svgNode('polygon',{points:pts.map(v=>v.join(',')).join(' '),fill,stroke,'stroke-width':2.3,'stroke-linejoin':'round'});
const label=(p,t,ink='#183c36')=>svgNode('text',{x:p[0],y:p[1],fill:ink,'font-size':15,'font-weight':750,'text-anchor':'middle'},t);
function canvas(desc){return svgNode('svg',{viewBox:'0 0 360 210',role:'img','aria-label':desc,class:'shape angle-diagram'});}
function sector(svg,center,from,to,r,color){
  const point=d=>[center[0]+r*Math.cos(d*Math.PI/180),center[1]-r*Math.sin(d*Math.PI/180)];
  const a=point(from),b=point(to);
  svg.append(svgNode('path',{d:'M '+center.join(' ')+' L '+a.join(' ')+' A '+r+' '+r+' 0 0 0 '+b.join(' ')+' Z',fill:color,stroke:'#27584b','stroke-width':1.2}));
}
function grouped(count){
  const svg=canvas(count+'つの角。3つ合わせると一直線になる。');
  const angles=[50,60,70];let from=0;
  for(let j=0;j<count;j++){sector(svg,[180,140],from,from+angles[j],82,fills[j]);const middle=(from+angles[j]/2)*Math.PI/180;
    svg.append(label([180+53*Math.cos(middle),144-53*Math.sin(middle)],angles[j]+'°'));from+=angles[j];}
  svg.append(line([80,140],[280,140]));
  if(count===3)svg.append(label([180,176],'一直線 180°'));
  return svg;
}
function regular(n,fan=0){
  const pts=Array.from({length:n},(_,i)=>[180+82*Math.cos(-Math.PI/2+i*2*Math.PI/n),108+82*Math.sin(-Math.PI/2+i*2*Math.PI/n)]);
  const svg=canvas(n+'角形。三角形に分けるための対角線 '+fan+'本。');
  svg.append(poly(pts,'#e8f4e4'));
  for(let i=1;fan>0&&i<fan+2&&i<n-1;i++)svg.append(poly([pts[0],pts[i],pts[i+1]],fills[(i-1)%4]));
  for(let i=2;i<=fan+1;i++)svg.append(line(pts[0],pts[i],{'stroke-dasharray':'5 3'}));
  return svg;
}
function questionDiagram(p,showHint=false) {
  if(p.type==='regular'||p.type==='regular-sum')return regular(p.sides,showHint?p.sides-3:0);
  const svg=canvas(p.question+' 分かっている角：'+p.known.join('度、')+'度。');
  if(p.sides===4){
    const q=[[81,155],[261,155],[235,53],[103,45]];svg.append(poly(q,'#e6f4e1'));
    if(showHint)svg.append(line(q[0],q[2],{'stroke-dasharray':'5 3'}));
    [[107,149],[233,150],[216,77],[119,69]].forEach((v,i)=>svg.append(label(v,i<3?p.known[i]+'°':'？',i<3?inks[i]:'#183c36')));
  }else if(p.type==='isosceles'){
    const a=[74,155],b=[286,155],c=[180,35];svg.append(poly([a,b,c],'#e6f4e1'));
    svg.append(line([114,91],[130,104]),line([230,104],[246,91]),label([180,73],p.known[0]+'°'),label([112,145],'？'),label([249,145],'？'));
  }else{
    const a=[66,155],b=[264,155],c=[168,47];svg.append(poly([a,b,c],'#e6f4e1'));
    if(p.type==='exterior'){
      svg.append(line(b,[326,155]),label([109,146],p.known[1]+'°',inks[1]),label([169,83],'？'),label([295,137],p.known[0]+'°',inks[0]));
      if(showHint)svg.append(label([233,146],'内角'));
    }else svg.append(label([104,147],p.known[0]+'°',inks[0]),label([231,147],p.known[1]+'°',inks[1]),label([169,83],p.third?'70°':'？'));
  }
  svg.append(label([180,192],'図は形のイメージ'));
  return svg;
}
function practice(host,p,ui,hooks){
  const {element:e,action}=ui;
  host.append(e('h2','',p.question));
  const picture=e('div');picture.append(questionDiagram(p));host.append(picture);
  const note=e('p','feedback');note.setAttribute('role','status');
  const guide=(p.type==='regular'||p.type==='regular-sum')?
    '点線の本数ではなく、できた三角形を数えよう。'+(p.type==='regular'?'全部の角の和が出たら、「1つ分」なので頂点の数で割るよ。':'聞かれているのは全部の角の和。三角形1つ分の180°を、できた数だけ足そう。'):
    p.type==='exterior'?'外の角を三角形の中の角と混ぜないでね。'+p.hint:p.hint;
  const hint=action('ヒントを見る',()=>{picture.replaceChildren(questionDiagram(p,true));note.textContent=guide;note.scrollIntoView({block:'nearest'});},'btn quiet');
  numberAnswer(host,ui,'答え（度）',answer(p),'角の合計と、どの角が分かっているかを整理してみよう。', {wrong:hooks.wrong,done(){host.append(e('p','formula',explanation(p)));hooks.done();}});
  host.append(hint,note);
}
export const angles={id:'angles',title:'図形の角度・内角の和',icon:'∠',description:'角を集めて、三角形や多角形の角度を求めよう。',goal:'角を寄せたり線で分けたりして、分からない角度を見つけよう。',problems,
  mount(root,mode,ui){
    if(mode==='practice'){showPractice(root,this,ui,(h,p,k)=>practice(h,p,ui,k));return;}
    const {element:e,action,link,titleBlock,meter}=ui;
    root.append(titleBlock('いっしょに解く',this.title,'まず三角形の角を集める。次に、その三角形を使って五角形を考えよう。'));
    const h=e('section','panel');root.append(h);
    let gathered=0, fan=0, stage=1;
    function draw(focus=false){
      if(stage===1){
        h.replaceChildren(meter(1,2),e('h2','','三角形の3つの角を集めよう'),e('p','',gathered===0?'三角形の角は50°、60°、70°。1つずつ並べてみよう。':'いま '+gathered+'つの角を並べたよ。'));
        if(gathered===0)h.append(questionDiagram({type:'missing',sides:3,known:[50,60],third:true,question:'三角形の見本。残りの角は70度'}));else h.append(grouped(gathered));
        if(gathered<3)h.append(action('角を1つならべる',()=>{gathered++;draw(true);},'btn primary'));
        else h.append(e('p','formula','3つの角で一直線：50 + 60 + 70 = 180°'),action('五角形へ →',()=>{stage=2;draw(true);},'btn primary'));
      }else{
        h.replaceChildren(meter(2,2),e('h2','','五角形を三角形に分けよう'),e('p','','上の角から、となり合わない角へ線を引こう。'), regular(5,fan));
        if(fan<2)h.append(action('対角線を1本引く',()=>{fan++;draw(true);},'btn primary'));
        else h.append(e('p','formula','三角形3つ分：180 × 3 = '+angleSum(5)+'°'),e('p','','点線は2本、できた三角形は3つ。数えるのは線ではなく三角形。正五角形の角1つ分なら、全体の和を5で割るよ。'),
          link('じぶんで挑戦する →','#angles/practice','btn primary'));
      }
      if(focus)h.querySelector('button,a')?.focus();
    }
    draw();
  }
};
