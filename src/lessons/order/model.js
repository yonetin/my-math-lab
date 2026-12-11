const weight={'+':1,'−':1,'×':2,'÷':2};
export const examples=Object.freeze([
  [2,'+',3,'×',4], [24,'÷',6,'×',2], ['(',2,'+',3,')','×',4]
]);
export const problems=Object.freeze([
  [7,'+',3,'×',4], [24,'÷',4,'×',2], [20,'−',8,'+',3],
  ['(',8,'+',4,')','÷',3], [18,'−','(',2,'+',3,'×',4,')']
]);
const compress=t=>{
  const a=[...t];
  for(let i=0;i<a.length-2;i++) if(a[i]==='('&&typeof a[i+1]==='number'&&a[i+2]===')'){a.splice(i,3,a[i+1]);i=-1;}
  return a;
};
export function options(tokens){
  let depth=0;const found=[];
  tokens.forEach((v,i)=>{
    if(v==='(')depth++;else if(v===')')depth--;else if(weight[v]&&typeof tokens[i-1]==='number'&&typeof tokens[i+1]==='number')
      found.push({i,priority:depth*3+weight[v],label:tokens.slice(i-1,i+2).join(' ')});
  });
  return found;
}
export function nextOp(tokens){
  return options(tokens).reduce((best,o)=>!best||o.priority>best.priority?o:best,null);
}
export function reduceAt(tokens,i){
  if(nextOp(tokens)?.i!==i) return null;
  const a=tokens[i-1],b=tokens[i+1],op=tokens[i];
  const value=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b;
  if(!Number.isSafeInteger(value)||value<0)throw Error('Unsupported exercise result');
  const result=[...tokens];result.splice(i-1,3,value);return compress(result);
}
export function solve(tokens){
  let t=tokens;
  while(t.length>1)t=reduceAt(t,nextOp(t).i);
  return t[0];
}
