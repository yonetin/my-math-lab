import { historyView } from './history.js';

export function element(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content !== undefined) el.textContent = content;
  return el;
}
export function link(text, href, className = '') {
  const a = element('a', className, text);
  a.href = href;
  return a;
}
export function action(text, fn, className = 'btn') {
  const b = element('button', className, text);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}
export function titleBlock(kicker, heading, description) {
  const section = element('section', 'hero');
  const h = element('h1', '', heading);
  section.append(element('p', 'kicker', kicker), h, element('p', 'lead', description));
  return section;
}
export function meter(current, total, name = 'ステップ') {
  const box = element('div', 'meter');
  box.setAttribute('aria-label', name + ' ' + current + ' / ' + total);
  box.append(element('span', '', name + ' ' + current + ' / ' + total));
  if (total > 10) {
    const bar = element('progress','practice-progress');
    bar.max = total; bar.value = current;
    bar.setAttribute('aria-label','練習の進みぐあい');
    box.append(bar);
    if(name==='問題'&&total===25){
      const ranks=['ウォームアップ','基本','標準','応用','チャレンジ'];
      box.append(element('span','difficulty',ranks[Math.min(4,Math.floor((current-1)/5))]));
    }
    return box;
  }
  for (let n = 1; n <= total; n++) {
    const pip = element('span', n <= current ? 'pip on' : 'pip');
    pip.setAttribute('aria-hidden', 'true');
    box.append(pip);
  }
  return box;
}
export function makeApp(root, lessons) {
  const routes = new Map(lessons.map(lesson => [lesson.id, lesson]));
  let rendered = false;
  return {
    render(path = '') {
      root.replaceChildren();
      const [id, mode] = path.split('/');
      const lesson = routes.get(id);
      if (id === 'history') {
        root.append(link('← 単元一覧へ', '#', 'back'));
        historyView(root, lessons, {element,titleBlock});
      } else if (!lesson) {
        root.append(titleBlock('ひらめきの研究室', '図を動かして、算数のなぞをとこう。', '計算の前に、まずさわってみよう。どうしてそうなるか、きっと見えてくるよ。'));
        const grid = element('section', 'lesson-grid');
        grid.setAttribute('aria-label', '単元一覧');
        for (const entry of lessons) {
          const card = link('', '#' + entry.id, 'lesson-card');
          const art = element('span', 'lesson-icon', entry.icon ?? '✦');
          art.setAttribute('aria-hidden', 'true');
          const copy = element('div');
          copy.append(element('p', 'kicker', 'レッスン'), element('h2', '', entry.title), element('p', '', entry.description));
          const arrow = element('span', 'arrow', '→'); arrow.setAttribute('aria-hidden', 'true');
          card.append(art, copy, arrow);
          grid.append(card);
        }
        root.append(grid);
      } else if (mode === 'learn' || mode === 'practice') {
        root.append(link('← 単元トップへ', '#' + lesson.id, 'back'));
        lesson.mount(root, mode, { element, action, link, titleBlock, meter });
      } else {
        root.append(link('← 単元一覧へ', '#', 'back'),titleBlock('レッスン', lesson.title, lesson.goal));
        const grid = element('nav', 'mode-grid');
        grid.setAttribute('aria-label', '学び方');
        grid.append(link('いっしょに解く →', '#' + id + '/learn', 'btn primary'),link('じぶんで挑戦 →', '#' + id + '/practice', 'btn'));
        root.append(grid);
      }
      if (rendered) {
        const h = root.querySelector('h1');
        if (h) { h.tabIndex = -1; h.focus(); }
      }
      rendered = true;
    }
  };
}
