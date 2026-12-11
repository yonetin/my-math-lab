const weight={'+':1,'−':1,'×':2,'÷':2};
export const examples=Object.freeze([
  [2,'+',3,'×',4], [24,'÷',6,'×',2], ['(',2,'+',3,')','×',4]
]);
export const problems=Object.freeze([
  [7,"+",3,"×",4],
  [24,"÷",4,"×",2],
  [20,"−",8,"+",3,"×",2],
  [36,"÷","(",2,"+",4,")","×",3,"−",5],
  ["(",36,"÷","(",2,"+",4,")","+",3,")","×",2,"−",4],
  [9,"+",4,"×",5],
  [7,"×",6,"−",11],
  [34,"−",9,"+",7],
  [42,"÷",7,"×",3],
  [16,"+",5,"×",6,"−",9],
  [48,"÷",6,"÷",2],
  [6,"×",8,"÷",4],
  [45,"−",12,"−",8],
  [56,"÷",8,"+",5,"×",4],
  [65,"−",18,"÷",3,"×",4],
  [60,"÷","(",7,"+",3,")","+",4,"×",5],
  [70,"−","(",9,"−",4,")","×",8,"+",2],
  ["(",14,"+",10,")","÷",6,"×",5],
  [52,"−","(",5,"+",3,")","×",4,"−",7],
  [8,"×","(",13,"−",9,")","+",24,"÷",6],
  ["(",48,"÷","(",8,"−",2,")","+",7,")","×",3,"−",5],
  [90,"−","(",5,"×","(",4,"+",3,")","+",6,")","+",12,"÷",4],
  ["(",72,"÷","(",11,"−",3,")","+",3,")","×",4,"−",16,"÷",2],
  [6,"×","(",20,"−","(",3,"×",4,")",")","+",27,"÷",9],
  ["(",100,"−","(",7,"+",5,")","×",4,")","÷",2,"+",6,"×",3]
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
