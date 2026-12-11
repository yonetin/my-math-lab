export const triangles=Object.freeze([
  {base:8,height:3,offset:5,type:'area'},
  {base:10,height:4,offset:3,type:'split-base',parts:[3,7]},
  {base:11,height:6,offset:13,type:'area'},
  {base:8,height:6,offset:3,type:'height'},
  {base:12,height:5,offset:-2,type:'base'}
]);
export function area({base,height}){return base*height/2;}
export function answer(p){return p.type==='height'?p.height:p.type==='base'?p.base:area(p);}
export function points({base,height,offset}){
  return {a:[0,0],b:[base,0],c:[offset,height],d:[base+offset,height]};
}
