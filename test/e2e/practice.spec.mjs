import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

// Test expectations are authored independently of the production answer functions.
const lessons = [
  ['tsurukame', [[4, 2], [4, 6], [9, 2], [2, 5], [7, 4]], solveAnimals],
  ['order', [
    { wrong: '7 + 3', steps: ['3 × 4', '7 + 12'], answer: 19 },
    { wrong: '4 × 2', steps: ['24 ÷ 4', '6 × 2'], answer: 12 },
    { wrong: '8 + 3', steps: ['20 − 8', '12 + 3'], answer: 15 },
    // This question has only one selectable operation at each step.
    { wrong: null, steps: ['8 + 4', '12 ÷ 3'], answer: 4 },
    { wrong: '2 + 3', steps: ['3 × 4', '2 + 12', '18 − 14'], answer: 4 },
  ], solveOrder],
  ['geometry', [
    ['答え（cm²）', 12], ['答え（cm²）', 20], ['答え（cm²）', 33],
    ['答え（cm）', 6], ['答え（cm）', 12],
  ], async (page, [label, answer], stays) => solveNumber(page, label, answer,
    label === '答え（cm）' ? '分かっている長さ' : '1枚分の面積', stays)],
  ['angles', [60, 70, 73, 81, 108], (page, answer, stays) =>
    solveNumber(page, '答え（度）', answer, '角の合計', stays)],
  ['balance', [[2, 4, 5], [4, 3, 6], [3, 8, 7], [5, 0, 9], [4, 6, 8]], solveBalance],
];

const button = (page, name) => page.getByRole('button', { name, exact: true });
const field = (page, name) => page.getByRole('textbox', { name, exact: true });
const counter = (page, n, total) => page.getByText('問題 ' + n + ' / ' + total, { exact: true });
const submit = page => button(page, '答えをたしかめる').tap();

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

async function solveAnimals(page, [cranes, turtles], stays) {
  const a = field(page, 'つるは 何びき？');
  const b = field(page, 'かめは 何びき？');
  const status = page.getByRole('status');
  await expect(page.getByRole('heading', { name: 'ぜんぶで' + (cranes + turtles) + 'ひき。足は' +
    (cranes * 2 + turtles * 4) + '本。つるとかめは何びきずつ？', exact: true })).toBeVisible();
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
  if (p.wrong !== null) {
    await button(page, p.wrong).tap();
    await expect(page.locator('.practice-body > div .feedback').first()).toContainText(/かけ算・わり算が先|かっこの中/);
    await expect(expression).toHaveText(initial);
    await stays();
  } else {
    await expect(page.locator('.practice-body .controls button')).toHaveCount(2); // operation and hint
    await stays();
  }
  for (const [index, step] of p.steps.entries()) {
    if (typeof step === 'string') {
      await button(page, step).tap();
      if (p.wrong === null && index < p.steps.length - 1) await stays();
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

for (const [id, questions, solve] of lessons) {
  test(id + '：全問で誤答から訂正し、最後まで進める', async ({ page }) => {
    test.setTimeout(75_000);
    await page.goto('#' + id + '/practice');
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
        };
        await stays();
        await solve(page, problem, stays);
        await expect(forward).toBeVisible();
        await forward.tap();
        if (last) {
          await expect(page.getByRole('heading', { name: total + '問クリア！', exact: true })).toBeVisible();
        } else {
          await expect(counter(page, i + 2, total)).toBeVisible();
          await expect(next).toBeHidden();
          await expect(result).toBeHidden();
        }
      });
    }
  });
}
