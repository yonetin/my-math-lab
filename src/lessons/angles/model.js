export function angleSum(sides) {
  if(!Number.isInteger(sides)||sides<3)throw new RangeError('A polygon needs at least three sides');
  return 180*(sides-2);
}
export const problems=Object.freeze([
  {type:'missing',sides:3,known:[48,72],question:'三角形の残りの角は何度？',hint:'3つの角を全部足すと180°。分かっている2つの角を足してから引こう。'},
  {type:'isosceles',sides:3,known:[40],question:'同じ長さの辺が2本。下の2つの角のうち、1つは何度？',hint:'下の2つの角は同じ大きさ。180°から上の角を引き、残りを2等分しよう。'},
  {type:'exterior',sides:3,known:[125,52],question:'辺をのばした先の角は125°。上の角は何度？',hint:'右下の内角と125°を合わせると一直線で180°。右下の内角を求めてから、三角形で考えよう。'},
  {type:'missing',sides:4,known:[82,94,103],question:'四角形の残りの角は何度？',hint:'対角線で三角形2つに分けられるね。4つの角の和から、分かっている角を引こう。'},
  {type:'regular',sides:5,known:[],question:'正五角形の内角1つは何度？',hint:'三角形3つ分が、5つの内角の和。「正」五角形なので5つの角は同じ大きさ。'}
]);
export function answer(p) {
  const sum=angleSum(p.sides), [a,b]=p.known;
  if(p.type==='isosceles')return (sum-a)/2;
  if(p.type==='exterior')return sum-(180-a)-b;
  if(p.type==='regular')return sum/p.sides;
  return sum-p.known.reduce((x,y)=>x+y,0);
}
export function explanation(p){
  const sum=angleSum(p.sides),[a,b]=p.known,n=answer(p);
  if(p.type==='isosceles')return '(180 − '+a+') ÷ 2 = '+n+'°';
  if(p.type==='exterior')return '右下の内角は 180 − '+a+' = '+(180-a)+'°。上の角は 180 − '+(180-a)+' − '+b+' = '+n+'°。';
  if(p.type==='regular')return '180 × '+(p.sides-2)+' = '+sum+'°。'+sum+' ÷ '+p.sides+' = '+n+'°。';
  return sum+' − ('+p.known.join(' + ')+') = '+n+'°';
}
