const mixed=(whole,n,d)=>whole+'と '+n+'/'+d;
const fraction=(n,d)=>n+'/'+d;

// The order mirrors the 15 exercises: meaning, to improper, to mixed.
export const problems=Object.freeze([
  ['story',1,1,2,'ピザ','枚','半分のピザが1切れ'],
  ['story',2,1,4,'ケーキ','個','4等分したケーキが1切れ'],
  ['whole',3,2,5],
  ['part',2,3,4],
  ['story',1,3,5,'チョコ','枚','5等分したチョコが3かけ'],
  ['to-improper',1,1,2],
  ['to-improper',1,2,3],
  ['to-improper',2,1,3],
  ['to-improper',1,3,4],
  ['to-improper',2,2,5],
  ['to-mixed',5,2],
  ['to-mixed',7,3],
  ['to-mixed',9,4],
  ['to-mixed',13,5],
  ['to-mixed',13,4],
]);

export function problemInfo(row,i){
  const [kind,a,b,c,item,unit,pieces]=row;
  let prompt,hint,explanation,choices,correct;
  if(kind==='story'){
    prompt='まるごとの'+item+'が'+a+unit+'と、'+pieces+'。合わせて何'+unit+'？';
    correct=mixed(a,b,c);
    choices=[correct,mixed(a,b,c+1),mixed(a+1,b,c)];
    hint='まず「まるごと」を数えよう。次に、何等分したうちの何切れかを見よう。';
    explanation='まるごと'+a+unit+'。残りは'+c+'等分したうちの'+b+'つ分で '+fraction(b,c)+'。合わせて '+correct+unit+'。';
  }else if(kind==='whole'||kind==='part'){
    const whole=kind==='whole';
    prompt='「'+mixed(a,b,c)+'」の'+(whole?'まるごとの数':'分数の部分')+'は？';
    correct=whole?String(a):fraction(b,c);
    choices=whole?[correct,String(b),String(c)]:[correct,fraction(a,c),fraction(b,c+1)];
    hint=whole?'「と」の前にある数を見よう。':'「と」の後ろにある、何等分したうちの何つ分かを見よう。';
    explanation='「と」の前がまるごと '+a+'。「と」の後ろが '+c+'等分したうちの '+b+'つ分。答えは '+correct+'。';
  }else if(kind==='to-improper'){
    const wholeParts=a*c;
    prompt=mixed(a,b,c)+' を、分母が '+c+' の分数に直そう。';
    correct=fraction(wholeParts+b,c);
    choices=[correct,fraction(wholeParts+b+1,c),fraction(wholeParts,c)];
    hint='まるごと1つを '+c+'等分すると、'+c+'切れ。まるごとの分を全部切ってから、残りを足そう。';
    explanation='まるごと '+a+'つで '+a+' × '+c+' = '+wholeParts+'切れ。残り '+b+'切れを足すと '+(wholeParts+b)+'切れ。分母は '+c+' のまま。答えは '+correct+'。';
  }else{
    const whole=Math.floor(a/b),rest=a%b,used=whole*b;
    prompt=fraction(a,b)+' を帯分数に直そう。';
    correct=mixed(whole,rest,b);
    choices=[correct,mixed(whole,rest,b+1),mixed(whole-1,rest,b)];
    hint=b+'切れでまるごと1つ。'+a+'切れから、'+b+'切れずつのまとまりが何組できるか考えよう。';
    explanation=b+'切れのまとまりが '+whole+'組で '+used+'切れ。残りは '+a+' − '+used+' = '+rest+'切れ。まるごと '+whole+' と '+fraction(rest,b)+' で、'+correct+'。';
  }
  const shift=i%3;
  return {prompt,hint,explanation,correct,choices:choices.slice(shift).concat(choices.slice(0,shift))};
}
