/* 기록된 측정값과 논문 표의 조건 조회. 영상을 계산하거나 새 추론을 실행하지 않습니다. */
(() => {
  'use strict';
  const D = window.NPU_DATA;
  const performancePanel = document.getElementById('panel-performance');
  const researchPanel = document.getElementById('panel-research');
  if (!D || !performancePanel || !researchPanel) return;

  performancePanel.innerHTML = `
    <div class="secondary">
      <div class="sec-page-heading">
        <div><span class="sec-eyebrow">BENCHMARK</span><h1>성능과 조건 비교</h1><p>저장된 실험 결과로 에너지와 처리시간을 비교합니다.</p></div>
        <span class="sec-source-pill">2026.12.06 원고 기준</span>
      </div>
      <section class="sec-card" aria-labelledby="sec-measurements-title">
        <div class="sec-card-top">
          <div><h2 id="sec-measurements-title">측정된 성능</h2><p>GPU · Quadro RTX 8000 <span aria-hidden="true">/</span> NPU · ATOM PLUS (RBLN-CA22)</p></div>
          <div class="sec-inline-controls">
            <label>모델<select id="sec-benchmark-model"><option value="Large">Large</option><option value="Compact">Compact</option><option value="All">모든 모델</option></select></label>
            <label>차트 지표<select id="sec-chart-metric"><option value="energy">카드 에너지</option><option value="ms">처리시간</option></select></label>
          </div>
        </div>
        <div class="sec-chart-header"><span id="sec-chart-unit">J / forecast</span><span class="sec-legend"><i class="sec-dot sec-gpu"></i>GPU <i class="sec-dot sec-npu"></i>NPU <span>작을수록 낮은 소모·짧은 처리</span></span></div>
        <div id="sec-performance-bars" class="sec-bars" role="img" aria-label="측정값 비교 막대그래프"></div>
        <div class="sec-table-scroll" role="region" aria-label="측정 구성 표" tabindex="0">
          <table class="sec-table"><caption>실험 구성별 측정값 <span id="sec-row-count">5개</span></caption>
            <thead><tr><th scope="col">모델</th><th scope="col">실행 경로</th><th scope="col">카드 에너지<small>J / forecast</small></th><th scope="col">표본 SD<small>J / forecast</small></th><th scope="col">처리시간<small>ms / forecast</small></th></tr></thead>
            <tbody id="sec-benchmark-body"></tbody>
          </table>
        </div>
        <p class="sec-footnote">출처: 본문 Table 2. 5회 연속 부하 측정의 평균, batch 1. 에너지는 가속기 카드 범위이며, 처리시간은 요청 지연의 p95가 아닙니다. SD는 표본표준편차입니다.</p>
      </section>

      <section class="sec-card" aria-labelledby="sec-conditions-title">
        <div class="sec-card-top">
          <div><h2 id="sec-conditions-title">조건별 구성 조회</h2><p>논문에 보고된 품질·처리량 조건에서 선택된 구성을 확인합니다.</p></div>
          <button id="sec-download-csv" class="sec-button" type="button">재구성 90행 CSV ↓</button>
        </div>
        <div class="sec-lookup-layout">
          <form id="sec-lookup-form" class="sec-form">
            <label>조회 범위<select id="sec-mode"><option value="quality-all">품질 · All-policies</option><option value="quality-raw">품질 · Raw-only</option><option value="capacity">품질 + 평균 처리량 · All-policies</option></select></label>
            <div class="sec-field-grid">
              <label>이벤트 임계값 q<select id="sec-q">${D.qValues.map(q => `<option value="${q}">${q}</option>`).join('')}</select><small>Encoded VIL bin</small></label>
              <label>FAR 상한<select id="sec-far">${D.farValues.map(v => `<option value="${v}"${v === .8 ? ' selected' : ''}>${v.toFixed(2)}</option>`).join('')}</select><small>허용 오경보율</small></label>
              <label>POD 하한<select id="sec-pod">${D.podValues.map(v => `<option value="${v}"${v === .1 ? ' selected' : ''}>${v.toFixed(2)}</option>`).join('')}</select><small>최소 탐지율</small></label>
              <label id="sec-floor-field" hidden>평균 처리량 하한<select id="sec-floor">${D.capacityFloors.map(v => `<option value="${v}"${v === 60 ? ' selected' : ''}>${v} forecasts/s</option>`).join('')}</select><small>보고된 5개 조건</small></label>
            </div>
            <p class="sec-footnote">q는 mm/h나 dBZ 단위가 아닙니다. 조회 결과는 영상의 세 사례별 성능과 별개인 전체 평가 결과입니다.</p>
          </form>
          <div id="sec-lookup-result" class="sec-result" aria-live="polite" aria-atomic="true"></div>
        </div>
        <div id="sec-capacity-summary" class="sec-capacity-summary" hidden></div>
        <p class="sec-footnote">품질 조회: 본문 Tables 4–5, 보충 Tables S2–S3. 처리량 조회: 본문 Table 6, 보충 Table S22. 문헌 표에서 재구성한 결과이며, 없는 수치를 채우지 않았습니다. <a href="./docs/SOURCE_AND_LIMITATIONS.md" target="_blank" rel="noopener">출처와 범위 ↗</a></p>
        <p id="sec-download-status" class="sec-download-status" role="status"></p>
      </section>
    </div>`;

  researchPanel.innerHTML = `
    <div class="secondary">
      <div class="sec-page-heading"><div><span class="sec-eyebrow">ABOUT THE DATA</span><h1>자료 안내</h1><p>예보 지도에 표시된 지역·시각·색상을 확인하세요.</p></div><a class="sec-button" href="./docs/SOURCE_AND_LIMITATIONS.md" target="_blank" rel="noopener">전체 자료 설명 ↗</a></div>
      <div class="sec-research-grid">
        <article class="sec-card"><span class="sec-number">01 / FORECAST TIME</span><h2>같은 시각으로 함께 재생</h2><p>GPU FP32, NPU, Difference를 한 영상으로 묶어 같은 예측 시점을 표시합니다. 원본 그림의 4개 단계를 각각 1.5초씩 반복합니다.</p><div class="sec-callout">+25 → +50 → +75 → +100 min</div><p>SEVIR의 5분 간격과 원본 관측 대조에 따라 t+5·10·15·20을 분 단위로 연결했습니다. 기준 시각은 2019-01-02 00:12:55 UTC로 재구성했습니다. 새 중간 예측을 생성하거나 현재 시각으로 표시하지 않습니다.</p></article>
        <article class="sec-card"><span class="sec-number">02 / DIFFERENCE</span><h2>장치 출력 간 절댓값 차이</h2><div class="sec-formula">|NPU − GPU|</div><p>Difference는 원본 그림의 장치 간 차이 행을 사용합니다. Ground truth에 대한 예측 오차와 구분합니다.</p><p>VIL 0–1, Difference 0–0.01은 원본 색상 범위의 근사 표시값입니다. 0.01은 표시 상한이며 전체 자료의 최댓값이나 정확도 보증값이 아닙니다.</p></article>
        <article class="sec-card"><span class="sec-number">03 / MAP DISPLAY</span><h2>레이더 색상과 등치선</h2><p>레이더 색상은 약한 신호를 투명하게 하여 지도를 보여주고, 등치선은 같은 표시 강도의 경계를 선으로 나타냅니다. 모든 지역·모델·시점에 같은 기준을 적용합니다.</p><p>제공된 PNG를 재색상화한 표시용 영상입니다. mm/h·dBZ로 변환한 정량 강수 지도는 아닙니다. 웹 화면은 저장자료를 재생하며 새 추론은 실행하지 않습니다.</p></article>
      </div>
      <section class="sec-card sec-geography" aria-labelledby="sec-geography-title"><div><span class="sec-eyebrow">SEVIR GEOGRAPHY</span><h2 id="sec-geography-title">실제 관측 영역 위에 표시</h2><p>공식 SEVIR 카탈로그에 기록된 좌표로 텍사스·멕시코, 미국 걸프 연안, 텍사스·루이지애나의 384 × 384 km 영역을 맞췄습니다. 지도는 SEVIR와 같은 Lambert equal-area 투영입니다.</p><p>기존 그림의 남북 방향을 원본 VIL 관측과 대조하고, 북쪽이 위가 되도록 GPU·NPU·Difference를 함께 상하 반전했습니다. 해안선·행정 경계·도시 이름은 Natural Earth 자료입니다.</p><div class="sec-paper-meta"><a href="https://github.com/MIT-AI-Accelerator/eie-sevir/blob/master/CATALOG.csv" target="_blank" rel="noopener">SEVIR 공식 카탈로그 ↗</a><a href="./docs/MAP_AND_TIME_PROVENANCE.md" target="_blank" rel="noopener">좌표·시각 확인 기록 ↗</a></div></div><img src="./assets/maps/us_cases_overview.png" alt="미국 남부에서 Case 000은 텍사스와 멕시코 접경, Case 004는 텍사스와 루이지애나 해안, Case 002는 미시시피·앨라배마·플로리다 해안에 위치합니다." width="512" height="300" loading="lazy"></section>
      <section class="sec-card" aria-labelledby="sec-original-title"><div class="sec-card-top"><div><h2 id="sec-original-title">원본 그림</h2><p>Ground truth를 포함한 전체 4 × 4 패널을 새 탭에서 확인합니다.</p></div><span class="sec-source-pill">보충 Figures S4–S9</span></div><div class="sec-source-grid">${['Large', 'Compact'].map(model => `<div><h3>${model}</h3>${[0, 2, 4].map(c => `<a href="./assets/images/${model === 'Large' ? 'large18' : 'small26'}_case_${String(c).padStart(3, '0')}.png" target="_blank" rel="noopener"><span>Case ${c}</span><small>${D.caseIds[c]}</small><span aria-hidden="true">↗</span></a>`).join('')}</div>`).join('')}</div></section>
      <section class="sec-card sec-paper" aria-labelledby="sec-paper-title"><span class="sec-eyebrow">SOURCE MANUSCRIPT</span><h2 id="sec-paper-title">Quality-Constrained Selection of GPU and NPU Configurations for Energy-Efficient Precipitation Nowcasting</h2><p>Young-Jae Park · Kwangwoon University</p><p class="sec-footnote">출처 기준: SUSCOM 원고 및 보충자료 revision 7, 2026년 12월 6일. 당시 상태는 Submitted이며 이후 심사·출판 상태를 나타내지 않습니다.</p><div class="sec-paper-meta"><span>데이터: SEVIR VIL</span><span>모델: SimVP (gSTA)</span><a href="https://registry.opendata.aws/sevir/" target="_blank" rel="noopener">SEVIR 데이터 출처 ↗</a></div><p class="sec-footnote">SEVIR: Veillette, Samsi, and Mattioli (NeurIPS 2020). 실험 그림은 연구자가 제공한 원본 PNG이며, 원본 보충 데이터 ZIP·전체 예측 배열·개별 CSV는 이 패키지에 포함되어 있지 않습니다.</p></section>
    </div>`;

  const $ = id => document.getElementById(id);
  const format = (n, digits = 6) => Number(n).toFixed(digits);
  function renderBenchmarks() {
    const model = $('sec-benchmark-model').value;
    const metric = $('sec-chart-metric').value;
    const rows = D.configs.filter(c => model === 'All' || c.model === model);
    const max = Math.max(...rows.map(c => c[metric]));
    const unit = metric === 'energy' ? 'J / forecast' : 'ms / forecast';
    $('sec-chart-unit').textContent = unit;
    $('sec-performance-bars').innerHTML = rows.map(c => `<div class="sec-bar-row"><div class="sec-bar-label">${model === 'All' ? `<small>${c.model}</small>` : ''}${c.backend}</div><div class="sec-bar-track"><span class="sec-bar-fill ${c.device === 'NPU' ? 'sec-npu' : 'sec-gpu'}" style="width:${c[metric] / max * 100}%"></span></div><span class="sec-bar-value">${format(c[metric], 3)}</span></div>`).join('');
    $('sec-performance-bars').setAttribute('aria-label', `${model === 'All' ? '모든 모델' : model}, ${unit}. ${rows.map(c => `${c.model} ${c.backend}: ${c[metric]}`).join('; ')}`);
    $('sec-benchmark-body').innerHTML = rows.map(c => `<tr${c.device === 'NPU' ? ' class="sec-npu-row"' : ''}><td>${c.model}</td><th scope="row"><i class="sec-dot ${c.device === 'NPU' ? 'sec-npu' : 'sec-gpu'}"></i>${c.backend}</th><td>${format(c.energy)}</td><td>${format(c.sd)}</td><td>${format(c.ms, 3)}</td></tr>`).join('');
    $('sec-row-count').textContent = `${rows.length}개`;
  }

  function metricsBlock(title, metrics, absentText) {
    if (!metrics) return `<div class="sec-result-metrics"><h4>${title}</h4><p>${absentText}</p></div>`;
    return `<div class="sec-result-metrics"><h4>${title}</h4><dl><div><dt>POD</dt><dd>${format(metrics.pod)}</dd></div><div><dt>FAR</dt><dd>${format(metrics.far)}</dd></div></dl></div>`;
  }

  function renderLookup() {
    const mode = $('sec-mode').value;
    const capacity = mode === 'capacity';
    $('sec-floor-field').hidden = !capacity;
    $('sec-floor').disabled = !capacity;
    const q = Number($('sec-q').value), far = Number($('sec-far').value), pod = Number($('sec-pod').value), floor = Number($('sec-floor').value);
    const r = capacity ? D.lookupCapacity(q, far, pod, floor) : D.lookupQuality(q, far, pod, mode === 'quality-raw' ? 'raw' : 'all');
    const result = $('sec-lookup-result');
    result.classList.toggle('sec-result-empty', r.status !== 'FEASIBLE');
    if (r.status === 'FEASIBLE') {
      const c = D.config(r.model, r.backend);
      result.innerHTML = `<div class="sec-result-head"><span class="sec-result-badge">조건 충족</span><span>${capacity ? '품질 + 평균 처리량' : '품질 조건'}</span></div><h3>${r.model} <span>·</span> ${r.device}</h3><p class="sec-result-backend">${r.backend} <span>정책 ${r.policy}</span></p><div class="sec-result-values"><div><span>카드 에너지</span><strong>${format(r.energy, 3)} <small>J / forecast</small></strong></div><div><span>평균 처리시간</span><strong>${format(c.ms, 3)} <small>ms / forecast</small></strong></div></div><div class="sec-result-metric-grid">${metricsBlock('Validation · pooled late', r.validation, '이 구성의 개별 수치는 현재 자료에 없습니다.')}${metricsBlock('Test · pooled late', r.test, '조건 통과가 보고되었으며, 이 구성의 개별 수치는 현재 자료에 없습니다.')}</div><p class="sec-result-note">${r.evidence}</p>`;
    } else {
      result.innerHTML = `<span class="sec-result-badge sec-result-badge-empty">적격 구성 없음</span><h3>이 조건을 만족하는 구성이 없습니다.</h3><p>보고된 후보와 정책 범위에서 품질${capacity ? '·처리량' : ''} 조건을 모두 충족하는 구성이 없었습니다.</p><p class="sec-result-note">q = ${q} · FAR ≤ ${far.toFixed(2)} · POD ≥ ${pod.toFixed(2)}${capacity ? ` · 처리량 ≥ ${floor} forecasts/s` : ''}</p>`;
    }
    const summary = $('sec-capacity-summary');
    summary.hidden = !capacity;
    if (capacity) {
      const a = D.capacityAggregate.find(row => row.floor === floor);
      summary.innerHTML = `<strong>${floor} forecasts/s 조건 · 전체 45개 시나리오</strong><div><span>NPU Compact <b>${a.npuC}</b></span><span>NPU Large <b>${a.npuL}</b></span><span>GPU Compact <b>${a.trtC}</b></span><span>GPU Large <b>${a.trtL}</b></span><span>적격 없음 <b>${a.infeasible}</b></span></div>`;
    }
  }

  // 원본 supplementary CSV와 혼동되지 않도록 파일명과 화면에 reconstructed를 명시합니다.
  function downloadLookupCsv() {
    const rows = D.rows90();
    const keys = Object.keys(rows[0]);
    const quote = value => '"' + String(value ?? '').replaceAll('"', '""') + '"';
    const csv = '\ufeff' + [keys, ...rows.map(row => keys.map(k => row[k]))].map(row => row.map(quote).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url; a.download = 'NPU_reconstructed_quality_lookup_90.csv';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    $('sec-download-status').textContent = '논문 표에서 재구성한 90행 CSV를 내려받았습니다. 누락된 개별 Test 수치는 빈칸입니다.';
  }
  $('sec-benchmark-model').addEventListener('change', renderBenchmarks);
  $('sec-chart-metric').addEventListener('change', renderBenchmarks);
  $('sec-lookup-form').addEventListener('submit', event => event.preventDefault());
  $('sec-lookup-form').addEventListener('change', renderLookup);
  $('sec-download-csv').addEventListener('click', downloadLookupCsv);
  renderBenchmarks(); renderLookup();
})();
