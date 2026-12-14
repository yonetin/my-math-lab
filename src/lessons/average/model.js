const mean=(values,story,unit)=>({kind:'mean',values,story,unit});
const total=(average,count,story,unit)=>({kind:'total',average,count,story,unit});
const missing=(average,values,story,unit)=>({kind:'missing',average,values,story,unit});
const combined=(groups,story,unit)=>({kind:'combined',groups,story,unit});
const sum=values=>values.reduce((a,b)=>a+b,0);

export const problems=Object.freeze([
  mean([4,8],'2人が拾ったどんぐり','こ'),
  mean([3,6,9],'3人が取ったカード','まい'),
  mean([7,7,7],'3日間に読んだ本のページ数','ページ'),
  mean([8,4,3],'3人が集めたシール','まい'),
  mean([2,10,4,8],'4日間に解いた問題','問'),
  mean([12,18,15],'3日間に歩いた時間','分'),
  mean([0,4,5,7],'4日間に読んだ本のページ数','ページ'),
  mean([16,9,12,15],'4人が集めた木の実','こ'),
  mean([23,17,25,21,14],'5日間に練習した時間','分'),
  mean([6,7],'2日間に読んだ本のページ数','ページ'),
  total(9,3,'3人が集めたシール','まい'),
  total(14,4,'4日間に解いた問題','問'),
  total(18,5,'5日間に歩いた時間','分'),
  total(22,6,'6日間に読んだ本のページ数','ページ'),
  total(7,8,'8人が拾ったどんぐり','こ'),
  missing(10,[8,9],'3人が取ったカード','まい'),
  missing(15,[14,16,13],'4日間に読んだ本のページ数','ページ'),
  missing(24,[18,27,22,29],'5日間に練習した時間','分'),
  missing(12,[0,14,16,18],'5日間に解いた問題','問'),
  missing(28,[30,24,27,29,25],'6日間に歩いた時間','分'),
  combined([[2,8],[3,13]],'A班・B班が拾ったどんぐり','こ'),
  combined([[3,12],[2,15]],'午前と午後に計った時間','秒'),
  combined([[2,5],[4,8]],'A班・B班が集めたカード','まい'),
  combined([[2,9],[2,12]],'A班・B班が解いた問題','問'),
  combined([[3,12],[5,20]],'A班・B班が練習した時間','分'),
]);

export const hintFor={
  mean:'ぜんぶ足して、何日分・何人分あるか数えて割ろう。0の日も、1日分だよ。',
  total:'平均とデータの数をかけよう。平均は1日分・1人分だから、その分を全員・全日ぶん集めると合計になるよ。',
  missing:'平均 × データの数で合計を出そう。この数には、まだ分からない1つも入るよ。合計から、分かっている分を引いてね。',
  combined:'AとBの平均を足して2で割ると、人数が違うときは合わないよ。それぞれ「平均 × 人数（記録の数）」でグループの合計に戻し、全員分の合計を全員の数で割ろう。',
};

export function answer(p){
  if(p.kind==='mean')return sum(p.values)/p.values.length;
  if(p.kind==='total')return p.average*p.count;
  if(p.kind==='missing')return p.average*(p.values.length+1)-sum(p.values);
  if(p.kind==='combined')return sum(p.groups.map(([n,a])=>n*a))/sum(p.groups.map(([n])=>n));
  throw new TypeError('Unknown average problem');
}

export function explain(p){
  const end=' = '+answer(p)+' '+p.unit;
  if(p.kind==='mean')return '（'+p.values.join(' + ')+'）÷ '+p.values.length+end;
  if(p.kind==='total')return p.average+' × '+p.count+end;
  if(p.kind==='missing')return p.average+' × '+(p.values.length+1)+' − （'+p.values.join(' + ')+'）'+end;
  const terms=p.groups.map(([n,a])=>a+' × '+n);
  return '（'+terms.join(' + ')+'）÷ （'+p.groups.map(([n])=>n).join(' + ')+'）'+end;
}

export function levelOne(values){
  const next=[...values];
  const high=values.indexOf(Math.max(...values)), low=values.indexOf(Math.min(...values));
  if(values[high]-values[low]>1){next[high]--;next[low]++;}
  return next;
}
