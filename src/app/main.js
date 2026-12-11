import { lessons } from '../lessons/registry.js';
import { makeApp } from './app.js';
const app = makeApp(document.querySelector('main'), lessons);
const update = () => app.render(location.hash.slice(1));
window.addEventListener('hashchange', update);
update();
document.querySelector('.skip').addEventListener('click', e => {
  e.preventDefault();
  const main = document.querySelector('main');
  main.tabIndex = -1;
  main.focus();
});
