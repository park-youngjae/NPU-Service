/* 저장된 장치별 측정값에서 선택한 모델과 지표만 표시합니다. */
(() => {
  'use strict';
  const panel = document.getElementById('panel-performance');
  const model = document.getElementById('metric-model');
  const title = document.getElementById('metric-title');
  const chart = document.getElementById('bars');
  const body = document.getElementById('measurements');
  const buttons = [...panel.querySelectorAll('[data-metric]')];
  const data = window.MEASUREMENTS;
  const metrics = {
    energy: { label: '예측 1회당 카드 에너지', unit: 'J' },
    ms: { label: '예측 1회당 처리 시간', unit: 'ms' }
  };
  let selected = 'energy';

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function deviceLabel(row) {
    return element('span', 'meter-device', row.device);
  }

  function draw() {
    const all = model.value === 'All';
    const rows = data.filter(row => all || row.model === model.value);
    const metric = metrics[selected];
    // 전체 모델에서도 두 그룹의 길이를 같은 0점과 최댓값으로 비교합니다.
    const maximum = Math.max(...rows.map(row => row[selected]));
    const bars = document.createDocumentFragment();
    const table = document.createDocumentFragment();
    let previousModel;
    panel.dataset.measure = selected;
    title.textContent = metric.label;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.metric === selected)));

    for (const row of rows) {
      const newGroup = all && row.model !== previousModel;
      if (newGroup) bars.append(element('h3', 'meter-group', row.model));
      const line = element('div', 'meter-line');
      line.dataset.device = row.device;
      const label = element('div', 'meter-label');
      label.append(deviceLabel(row), element('span', '', row.backend));
      const track = element('span', 'meter-track');
      track.setAttribute('aria-hidden', 'true');
      const bar = element('span', 'meter-fill');
      bar.style.width = (100 * row[selected] / maximum) + '%';
      track.append(bar);
      const value = element('strong', 'meter-value', row[selected].toFixed(3));
      value.append(element('small', '', ' ' + metric.unit));
      line.append(label, track, value);
      bars.append(line);

      const tr = element('tr', newGroup && previousModel ? 'meter-separator' : '');
      tr.dataset.device = row.device;
      const deviceCell = element('td');
      deviceCell.append(deviceLabel(row));
      const backend = element('th', '', row.backend);
      backend.scope = 'row';
      tr.append(
        element('td', '', row.model), deviceCell, backend,
        element('td', '', row.energy.toFixed(6)),
        element('td', '', row.sd.toFixed(6)),
        element('td', '', row.ms.toFixed(3))
      );
      table.append(tr);
      previousModel = row.model;
    }
    chart.replaceChildren(bars);
    body.replaceChildren(table);
  }

  panel.querySelectorAll('thead th').forEach(th => { th.scope = 'col'; });
  chart.setAttribute('role', 'group');
  chart.setAttribute('aria-labelledby', 'metric-title');
  title.setAttribute('aria-live', 'polite');
  model.addEventListener('change', draw);
  buttons.forEach(button => button.addEventListener('click', () => {
    selected = button.dataset.metric;
    draw();
  }));
  draw();
})();
