export const triangles=Object.freeze([
  {"base":8,"height":3,"offset":5,"type":"area"},
  {"base":10,"height":4,"offset":3,"type":"split-base","parts":[3,7]},
  {"base":11,"height":6,"offset":13,"type":"area"},
  {"base":8,"height":6,"offset":3,"type":"height"},
  {"base":12,"height":5,"offset":-2,"type":"base"},
  {"base":6,"height":4,"offset":2,"type":"area"},
  {"base":9,"height":4,"offset":4,"type":"area"},
  {"base":10,"height":5,"offset":6,"type":"area"},
  {"base":12,"height":6,"offset":7,"type":"area"},
  {"base":14,"height":7,"offset":4,"type":"area"},
  {"base":8,"height":5,"offset":3,"type":"split-base","parts":[2,6]},
  {"base":12,"height":7,"offset":7,"type":"split-base","parts":[5,7]},
  {"base":14,"height":6,"offset":8,"type":"split-base","parts":[6,8]},
  {"base":15,"height":8,"offset":7,"type":"split-base","parts":[4,11]},
  {"base":18,"height":5,"offset":9,"type":"split-base","parts":[7,11]},
  {"base":8,"height":7,"offset":-3,"type":"area"},
  {"base":10,"height":9,"offset":13,"type":"area"},
  {"base":14,"height":5,"offset":-4,"type":"area"},
  {"base":16,"height":7,"offset":21,"type":"area"},
  {"base":9,"height":8,"offset":14,"type":"area"},
  {"base":14,"height":9,"offset":-3,"type":"height"},
  {"base":16,"height":7,"offset":20,"type":"base"},
  {"base":18,"height":11,"offset":22,"type":"height"},
  {"base":15,"height":12,"offset":-4,"type":"base"},
  {"base":22,"height":13,"offset":-5,"type":"height"}
]);
export function area({base,height}){return base*height/2;}
export function answer(p){return p.type==='height'?p.height:p.type==='base'?p.base:area(p);}
export function points({base,height,offset}){
  return {a:[0,0],b:[base,0],c:[offset,height],d:[base+offset,height]};
}
