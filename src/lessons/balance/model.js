export const equations=Object.freeze([[2,4,14],[4,3,27],[3,8,29],[5,0,45],[4,6,38]]);
export const example=[3,5,20];
export function answer([boxes,loose,right]){
  const n=(right-loose)/boxes;
  if(!Number.isSafeInteger(n)||n<0)throw Error('Bad balance exercise');
  return n;
}
