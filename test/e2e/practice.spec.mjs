import { animalCases, balanceCases, geometryCases, angleCases, orderCases, averageCases } from '../fixtures/answers.js';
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
];

const button = (page, name) => page.getByRole('button', { name, exact: true });
const field = (page, name) => page.getByRole('textbox', { name, exact: true });
const counter = (page, n, total) => page.getByText('問題 ' + n + ' / ' + total, { exact: true });
const submit = page => button(page, '答えをたしかめる').tap();

async function expectCompact(badge) {
  const shape = await badge.evaluate(el => {
    const banner = el.getBoundingClientRect();
    const panel = el.parentElement.getBoundingClientRect();
    return {
      ratio: banner.width / panel.width,
      centerOffset: Math.abs((banner.left + banner.right - panel.left - panel.right) / 2),
      noOverflow: document.documentElement.scrollWidth <= innerWidth,
    };
  });
  expect(shape.ratio).toBeLessThan(0.72);
  expect(shape.centerOffset).toBeLessThan(2);
  expect(shape.noOverflow).toBe(true);
}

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
  await expect(page.locator('.practice-body > div .feedback').first()).toContainText(/かけ算・わり算が先|かっこの中/);
  await expect(expression).toHaveText(initial);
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
    await expect(page.getByRole('progressbar',{name:'練習の進みぐあい'})).toBeVisible();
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
          await expect(page.getByText('できた！',{exact:true})).toBeHidden();
          await expect(page.getByText('PERFECT!',{exact:true})).toBeHidden();
        };
        await stays();
        await expect(page.getByRole('progressbar')).toHaveAttribute('value', String(i + 1));
        await solve(page, problem, stays);
        const celebration=page.locator('.answer-celebration');
        if(id==='tsurukame'&&i===0){
          await expect(celebration.getByText('できた！',{exact:true})).toBeVisible();
          await expect(celebration).toHaveCSS('animation-name','answer-celebration-pop');
          await expectCompact(celebration);
        }else await expect(celebration).toBeHidden();
        const victory = page.getByRole('region',{name:'大正解！'});
        if(id==='average'){
          await expect(victory.getByText('PERFECT!',{exact:true})).toBeVisible();
          await expect(victory.locator('.formula')).toContainText(' = ');
          if(i===0){
            await expect(victory.locator('img')).toBeVisible();
            await expect.poll(()=>victory.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
            expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
          }
        }else await expect(victory).toBeHidden();
        await expect(forward).toBeVisible();
        await forward.tap();
        await expect(celebration).toBeHidden();
        if (last) {
          await expect(page.getByRole('heading', { name: total + '問クリア！', exact: true })).toBeVisible();
          await page.getByRole('link',{name:'学習のきろくを見る',exact:true}).tap();
          const records=page.locator('.history-entry');
          await expect(records).toHaveCount(1);
          await expect(records.first()).toContainText(total+'問クリア');
        } else {
          await expect(counter(page, i + 2, total)).toBeVisible();
          await expect(next).toBeHidden();
          await expect(result).toBeHidden();
          await expect(page.getByText('できた！',{exact:true})).toBeHidden();
          await expect(page.getByText('PERFECT!',{exact:true})).toBeHidden();
        }
      });
    }
  });
}

test.describe('動きを減らす設定', () => {
  test.use({ reducedMotion: 'reduce', isMobile: false, viewport: {width:1060,height:820} });
  test('正解時の「できた！」は動かさずに表示する', async ({ page }) => {
    await page.goto('#tsurukame/practice');
    await enter(field(page,'つるは 何びき？'),4);
    await enter(field(page,'かめは 何びき？'),2);
    await submit(page);
    const badge=page.locator('.answer-celebration');
    await expect(badge.getByText('できた！',{exact:true})).toBeVisible();
    await expect(badge).toHaveCSS('animation-name','none');
    await expectCompact(badge);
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