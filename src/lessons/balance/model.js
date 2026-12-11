export const equations=Object.freeze([
  [2,4,14],
  [4,3,27],
  [3,8,29],
  [5,0,45],
  [4,6,38],
  [2,0,8],
  [3,0,15],
  [4,0,24],
  [5,0,35],
  [2,3,15],
  [2,5,21],
  [3,6,30],
  [4,7,35],
  [5,9,49],
  [3,7,34],
  [2,11,37],
  [3,12,45],
  [4,13,61],
  [5,14,79],
  [2,17,53],
  [3,16,67],
  [4,17,89],
  [5,19,94],
  [2,27,75],
  [5,18,98]
]);
export const example=[3,5,20];
export function answer([boxes,loose,right]){
  const n=(right-loose)/boxes;
  if(!Number.isSafeInteger(n)||n<0)throw Error('Bad balance exercise');
  return n;
}
