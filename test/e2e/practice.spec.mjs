import { animalCases, balanceCases, geometryCases, angleCases, orderCases, averageCases, fractionCases } from '../fixtures/answers.js';
import { test, expect } from '@playwright/test';

test.describe.configure({mode:'parallel'});

test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

// Test expectations are authored independently of the production answer functions.
const lessons = [
  ['tsurukame', animalCases, solveAnimals],
  ['order', orderCases, solveOrder],
  ['geometry', geometryCases, async (page, [label, value], stays) =>
    solveNumber(page, label, value, label==='答え（cm）'?'分かっている長さ':'1枚分の面積', stays)],
  ['angles', angleCases, (page, value, stays) =>
    solveNumber(page, '答え（度）', value, '角の合計', stays)],
  ['balance', balanceCases, solveBalance],
  ['average', averageCases, (page, [unit,value], stays) =>
    solveNumber(page, '答え（'+unit+'）', value, /ぜんぶ足して|平均とデータ|平均 × データ|グループの合計/, stays)],
  ['fractions', fractionCases, solveFraction],
];

const button = (page, name) => page.getByRole('button', { name, exact: true });
const field = (page, name) => page.getByRole('textbox', { name, exact: true });
const counter = (page, n, total) => page.getByText('問題 ' + n + ' / ' + total, { exact: true });
const submit = page => button(page, '答えをたしかめる').tap();

test('つまずき別ヒント：答えを入力する前に手順を示す', async({page})=>{
  const cases=[
    ['order',5,'ヒント',/一番内側/],
    ['geometry',1,'ヒントを見る',/底辺（またはその延長）と直角/],
    ['angles',5,'ヒントを見る',/点線の本数ではなく/],
    ['average',21,'ヒントを見る',/人数が違うときは合わない/],
  ];
  for(const [id,n,caption,cue] of cases){
    await page.goto('#'+id+'/practice/'+n);
    const hint=button(page,caption);
    if(id!=='order'){
      const confirm=button(page,'答えをたしかめる');
      expect((await hint.boundingBox()).y).toBeGreaterThan((await confirm.boundingBox()).y);
    }
    await hint.tap();
    await expect(page.locator('.practice-body')).toContainText(cue);
    await expect(counter(page,n,25)).toBeVisible();
  }
  await page.goto('#balance/practice/1');
  await expect(page.locator('.practice-body')).toContainText('箱に入っていないおもりに注目');
  await button(page,'左だけから 4こ取る').tap();
  await expect(page.locator('.practice-body')).toContainText('右からも同じ数');
  await expect(counter(page,1,25)).toBeVisible();
  await page.goto('#tsurukame/learn');
  await expect(page.locator('main')).toContainText('足の数だけを比べよう');
});

async function enter(input, value) {
  await input.tap();
  await input.fill('');
  await input.pressSequentially(String(value));
}

async function solveNumber(page, label, answer, wrongFeedback, stays) {
  const input = field(page, label);
  const status = page.locator('form').getByRole('status');
  await expect(input).toHaveValue('');
  await enter(input, answer + 1);
  await submit(page);
  await expect(status).toContainText(wrongFeedback);
  await stays();
  await enter(input, answer);
  await submit(page);
  await expect(status).toContainText('ぴったり');
}

async function solveAnimals(page, problem, stays) {
  const [cranes, turtles, mode] = problem;
  const a = field(page, 'つるは 何びき？');
  const b = field(page, 'かめは 何びき？');
  const status = page.getByRole('status');
  const count = cranes + turtles;
  const clue = mode === 'extra' ? '足は、ぜんぶつるの場合より' + (2 * turtles) + '本多い。'
    : mode === 'less' ? '足は、ぜんぶかめの場合より' + (2 * cranes) + '本少ない。'
    : '足は' + (cranes * 2 + turtles * 4) + '本。';
  await expect(page.getByRole('heading', { name: 'ぜんぶで' + count + 'ひき。' + clue +
    'つるとかめは何びきずつ？', exact: true })).toBeVisible();
  if(mode==='less'){
    await button(page,'ぜんぶかめの絵を見る').tap();
    await expect(page.getByRole('list',{name:'つる0ひき、かめ'+count+'ひき',exact:true})).toBeVisible();
    await button(page,'絵をとじる').tap();
  }
  await expect(a).toHaveValue('');
  await expect(b).toHaveValue('');
  await enter(a, cranes + 1);
  await enter(b, turtles - 1);
  await submit(page);
  await expect(status).toContainText('足が2本足りない');
  await stays();
  await enter(a, cranes);
  await enter(b, turtles);
  await submit(page);
  await expect(status).toContainText('両方ぴったり');
}

async function solveOrder(page, p, stays) {
  const expression = page.locator('.math-expression');
  const initial = await expression.innerText();
  await button(page, p.wrong).tap();
  await expect(page.locator('.practice-body > div .feedback').first()).toContainText(/かけ算・わり算が先|かっこの中|たし算・ひき算だけなら、左から/);
  await expect(expression).toHaveText(initial);
  await button(page,'ヒント').tap();
  await expect(page.locator('.math-expression')).toHaveText(initial);
  await expect(page.locator('.practice-body > div .feedback').first()).not.toContainText('次は「');
  await stays();
  for (const [index, step] of p.steps.entries()) {
    if (typeof step === 'string') {
      await button(page, step).tap();
    } else {
      const [op, result] = step;
      await button(page, op).tap();
      const input = field(page, op + ' はいくつ？');
      if (index === 0) {
        await enter(input, result + 1);
        await submit(page);
        await expect(page.locator('form').getByRole('status')).toContainText('もう一度計算');
        await expect(expression).toHaveText(initial);
        await stays();
      }
      await enter(input, result);
      await submit(page);
    }
  }
  await expect(expression).toHaveText(String(p.answer));
}

async function solveBalance(page, [boxes, loose, answer], stays) {
  const diagram = page.getByRole('img', { name: /^てんびん：/ });
  const correct = async (wrong, right) => {
    await expect(diagram).toHaveAccessibleName(/つり合っている/);
    await button(page, wrong).tap();
    await expect(diagram).toHaveAccessibleName(/右が重い/);
    await stays();
    await button(page, right).tap();
    await expect(diagram).toHaveAccessibleName(/つり合っている/);
  };
  if (loose) await correct('左だけから ' + loose + 'こ取る', '両方から ' + loose + 'こ取る');
  await correct('左だけを ' + boxes + 'つに分ける', '両方を ' + boxes + 'つに分ける');
  await solveNumber(page, '箱1つの中は 何こ？', answer, '組に分けてみよう', stays);
}

async function solveFraction(page,value,stays){
  const choices=page.getByRole('group',{name:'答えの選択肢'});
  const note=page.locator('.practice-body > p.feedback');
  const hint=button(page,'ヒントを見る');
  const answer=choices.getByRole('button',{name:value,exact:true});
  const other=choices.getByRole('button').filter({hasNotText:new RegExp('^'+value+'$')}).first();
  await expect(note).toBeEmpty();
  await other.tap();
  await expect(note).not.toBeEmpty();
  await expect(note).not.toContainText('ぴったり');
  await stays();
  await answer.tap();
  await expect(note).toHaveText('ぴったり！ '+value);
  await expect(hint).toBeHidden();
  await expect(page.locator('.fraction-explanation')).toContainText(value);
}

test('幅320px：帯分数の見本→15問の一覧、ヒントと解説の表示順',async({page})=>{
  await page.setViewportSize({width:320,height:667});
  await page.goto('#');
  const card=page.getByRole('link').filter({has:page.getByRole('heading',{name:'帯分数',exact:true})});
  await expect(card).toContainText('0/15問');
  await card.tap();
  await page.getByRole('link',{name:'いっしょに解く →',exact:true}).tap();
  await expect(page.getByRole('heading',{name:'1と 1/2 を見てみよう',exact:true})).toBeVisible();
  await button(page,'次の見本へ →').tap();
  await expect(page.getByRole('heading',{name:'半分が何切れある？',exact:true})).toBeVisible();
  await button(page,'次の見本へ →').tap();
  await expect(page.getByRole('heading',{name:'3/2 を帯分数に戻そう',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'じぶんで挑戦する →',exact:true}).tap();
  await expect(counter(page,1,15)).toBeVisible();
  await page.getByRole('link',{name:'問題を選ぶ',exact:true}).tap();
  await expect(page.getByRole('navigation',{name:'問題一覧'}).getByRole('link')).toHaveCount(15);
  await page.getByRole('link',{name:'第10問 未クリア',exact:true}).tap();
  const choices=page.getByRole('group',{name:'答えの選択肢'});
  const hint=button(page,'ヒントを見る');
  const note=page.locator('.practice-body > p.feedback');
  const detail=page.locator('.fraction-explanation');
  const box=await choices.boundingBox();
  expect((await hint.boundingBox()).y).toBeGreaterThanOrEqual(box.y+box.height-.5);
  await expect(note).toBeEmpty();
  await expect(detail).toBeHidden();
  await hint.tap();
  await expect(note).toContainText('5等分');
  const hb=await hint.boundingBox();
  expect((await note.boundingBox()).y).toBeGreaterThanOrEqual(hb.y+hb.height-.5);
  await expect(detail).toBeHidden();
  await choices.getByRole('button',{name:'12/5',exact:true}).tap();
  await expect(detail).toContainText('10切れ');
  await button(page,'次の問題へ →').tap();
  await expect(counter(page,11,15)).toBeVisible();
  await expect(note).toBeEmpty();
  await expect(detail).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('単元一覧とE2Eの対象が一致する', async ({ page }) => {
  await page.goto('#');
  const cards = page.getByRole('region', { name: '単元一覧' }).getByRole('link');
  await expect(cards).toHaveCount(lessons.length);
  for (const [i, [id]] of lessons.entries()) await expect(cards.nth(i)).toHaveAttribute('href', '#' + id);
});

test('トップから鶴亀算の見本を経て練習に入れる', async ({ page }) => {
  await page.goto('#');
  await page.getByRole('link').filter({has:page.getByRole('heading',{name:'つるかめ算',exact:true})}).tap();
  await page.getByRole('link',{name:'いっしょに解く →',exact:true}).tap();
  await button(page,'ぜんぶつるにする').tap();
  await button(page,'入れ替えを試す').tap();
  for(let i=0;i<3;i++)await button(page,'つる1ぴきを かめに かえる').tap();
  await button(page,'式でたしかめる').tap();
  await page.getByRole('link',{name:'じぶんで挑戦する →',exact:true}).tap();
  await expect(counter(page,1,25)).toBeVisible();
});

for (const [id, questions, solve] of lessons) {
  test(id + '：全問で誤答から訂正し、最後まで進める', async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto('#' + id + '/practice');
    await expect(page.getByRole('progressbar',{name:'問題の位置'})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const total = questions.length;
    for (const [i, problem] of questions.entries()) {
      await test.step('問題 ' + (i + 1) + ' / ' + total, async () => {
        const last = i + 1 === total;
        const forward = button(page, last ? '結果を見る →' : '次の問題へ →');
        const next = button(page, '次の問題へ →');
        const result = button(page, '結果を見る →');
        const stays = async () => {
          await expect(counter(page, i + 1, total)).toBeVisible();
          await expect(next).toBeHidden();
          await expect(result).toBeHidden();
          await expect(page.getByText('PERFECT!',{exact:true})).toBeHidden();
        };
        await stays();
        await expect(page.getByRole('progressbar')).toHaveAttribute('value', String(i + 1));
        await solve(page, problem, stays);
        const victory = page.getByRole('region',{name:'大正解！'});
        await expect(victory).toHaveCount(1);
        await expect(victory.getByText('PERFECT!',{exact:true})).toBeVisible();
        if(id==='average')await expect(victory.locator('.formula')).toContainText(' = ');
        if(i===0){
          const mascot=victory.locator('img');
          await expect(mascot).toBeVisible();
          await expect(mascot).toHaveCSS('animation-name','average-spring');
          await expect.poll(()=>mascot.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
          expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
        }
        await expect(forward).toBeVisible();
        await forward.tap();
        await expect(victory).toBeHidden();
        if (last) {
          await expect(page.getByRole('heading', { name: total + '問クリア！', exact: true })).toBeVisible();
          await expect(page.locator('main')).not.toContainText('最初の答えで正解');
          await page.getByRole('link',{name:'学習のきろくを見る',exact:true}).tap();
          const records=page.locator('.history-entry');
          await expect(records).toHaveCount(1);
          await expect(records.first()).toContainText(total+'問クリア');
        } else {
          await expect(counter(page, i + 2, total)).toBeVisible();
          await expect(next).toBeHidden();
          await expect(result).toBeHidden();
          await expect(page.getByText('PERFECT!',{exact:true})).toBeHidden();
        }
      });
    }
  });
}

test.describe('動きを減らす設定', () => {
  test.use({ reducedMotion: 'reduce', isMobile: false, viewport: {width:1060,height:820} });
  test('つるかめ算でもPERFECTを動かさずに表示する', async ({ page }) => {
    await page.goto('#tsurukame/practice');
    await enter(field(page,'つるは 何びき？'),4);
    await enter(field(page,'かめは 何びき？'),2);
    await submit(page);
    const victory=page.getByRole('region',{name:'大正解！'});
    await expect(victory.getByText('PERFECT!',{exact:true})).toBeVisible();
    await expect(victory.locator('.average-victory__mascot')).toHaveCSS('animation-name','none');
    await expect(victory.locator('.average-victory__confetti i').first()).toHaveCSS('animation-name','none');
    await expect(button(page,'次の問題へ →')).toBeVisible();
  });
});

test('平均：トップから見本でおはじきをならし、練習へ', async ({ page }) => {
  await page.goto('#');
  await page.getByRole('link').filter({has:page.getByRole('heading',{name:'平均',exact:true})}).tap();
  await page.getByRole('link',{name:'いっしょに解く →',exact:true}).tap();
  const visual=page.getByRole('img',{name:/お皿のおはじき/});
  await expect(visual).toHaveAccessibleName(/2こ、4こ、9こ/);
  const move=button(page,'多いお皿から少ないお皿へ1こ移す');
  for(const values of ['3こ、4こ、8こ','4こ、4こ、7こ','5こ、4こ、6こ','5こ、5こ、5こ']){
    await move.tap();
    await expect(visual).toHaveAccessibleName('お皿のおはじき：'+values);
  }
  await expect(page.getByRole('status')).toContainText('15 ÷ 3 = 5');
  await page.getByRole('link',{name:'じぶんで挑戦する →',exact:true}).tap();
  await expect(counter(page,1,25)).toBeVisible();
});
test('平均：幅320の動きを減らす設定でもPERFECTと式を表示', async ({ page }) => {
  await page.setViewportSize({width:320,height:667});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('#average/practice');
  await enter(field(page,'答え（こ）'),6);
  await submit(page);
  const victory=page.getByRole('region',{name:'大正解！'});
  await expect(victory.getByText('PERFECT!',{exact:true})).toBeVisible();
  await expect(victory.locator('.formula')).toHaveText('（4 + 8）÷ 2 = 6 こ');
  await expect(victory.locator('.average-victory__mascot')).toHaveCSS('animation-name','none');
  await expect(victory.locator('.average-victory__confetti i').first()).toHaveCSS('animation-name','none');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await button(page,'次の問題へ →').tap();
  await expect(victory).toBeHidden();
});
for (const [id, questions, solve] of lessons) {
  if(questions.length<25)continue;
  test(id + '：15問目から始めても、クリアは別に数える', async ({ page, browser }) => {
    if(id==='average')await page.setViewportSize({width:320,height:667});
    const choose = page.getByRole('link',{name:'問題を選ぶ',exact:true});
    const q = (n, status='未クリア') => page.getByRole('link',{name:`第${n}問 ${status}`,exact:true});
    const cleared = count => page.getByText(`クリア：${count}/25問`,{exact:true});
    await page.goto('#'+id);
    await expect(cleared(0)).toBeVisible();
    await choose.tap();
    await expect(page.getByRole('navigation',{name:'問題一覧'}).getByRole('link')).toHaveCount(25);
    await expect(page.getByRole('heading',{name:'標準（11〜15問）',exact:true})).toBeVisible();
    await expect(q(15)).toHaveCSS('display','grid');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await q(15).tap();
    await expect(counter(page,15,25)).toBeVisible();
    const stillZero = async () => {
      await expect(cleared(0)).toBeVisible();
      await expect(button(page,'次の問題へ →')).toBeHidden();
      await expect(page.getByText('PERFECT!',{exact:true})).toBeHidden();
    };
    await solve(page,questions[14],stillZero);
    await expect(cleared(1)).toBeVisible();
    await button(page,'次の問題へ →').tap();
    await expect(counter(page,16,25)).toBeVisible();
    await page.reload();
    await expect(counter(page,16,25)).toBeVisible();
    await page.goto('#');
    const resume = page.getByRole('link',{name:/^つづきから：.+ 第16問$/});
    await expect(resume).toBeVisible();
    await resume.tap();
    await expect(counter(page,16,25)).toBeVisible();
    await choose.tap();
    await expect(q(1)).toBeVisible();
    await expect(q(14)).toBeVisible();
    await expect(q(16)).toBeVisible();
    await expect(page.getByRole('link',{name:/^第\d+問 クリア済み$/})).toHaveCount(1);
    await q(15,'クリア済み').tap();
    await solve(page,questions[14],async()=>{await expect(cleared(1)).toBeVisible();});
    await expect(cleared(1)).toBeVisible();
    const other = id==='average'?'order':'average';
    await page.goto('#'+other);
    await expect(cleared(0)).toBeVisible();
    const fresh = await browser.newContext();
    try {
      const freshPage = await fresh.newPage();
      await freshPage.goto(new URL('#'+id,page.url()).href);
      await expect(freshPage.getByText('クリア：0/25問',{exact:true})).toBeVisible();
      await expect(freshPage.getByRole('link',{name:/つづきから/})).toBeHidden();
    } finally { await fresh.close(); }
  });
}

test('25問目だけ解いても全問クリアや完走履歴にはならない', async ({page})=>{
  await page.goto('#average/practice/25');
  await expect(counter(page,25,25)).toBeVisible();
  await solveNumber(page,'答え（'+averageCases[24][0]+'）',averageCases[24][1],
    /ぜんぶ足して|平均とデータ|平均 × データ|グループの合計/,async()=>{});
  await button(page,'結果を見る →').tap();
  await expect(page.getByRole('heading',{name:'1問クリア！',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'25問クリア！',exact:true})).toBeHidden();
  await page.goto('#history');
  await expect(page.locator('.history-entry')).toHaveCount(0);
  await page.goto('#average/practice/999');
  await expect(counter(page,1,25)).toBeVisible();
});

test('効果音は初期オフ。オンなら全7単元の正解だけで二音鳴り、設定が残る',async({page})=>{
  await page.setViewportSize({width:320,height:667});
  await page.addInitScript(()=>{
    globalThis.__soundNotes=[];
    class SoundContext {
      state='suspended';currentTime=1;destination={};
      resume(){this.state='running';return Promise.resolve();}
      createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
      createOscillator(){
        return {frequency:{value:0},connect(){},disconnect(){},start(at){
          globalThis.__soundNotes.push({frequency:this.frequency.value, at:Math.round(at*1000)});
        },stop(){}};
      }
    }
    globalThis.AudioContext=SoundContext;
  });
  const toggle=page.getByRole('button',{name:'効果音',exact:true});
  const notes=()=>page.evaluate(()=>globalThis.__soundNotes);
  await page.goto('#average/practice');
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  const [unit,value]=averageCases[0];
  await enter(field(page,'答え（'+unit+'）'),value);await submit(page);
  await expect(page.getByText('PERFECT!',{exact:true})).toBeVisible();
  expect(await notes()).toEqual([]);
  await toggle.tap();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  for(const [i,[id,questions,solve]] of lessons.entries()){
    await page.goto('#'+id+'/practice/1');
    await solve(page,questions[0],async()=>{expect(await notes()).toHaveLength(2*i);});
    await expect.poll(notes).toHaveLength(2*(i+1));
    const cue=(await notes()).slice(-2);
    expect(cue).toEqual([{frequency:784,at:1008},{frequency:1046.5,at:1066}]);
    await expect(page.getByText('PERFECT!',{exact:true})).toBeVisible();
  }
  await toggle.tap();
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  await page.goto('#average/practice/1');
  await enter(field(page,'答え（'+unit+'）'),value);await submit(page);
  await expect(page.getByText('PERFECT!',{exact:true})).toBeVisible();
  expect(await notes()).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('実ブラウザの音声エンジンで短い波形を合成できる',async({page})=>{
  await page.goto('#');
  const peaks=await page.evaluate(async()=>{
    const {scheduleCorrectChime}=await import(new URL('./src/app/sound.js',location.href).href);
    const rate=48000;
    const context=new OfflineAudioContext(1,rate/2,rate);
    scheduleCorrectChime(context);
    const samples=(await context.startRendering()).getChannelData(0);
    const peak=(from,to)=>samples.slice(Math.floor(from*rate),Math.floor(to*rate)).reduce((p,v)=>Math.max(p,Math.abs(v)),0);
    return {first:peak(.016,.050),second:peak(.070,.100),silentAfter:peak(.25,.49),overall:peak(0,.49)};
  });
  expect(peaks.first).toBeGreaterThan(.025);
  expect(peaks.second).toBeGreaterThan(.025);
  expect(peaks.overall).toBeLessThan(.15);
  expect(peaks.silentAfter).toBe(0);
});

test('メダル棚：旧形式の完走履歴を残し、1年版のキーは読み込まない',async({page:p})=>{
  await p.setViewportSize({width:320,height:667});
  await p.goto('#history');
  await expect(p.getByText('メダル 0 / 7',{exact:true})).toBeVisible();
  const old=[
    {id:'average',total:25,firstTry:4,at:'2024-01-03T10:15:00Z'},
    {id:'tsurukame',total:25,firstTry:9,at:'2024-01-02T10:15:00Z'},
    {id:'average',total:25,firstTry:11,at:'2024-01-01T10:15:00Z'},
  ];
  await p.evaluate(rows=>{
    localStorage.setItem('my-math-lab.practice.v1',JSON.stringify(rows));
    localStorage.setItem('my-math-lab-grade1.practice.v1',JSON.stringify([{...rows[0],id:'order'}]));
    localStorage.setItem('my-math-lab.progress.v1',JSON.stringify({recent:'order',units:{order:{next:null,cleared:Array.from({length:25},(_,i)=>i+1)},balance:{next:2,cleared:[1]}}}));
  },old);
  await p.reload();
  await expect(p.getByText('メダル 3 / 7',{exact:true})).toBeVisible();
  await expect(p.locator('.medal-card.is-earned h3')).toHaveText(['つるかめ算','計算の順番','平均']);
  await expect(p.locator('.history-entry strong')).toHaveText(['平均','つるかめ算','平均']);
  await expect(p.locator('.history-entry time').first()).toHaveAttribute('datetime',old[0].at);
  await expect(p.locator('main')).not.toContainText('最初の答えで正解');
  await expect.poll(()=>p.locator('.medal-hero img').evaluate(i=>i.naturalWidth)).toBeGreaterThan(0);
  expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await p.evaluate(()=>JSON.parse(localStorage.getItem('my-math-lab.practice.v1')))).toEqual(old);
});

test('数字キーで小数を訂正して次問へ進める', async({page})=>{
  await page.setViewportSize({width:320,height:667});
  await page.goto('#average/practice/10');
  const pad=page.getByRole('group',{name:'数字キー'});
  const key=n=>pad.getByRole('button',{name:n,exact:true});
  const input=field(page,'答え（ページ）');
  await expect(input).toHaveAttribute('inputmode','none');
  const one=await key('1').boundingBox(), erase=await key('1文字けす').boundingBox();
  expect(erase.y).toBeCloseTo(one.y,0);
  expect(one.height).toBeGreaterThanOrEqual(44);
  expect(one.width).toBeGreaterThanOrEqual(44);
  expect((await pad.boundingBox()).height).toBeLessThan(150);
  await key('6').tap();await key('小数点').tap();await key('小数点').tap();await key('4').tap();
  await expect(input).toHaveValue('6.4');
  await submit(page);
  await expect(counter(page,10,25)).toBeVisible();
  await key('1文字けす').tap();await key('5').tap();
  await expect(input).toHaveValue('6.5');
  await submit(page);
  await expect(pad).toBeHidden();
  await button(page,'次の問題へ →').tap();
  await expect(counter(page,11,25)).toBeVisible();
  await expect(field(page,'答え（まい）')).toHaveValue('');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('鶴亀算の数字キーは2つの欄の入力先を切り替えられる', async({page})=>{
  await page.goto('#tsurukame/practice/1');
  const pad=page.getByRole('group',{name:'数字キー'});
  const key=n=>pad.getByRole('button',{name:n,exact:true});
  const crane=field(page,'つるは 何びき？'),turtle=field(page,'かめは 何びき？');
  await expect(pad).toContainText('入力先：つる');
  await expect(key('小数点')).toHaveCount(0);
  await key('4').tap();
  await turtle.tap();
  await expect(pad).toContainText('入力先：かめ');
  await key('2').tap();
  await expect(crane).toHaveValue('4');await expect(turtle).toHaveValue('2');
  await submit(page);
  await expect(pad).toBeHidden();
  await expect(page.getByRole('status')).toContainText('両方ぴったり');
});
