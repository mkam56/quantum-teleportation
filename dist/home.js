import {experimentHeader, wireExperimentHeader, laboratoryPages, percent} from './experiment-shell.js';
import {StateTransferExperiment} from './state-transfer-experiment.js';
import {stateTransferContent} from './state-transfer-content.js';
import {protocolMetrics} from './state-transfer-physics.js';
import {createStateTransferScene, SCENE_VIEWS} from './state-transfer-scene.js';

const get = id => document.getElementById(id);
const events = new AbortController();
const listen = (node, event, handler) => node.addEventListener(event, handler, {signal: events.signal});

get('top').innerHTML = experimentHeader();
wireExperimentHeader(document);
get('experiment-catalog').innerHTML = laboratoryPages.map(([href, title]) =>
  `<li><a href="${href}">${title}<span aria-hidden="true">↗</span></a></li>`).join('');

const chapter = stateTransferContent.stages.find(stage => stage.id === 3);
get('assumption').textContent = stateTransferContent.references.find(item => item.id === 'no-signalling').text;

const experiment = new StateTransferExperiment();
experiment.init();
experiment.setStage(chapter.id);
const protocol = [
  {label: 'Подготовка', action: 'Подготовить систему', phase: 'prepared', run: () => experiment.prepare()},
  {label: 'Измерение', action: 'Измерить кубиты Алисы', phase: 'measured', run: () => experiment.measure()},
  {label: 'Отправка', action: 'Отправить два бита', phase: 'transmitted', run: () => experiment.sendMessage()},
  {label: 'Коррекция', action: 'Применить коррекцию', phase: 'corrected', run: () => experiment.correct()},
  {label: 'Проверка', action: 'Проверить состояние', phase: 'verified', run: () => experiment.verify()},
];
const stepNodes = protocol.map(({label}, index) => {
  const li = document.createElement('li');
  const marker = document.createElement('span');
  marker.className = 'marker';
  marker.setAttribute('aria-hidden', 'true');
  marker.textContent = index + 1;
  const title = document.createElement('span');
  title.textContent = label;
  const completion = document.createElement('span');
  completion.className = 'qst-sr-only';
  li.append(marker, title, completion);
  get('sequence').append(li);
  return li;
});
const phaseHints = [
  chapter.steps[0].text,
  'Совместное измерение двух кубитов Алисы даёт один из четырёх исходов.',
  'Бобу нужны оба бита, чтобы узнать, какую коррекцию применить.',
  'На этой установке Боб автоматически выбирает операцию по полученным битам.',
  'Сравните восстановленное состояние с тем, которое подготовила Алиса.'
];

const sceneHost = get('scene');
const viewHost = get('camera');
let scene;
let viewId = 'overview';
function setView(id, immediately = false) {
  viewId = id;
  scene?.setView(id, {immediate: immediately});
  for (const button of viewHost.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.view === id));
}
for (const {id, label} of SCENE_VIEWS.filter(view => !view.swapping)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.view = id;
  button.textContent = label;
  button.setAttribute('aria-pressed', String(id === viewId));
  listen(button, 'click', event => setView(id, event.detail === 0));
  viewHost.append(button);
}
listen(viewHost, 'keydown', event => {
  if (event.key !== 'Escape') return;
  setView('overview', true);
  viewHost.querySelector('[data-view="overview"]').focus();
});

function mountScene() {
  try {
    scene = createStateTransferScene(sceneHost, {homePresentation: true});
    sceneHost.querySelector('canvas').setAttribute('aria-label', 'Установка из модулей Алисы, Боба, источника пар и измерительных устройств.');
    setView(viewId, true);
  } catch {
    sceneHost.innerHTML = '<p class="qst-fallback">3D недоступно. Проведите опыт с помощью кнопки протокола.</p>';
  }
  render(experiment.snapshot);
}

let next = 0;
function describeScene(trial) {
  switch (trial?.phase) {
    case 'prepared': return 'Источник подготовил запутанную пару.';
    case 'measured': return 'Измерение Белла дало исход Алисы.';
    case 'transmitted': return trial.messageReceived
      ? `Боб получил биты ${trial.outcome.toString(2).padStart(2, '0')} по классическому каналу.`
      : 'Боб не получил сообщение.';
    case 'corrected': {
      if (!trial.messageReceived) return 'У Боба нет битов для выбора коррекции.';
      const operations = [[1, 'X'], [2, 'Z']].filter(([bit]) => trial.result.correction & bit).map(([, gate]) => gate);
      return operations.length ? `Операции Боба — ${operations.join(' и ')}.` : 'Исход 00. Боб оставил кубит без коррекции.';
    }
    case 'verified': return trial.result.verificationPassed
      ? 'Состояние кубита Боба совпало с исходным.'
      : 'Проверка совпадения состояний не пройдена.';
    default: return 'Подготовьте систему, чтобы создать запутанную пару.';
  }
}

function render(snapshot) {
  const { trial, config } = snapshot;
  next = protocol.findIndex(step => step.phase === trial?.phase) + 1;
  const finished = next === protocol.length;
  for (const [index, li] of stepNodes.entries()) {
    li.dataset.completed = String(index < next);
    li.lastElementChild.textContent = index < next ? ' — выполнено' : '';
    if (index === next) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  }
  get('action-label').textContent = finished ? 'Повторить опыт' : protocol[next].action;
  get('step-detail').textContent = finished
    ? trial.result.verificationPassed ? 'Проверка пройдена. Боб восстановил исходное состояние.' : 'Проверка не пройдена. Можно повторить опыт.'
    : phaseHints[next];
  get('start-over').hidden = next === 0 || finished;
  get('outcome').textContent = trial?.outcome == null ? '—' : trial.outcome.toString(2).padStart(2, '0');
  get('message').textContent = trial?.messageReceived ? 'Доставлено' : trial?.outcome != null ? 'Не отправлено' : 'Ожидание';
  get('registration').textContent = percent(trial?.result?.successProbability ?? protocolMetrics(config.hardware).successProbability);
  get('fidelity').textContent = percent(trial?.result?.fidelity);
  get('scene-status').textContent = describeScene(trial);
  const observed = next === 2 ? 'outcome' : next === 3 ? 'message' : finished ? 'fidelity' : null;
  for (const id of ['outcome', 'message', 'fidelity']) get(id).parentElement.dataset.emphasis = String(id === observed);
  scene?.update(snapshot);
}

const unsubscribe = experiment.subscribe(({snapshot}) => render(snapshot));
listen(get('next-action'), 'click', () => {
  if (next === protocol.length) experiment.prepare();
  else protocol[next].run();
});
listen(get('start-over'), 'click', () => {
  experiment.reset();
  get('next-action').focus();
});

listen(document, 'visibilitychange', () => document.hidden ? scene?.pause() : scene?.resume());
listen(window, 'pagehide', event => {
  scene?.destroy();
  scene = undefined;
  sceneHost.replaceChildren();
  if (!event.persisted) {
    unsubscribe();
    experiment.destroy();
    events.abort();
  }
});
listen(window, 'pageshow', event => {
  if (event.persisted) mountScene();
});
mountScene();
