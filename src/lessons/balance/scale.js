// The beam tilts, but the suspended pans and tokens stay upright.
export function scaleGeometry(leftTotal,rightTotal){
  const delta=Math.sign(leftTotal-rightTotal)*26;
  return {leftY:72+delta,rightY:72-delta,state:delta===0?'level':delta>0?'left-heavy':'right-heavy'};
}

export function drawScale(figure,{boxes,left,right,leftTotal,rightTotal}){
  const {leftY,rightY,state}=scaleGeometry(leftTotal,rightTotal);
  const label=state==='level'?'つり合っている':state==='left-heavy'?'左が重い':'右が重い';
  const quantities=(count,weight)=>[count?'箱 '+count+'こ':'',weight===null?'おもりの数は ？':weight?'おもり '+weight+'こ':''].filter(Boolean).join('、')||'何ものっていない';
  const pan=(x,y,count,weight)=>{
    const hasWeight=weight===null||weight>0;
    const compact=count>=5&&hasWeight, step=compact?16:19, chip=compact?13:15;
    const boxWidth=count?(count-1)*step+chip:0;
    const width=boxWidth+(hasWeight?(count?5:0)+46:0);
    const start=-width/2, wx=start+boxWidth+(count?5:0);
    const boxes=Array.from({length:count},(_,i)=>{
      const x=start+i*step;
      return `<rect x="${x}" y="-19" width="${chip}" height="19" rx="3" fill="#ffdf7b" stroke="#855b22" stroke-width="1.5"/><path d="M${x+5} -16h5v5h-5z" fill="none" stroke="#855b22"/>`;
    }).join('');
    const token=hasWeight?`<rect x="${wx}" y="-22" width="46" height="22" rx="6" fill="#deedff" stroke="#315988" stroke-width="1.5"/><text x="${wx+23}" y="-6" text-anchor="middle" fill="#19436f" font-size="13" font-weight="800">${weight===null?'？':weight+'こ'}</text>`:'';
    return `<g class="scale-pan" transform="translate(${x} ${y+84})">
        <path d="M0 -84V-61L-61 0 M0 -61L61 0" fill="none" stroke="#608384" stroke-width="3" stroke-linecap="round"/>
        ${boxes}${token}
        <path d="M-66 0H66L55 11Q53 13 49 13H-49Q-53 13-55 11Z" fill="#d2eee4" stroke="#235e59" stroke-width="3" stroke-linejoin="round"/>
      </g>`;
  };
  const leftText=quantities(boxes,left),rightText=quantities(0,right);
  figure.dataset.state=state;
  figure.innerHTML=`<svg class="balance-illustration" viewBox="0 0 420 246" role="img" aria-label="てんびん：${label}。左：${leftText}。右：${rightText}。">
      <rect x="1" y="1" width="418" height="244" rx="22" fill="#f1f8f4"/>
      <path d="M210 74v132m-34 0h68" fill="none" stroke="#235e59" stroke-width="12" stroke-linecap="round"/>
      <path d="M210 89v107" stroke="#5a9890" stroke-width="4" stroke-linecap="round"/>
      <line class="scale-beam" x1="102" y1="${leftY}" x2="318" y2="${rightY}" stroke="#235e59" stroke-width="9" stroke-linecap="round"/>
      ${pan(102,leftY,boxes,left)}${pan(318,rightY,0,right)}
      <circle cx="210" cy="72" r="10" fill="#ffd675" stroke="#235e59" stroke-width="4"/>
      <text x="102" y="226" text-anchor="middle" fill="#235e59" font-size="15" font-weight="800">左のおさら</text>
      <text x="318" y="226" text-anchor="middle" fill="#235e59" font-size="15" font-weight="800">右のおさら</text>
    </svg><figcaption>${label}</figcaption>`;
}
