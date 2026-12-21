const percentFormat = new Intl.NumberFormat('ru-RU', {style: 'percent', maximumFractionDigits: 1});
const integerFormat = new Intl.NumberFormat('ru-RU');
const decimalFormat = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});
export const percent = value => value == null ? '—' : percentFormat.format(value);
export const integer = value => integerFormat.format(value);
export const decimal = value => decimalFormat.format(value);

export const experimentPages = [
  ['quantum-state-transfer.html', 'Передача состояния'],
  ['quantum-repeaters.html', 'Квантовые повторители'],
  ['cv-teleportation.html', 'Телепортация изображения'],
  ['tomography.html', 'Квантовая томография'],
];

export const networkExperiments = [
  ['tomography', 'Томография'],
  ['memory', 'Расстояние и память'],
  ['repeaters', 'Квантовый повторитель'],
  ['correction', 'Коррекция ошибок'],
  ['chsh', 'Игра CHSH'],
  ['bb84', 'Криптография BB84'],
  ['gate', 'Телепортация CNOT'],
];

export const laboratoryPages = [
  experimentPages[0], experimentPages[2], experimentPages[1],
  ['network.html#bb84', 'BB84'],
  ['network.html#chsh', 'CHSH'],
  experimentPages[3],
  ['network.html#memory', 'Квантовая память'],
  ['network.html#correction', 'Коррекция ошибок'],
  ['network.html#gate', 'Удалённый CNOT'],
];

export function experimentHeader(current = './') {
  const links = items => items.map(([href, label]) =>
    `<li><a href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  return `<header class="qst-header lab-header">
    <a href="./" class="qst-brand"${current === './' ? ' aria-current="page"' : ''}><span class="lab-mark" aria-hidden="true">Q</span>Quantum State Transfer</a>
    <nav class="lab-nav" aria-label="Навигация лаборатории">
      <details class="lab-experiment-menu">
        <summary class="lab-nav-action">Все эксперименты</summary>
        <div class="lab-experiment-panel">
          <ul>${links(laboratoryPages)}</ul>
        </div>
      </details>
    </nav>
  </header>`;
}

export function wireExperimentHeader(root) {
  const header = root.querySelector('.lab-header');
  const menu = header.querySelector('.lab-experiment-menu');
  const toggle = menu.querySelector('summary');
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    menu.open = false;
    toggle.focus();
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget)) menu.open = false;
  });
  menu.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    menu.open = false;
    toggle.focus();
  });
  return header;
}

export function mountExperiment({current, content, guide, bench}) {
  const root = document.querySelector('#experiment');
  root.innerHTML = `
    <a class="qst-skip" href="#experiment-action">К основному действию</a>
    ${experimentHeader(current)}
    <main>
      <div class="qst-heading"><h1>${content.title}</h1><p>${content.intro}</p></div>
      <div class="qst-layout">
        <section class="qst-guide" aria-label="Ход опыта">${guide}</section>
        <section class="qst-workbench lab-bench" aria-label="Лабораторная установка">${bench}</section>
      </div>
      <div class="qst-explore">
        <details class="qst-disclosure">
          <summary><span>Разобраться в физике</span><span aria-hidden="true">+</span></summary>
          <div class="qst-panel-body qst-education">${content.physics}</div>
        </details>
      </div>
    </main>`;
  wireExperimentHeader(root);
  return id => document.getElementById(id);
}
