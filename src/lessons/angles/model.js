export function angleSum(sides) {
  if(!Number.isInteger(sides)||sides<3)throw new RangeError('A polygon needs at least three sides');
  return 180*(sides-2);
}
function makeProblem(type,sides,known){
  if(type==='regular'||type==='regular-sum'){
    const names={6:'六',8:'八',9:'九',10:'十',12:'十二'};
    const label='正'+names[sides]+'角形';
    const sum=type==='regular-sum';
    return {type,sides,known,question:label+(sum?'の内角の和は何度？':'の内角1つは何度？'),
      hint:sum?'頂点を1つ選び、対角線で三角形に分けてみよう。':'分けた三角形の数から内角の和を出して、同じ大きさの角に分けよう。'};
  }
  if(type==='isosceles')return {type,sides,known,question:'同じ長さの辺が2本。下の角のうち、1つは何度？',
    hint:'上の角を180°から引いてから、同じ大きさの2つの角に分けよう。'};
  if(type==='exterior')return {type,sides,known,question:'辺をのばした先の角は'+known[0]+'°。上の角は何度？',
    hint:'のばした辺と右下の内角で一直線。右下の内角を出してから、三角形の内角を考えよう。'};
  return {type,sides,known,question:(sides===4?'四角形':'三角形')+'の残りの角は何度？',
    hint:sides===4?'対角線で三角形に2つに分けると、内角の和が分かるよ。':'三角形の内角の和から、分かっている2つの角を引こう。'};
}
export const problems=Object.freeze([
  {type:'missing',sides:3,known:[48,72],question:'三角形の残りの角は何度？',hint:'3つの角を全部足すと180°。分かっている2つの角を足してから引こう。'},
  {type:'isosceles',sides:3,known:[40],question:'同じ長さの辺が2本。下の2つの角のうち、1つは何度？',hint:'下の2つの角は同じ大きさ。180°から上の角を引き、残りを2等分しよう。'},
  {type:'exterior',sides:3,known:[125,52],question:'辺をのばした先の角は125°。上の角は何度？',hint:'右下の内角と125°を合わせると一直線で180°。右下の内角を求めてから、三角形で考えよう。'},
  {type:'missing',sides:4,known:[82,94,103],question:'四角形の残りの角は何度？',hint:'対角線で三角形2つに分けられるね。4つの角の和から、分かっている角を引こう。'},
  {type:'regular',sides:5,known:[],question:'正五角形の内角1つは何度？',hint:'三角形3つ分が、5つの内角の和。「正」五角形なので5つの角は同じ大きさ。'},
  makeProblem("missing", 3, [45,65]),
  makeProblem("missing", 3, [34,86]),
  makeProblem("missing", 3, [90,27]),
  makeProblem("missing", 3, [112,31]),
  makeProblem("missing", 3, [43,58]),
  makeProblem("isosceles", 3, [34]),
  makeProblem("isosceles", 3, [58]),
  makeProblem("isosceles", 3, [76]),
  makeProblem("isosceles", 3, [104]),
  makeProblem("isosceles", 3, [26]),
  makeProblem("exterior", 3, [112,47]),
  makeProblem("exterior", 3, [138,54]),
  makeProblem("missing", 4, [72,108,91]),
  makeProblem("missing", 4, [96,74,116]),
  makeProblem("missing", 4, [119,64,83]),
  makeProblem("regular", 6, []),
  makeProblem("regular-sum", 8, []),
  makeProblem("regular", 9, []),
  makeProblem("regular-sum", 10, []),
  makeProblem("regular", 12, [])
]);
export function answer(p) {
  const sum=angleSum(p.sides), [a,b]=p.known;
  if(p.type==='isosceles')return (sum-a)/2;
  if(p.type==='exterior')return sum-(180-a)-b;
  if(p.type==='regular-sum')return sum;
  if(p.type==='regular')return sum/p.sides;
  return sum-p.known.reduce((x,y)=>x+y,0);
}
export function explanation(p){
  const sum=angleSum(p.sides),[a,b]=p.known,n=answer(p);
  if(p.type==='isosceles')return '(180 − '+a+') ÷ 2 = '+n+'°';
  if(p.type==='exterior')return '右下の内角は 180 − '+a+' = '+(180-a)+'°。上の角は 180 − '+(180-a)+' − '+b+' = '+n+'°。';
  if(p.type==='regular-sum')return '180 × '+(p.sides-2)+' = '+sum+'°';
  if(p.type==='regular')return '180 × '+(p.sides-2)+' = '+sum+'°。'+sum+' ÷ '+p.sides+' = '+n+'°。';
  return sum+' − ('+p.known.join(' + ')+') = '+n+'°';
}
