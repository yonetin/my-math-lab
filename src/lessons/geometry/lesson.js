import { triangles,area,answer,points } from './model.js';
import { showPractice,numberAnswer } from '../../app/practice.js';

const ns='http://www.w3.org/2000/svg';
function figure(p,{copy=false,outline=false,height=true,animate=false,mask=false}={}){
  const {a,b,c,d}=points(p);
  const min=Math.min(0,p.offset), max=Math.max(p.base,p.offset,p.base+p.offset);
  const rightPad=24;
  const scale=Math.min((304-rightPad)/(max-min),110/p.height);
  const x=v=>28+(v-min)*scale,y=v=>147-v*scale;
  const pair=pt=>x(pt[0])+','+y(pt[1]);
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 360 190');svg.setAttribute('class','shape');
  const bLabel=mask&&p.type==='base'?'？ cm':mask&&p.parts?p.parts.join(' cm と ')+' cm':p.base+' cm';
  const hLabel=mask&&p.type==='height'?'？ cm':p.height+' cm';
  svg.setAttribute('role','img');svg.setAttribute('aria-label','底辺 '+bLabel+'、高さ '+hLabel+' の'+(copy?'三角形2枚':'三角形'));
  function make(tag,a,text){
    const n=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(a))n.setAttribute(k,String(v));
    if(text!==undefined)n.textContent=text;
    svg.append(n);
  }
  const polygon=(v,fill,stroke='#27584b')=>make('polygon',{points:v.map(pair).join(' '),fill,stroke,'stroke-width':2.5,'stroke-linejoin':'round'});
  if(outline)polygon([a,b,d,c],'#fff0bf');
  polygon([a,b,c],'#c6ead8');
  if(copy){
    polygon([b,d,c],'#ffe095');
    if(animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      const mx=(x(b[0])+x(c[0]))/2,my=(y(b[1])+y(c[1]))/2;
      const turn=document.createElementNS(ns,'animateTransform');
      for(const [k,v] of Object.entries({attributeName:'transform',type:'rotate',from:'180 '+mx+' '+my,to:'0 '+mx+' '+my,dur:'.5s'}))turn.setAttribute(k,v);
      svg.lastElementChild.append(turn);
    }
  }
  if(height){
    const px=x(p.offset), py=y(p.height), by=y(0), dir=px+12<350?1:-1;
    if(p.offset<0||p.offset>p.base)make('line',{x1:px,y1:by,x2:x(p.offset<0?0:p.base),y2:by,stroke:'#586d64','stroke-width':2,'stroke-dasharray':'5 4'});
    make('line',{x1:px,y1:py,x2:px,y2:by,stroke:'#9b4027','stroke-width':2.5,'stroke-dasharray':'5 4'});
    make('path',{d:'M'+px+' '+(by-9)+'h'+(dir*9)+'v9',fill:'none',stroke:'#9b4027','stroke-width':2});
    make('text',{x:px+dir*8,y:(py+by)/2,'text-anchor':dir>0?'start':'end',fill:'#91311b','font-size':14},hLabel);
  }
  const baseLabel=(left,right,s)=>make('text',{x:(x(left)+x(right))/2,y:173,'text-anchor':'middle',fill:'#183c36','font-size':15},s);
  if(mask&&p.parts){
    const cut=p.parts[0];
    make('path',{d:'M '+x(cut)+' 142 V 155 M '+x(0)+' 152 H '+x(p.base),stroke:'#27584b','stroke-width':1.3,fill:'none'});
    baseLabel(0,cut,p.parts[0]+' cm');baseLabel(cut,p.base,p.parts[1]+' cm');
  }else baseLabel(0,p.base,bLabel);
  return svg;
}
function problem(host,p,ui,hooks){
  const {element:e,action}=ui;
  const missing=p.type==='height'?'高さ':p.type==='base'?'底辺':'面積';
  const unknown=missing!=='面積';
  host.append(e('h2','','三角形の'+missing+'は？'));
  if(unknown)host.append(e('p','explain','三角形の面積は '+area(p)+' cm²。点線と底辺を見てみよう。'));
  const diagram=e('div','shape-wrap');diagram.append(figure(p,{mask:true}));host.append(diagram);
  const note=e('p','feedback');note.setAttribute('role','status');
  const heightGuide='斜めの辺ではなく、底辺（またはその延長）と直角に交わる赤い点線が高さ。';
  const tips={
    'height':'三角形2枚分の面積にして、分かっている底辺の長さで割ってみよう。',
    'base':'三角形2枚分の面積にして、分かっている高さで割ってみよう。',
    'split-base':(p.parts?'底辺は'+p.parts[0]+' cmと'+p.parts[1]+' cmを合わせた長さ。高さは赤い点線だよ。':'底辺と高さを確認しよう。'),
    'area':'同じ三角形2枚で平行四辺形。底辺 × 高さ の半分だよ。'
  };
  numberAnswer(host,ui,unknown?'答え（cm）':'答え（cm²）',answer(p),unknown?'同じ三角形を2枚にした面積と、分かっている長さを使ってみよう。':'底辺とそれに直角な高さを探して、1枚分の面積を出そう。',{wrong:hooks.wrong,done(){
    host.append(e('p','formula',unknown?area(p)+' × 2 ÷ '+(p.type==='height'?p.base:p.height)+' = '+answer(p)+' cm':
      (p.parts?('('+p.parts.join(' + ')+')'):String(p.base))+' × '+p.height+' ÷ 2 = '+answer(p)+' cm²'));
    hooks.done();
  }});
  host.append(action('ヒントを見る',()=>{diagram.replaceChildren(figure(p,{copy:true,mask:true}));note.textContent=heightGuide+' '+tips[p.type];note.scrollIntoView({block:'nearest'});},'btn quiet'),note);
}
export const geometry={id:'geometry',title:'図形を動かす・三角形の面積',icon:'△',description:'切って、合わせて、「÷2」の理由を見つけよう。',goal:'図形を動かしても面積が変わらないことを使おう。',problems:triangles,
  mount(root,mode,ui){
    if(mode==='practice'){showPractice(root,this,ui,(h,p,k)=>problem(h,p,ui,k));return;}
    const {element:e,titleBlock,action,link,meter}=ui;
    root.append(titleBlock('いっしょに解く',this.title,'斜めの辺と高さは別。底辺に直角な線を探してから、同じ三角形を2枚合わせてみよう。'));
    const panel=e('section','panel');root.append(panel);
    const p={base:8,height:4,offset:3}, rect={base:8,height:4,offset:0};
    let i=0, showHeight=false;
    function draw(){
      const hints=[
        '長方形をななめに切ると、同じ三角形が2枚できるよ。',
        '傾いた三角形も、同じ形をコピーして半回転させると、ぴったり合うよ。',
        'できた平行四辺形の面積は、底辺 × 高さ。色が違う2枚は同じ大きさ。',
        '底辺に直角な長さが高さ。三角形の外に出るときは、底辺を延ばして直角になるところまで測るよ。'
      ];
      panel.replaceChildren(meter(i+1,4),e('h2','',hints[i]),figure(i===0?rect:p,{outline:i===0,copy:i===0||i>=2,height:i>=3||showHeight,animate:i===2&&!showHeight}));
      if(i===2){
        const question=e('p','explain','高さはどっち？');
        const reply=e('p','feedback',showHeight?'ななめの辺ではなく、赤い点線の長さを使うよ。':'');reply.setAttribute('role','status');
        const options=e('div','controls');
        options.append(action('ななめの辺',()=>{if(!showHeight){showHeight=true;draw();panel.querySelector('button')?.focus();}}),
          action('底辺に直角な線',()=>{i=3;draw();panel.querySelector('a')?.focus();}));
        panel.append(question,options,reply);
      }else if(i<2){
        const names=['傾いた三角形も見る','コピーを半回転して合わせる'];
        panel.append(action(names[i],()=>{i++;draw();panel.querySelector('button,a')?.focus();},'btn primary'));
      }else{
        panel.append(e('p','formula','8 × 4 ÷ 2 = 16 cm²'),e('p','','同じ三角形2枚のうち、知りたいのは1枚分。だから最後に2で割る。'),
          link('じぶんで挑戦する →','#geometry/practice','btn primary'));
      }
    }draw();
  }
};
