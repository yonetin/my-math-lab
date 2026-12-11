export const triangles=Object.freeze([
  {base:8,height:3,offset:5}, {base:6,height:4,offset:2}, {base:9,height:4,offset:9},
  {base:10,height:3,offset:12}, {base:7,height:6,offset:-2}
]);
export function area({base,height}){return base*height/2;}
export function points({base,height,offset}){
  return {a:[0,0],b:[base,0],c:[offset,height],d:[base+offset,height]};
}
