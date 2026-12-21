/*
 * NPU Nowcasting Explorer v0.5 — Forecast Map
 * 저장된 4개 예측 단계만 표시합니다. 원시 추론이나 숫자 차이 계산은 하지 않습니다.
 * 세 패널을 하나의 MP4에 담아 재생 중 프레임이 서로 어긋나지 않게 합니다.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const steps = [5, 10, 15, 20];
  const cases = [0, 2, 4];
  const eventIds = {0:'R19010201527419',2:'R19010201527432',4:'R19010201527434'};
  const catalog = window.NPU_GEO;
  const frameSeconds = 1.5;
  const duration = frameSeconds * steps.length;
  const video = $('forecast-video');
  const canvas = $('frame-canvas');
  const context = canvas.getContext('2d');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const query = new URLSearchParams(location.search);
  const speedChoices = [0.5, 1, 1.5, 2];
  const state = {
    model: query.get('model') === 'Compact' ? 'Compact' : 'Large',
    caseId: cases.includes(Number(query.get('case'))) && query.has('case') ? Number(query.get('case')) : 2,
    step: steps.includes(Number(query.get('step'))) ? steps.indexOf(Number(query.get('step'))) : 0,
    speed: speedChoices.includes(Number(query.get('speed'))) ? Number(query.get('speed')) : 1,
    visual: query.get('view') === 'contour' ? 'contour' : 'radar',
    tab: ['performance', 'research'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'player',
    intentPlay: !motionPreference.matches && query.get('play') !== '0',
    playing: false, ready: false, engine: 'video', sprite: null,
    fallbackTime: 0, token: 0, tick: 0, lastTick: 0, mediaError: false, spriteFailed: false
  };
  let resumeAfterDialog = false;
  let toastTimeout;

  function baseName(model = state.model, caseId = state.caseId) {
    return `${model === 'Large' ? 'large18' : 'small26'}_case_${String(caseId).padStart(3, '0')}`;
  }
  function mediaBase(model = state.model, caseId = state.caseId) { return `${state.visual}_${baseName(model, caseId)}`; }
  function pathFor(suffix) { return `./assets/media/${mediaBase()}${suffix}`; }
  function selectedGeo() { return catalog.cases[String(state.caseId)]; }
  function utcTime(iso, seconds = false) { return iso.slice(11, seconds ? 19 : 16); }
  function updateForecastClock() {
    const geo = selectedGeo();
    $('lead-caption').textContent = 'FORECAST LEAD';
    $('lead-value').textContent = `+${geo.lead_minutes[state.step]}`;
    $('lead-unit').textContent = 'MIN';
    $('forecast-valid-time').textContent = `유효 시각 ${utcTime(geo.valid_times_utc[state.step], true)} UTC · t+${steps[state.step]}`;
  }
  function announce(text) { $('announcement').textContent = text; }
  function notice(text) { $('media-notice').textContent = text || ''; $('media-notice').hidden = !text; }
  function toast(text) {
    clearTimeout(toastTimeout);
    $('toast').textContent = text;
    $('toast').hidden = false;
    toastTimeout = setTimeout(() => { $('toast').hidden = true; }, 3500);
  }

  function currentURL() {
    const url = new URL(location.href);
    url.searchParams.set('model', state.model);
    url.searchParams.set('case', String(state.caseId));
    url.searchParams.set('step', String(steps[state.step]));
    url.searchParams.set('speed', String(state.speed));
    url.searchParams.set('view', state.visual);
    if (!state.intentPlay) url.searchParams.set('play', '0');
    else url.searchParams.delete('play');
    // player 요소로 자동 스크롤되지 않도록 실제 요소 ID와 다른 URL 상태를 씁니다.
    url.hash = state.tab === 'player' ? 'compare' : state.tab;
    return url;
  }
  function updateURL() {
    try { history.replaceState(null, '', currentURL()); } catch (_) { /* file:// 열기도 지원 */ }
  }

  function drawFrame(index = state.step) {
    if (!state.sprite || !context) return;
    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(state.sprite, 0, index * 512, 1560, 512, 0, 0, 1560, 512);
    canvas.hidden = false;
    canvas.setAttribute('aria-label', `${state.model}, Case ${state.caseId}, t+${steps[index]}: GPU FP32, NPU, Difference`);
  }
  function updateTimeline(time) {
    const bounded = Math.max(0, Math.min(duration - 0.001, Number(time) || 0));
    state.step = Math.min(3, Math.floor(bounded / frameSeconds));
    const fraction = (bounded % frameSeconds) / frameSeconds;
    document.querySelectorAll('[data-step]').forEach(button => {
      const index = Number(button.dataset.step);
      button.setAttribute('aria-pressed', String(index === state.step));
      button.classList.toggle('completed', index < state.step);
      button.style.setProperty('--step-progress', `${index === state.step ? (state.playing ? Math.max(2, fraction * 100) : 100) : 0}%`);
    });
    updateForecastClock();
  }
  function updatePlaybackUI() {
    const status = $('playback-status');
    status.classList.toggle('paused', !state.playing && !state.mediaError);
    status.classList.toggle('error', state.mediaError);
    status.querySelector('span').textContent = state.mediaError ? '자료 확인 필요'
      : !state.ready ? '불러오는 중'
      : state.playing ? ($('auto-next').checked ? '이어재생 중' : '반복 재생 중') : '일시정지';
    $('play-toggle').setAttribute('aria-label', state.playing ? '일시정지' : '재생');
    $('play-toggle').querySelector('use').setAttribute('href', state.playing ? '#i-pause' : '#i-play');
  }
  function startTicker() {
    if (state.tick) return;
    state.lastTick = 0;
    state.tick = requestAnimationFrame(tick);
  }
  function tick(now) {
    state.tick = 0;
    if (!state.playing) return;
    if (state.engine === 'video') {
      updateTimeline(video.currentTime);
    } else {
      if (state.lastTick) state.fallbackTime += Math.min((now - state.lastTick) / 1000, 0.2) * state.speed;
      if (state.fallbackTime >= duration) {
        if ($('auto-next').checked) { advanceCase(); return; }
        state.fallbackTime %= duration;
      }
      const oldStep = state.step;
      updateTimeline(state.fallbackTime);
      if (state.step !== oldStep || canvas.hidden) drawFrame();
    }
    state.lastTick = now;
    state.tick = requestAnimationFrame(tick);
  }
  function pausePlayback({temporary = false} = {}) {
    if (!temporary) state.intentPlay = false;
    state.playing = false;
    video.pause();
    if (state.engine === 'video' && state.ready) updateTimeline(video.currentTime);
    drawFrame();
    updatePlaybackUI();
    if (!temporary) updateURL();
  }
  async function playPlayback() {
    if (state.tab !== 'player' || document.hidden || $('source-dialog').open || !state.intentPlay) return;
    if (state.mediaError) return;
    if (state.engine === 'frames') {
      if (!state.sprite) return;
      state.ready = true;
      state.playing = true;
      drawFrame();
      updatePlaybackUI();
      startTicker();
      return;
    }
    if (!state.ready) return;
    const token = state.token;
    video.playbackRate = state.speed;
    try {
      await video.play();
      if (token !== state.token) return;
      notice('');
    } catch (error) {
      if (token !== state.token || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        state.playing = false;
        state.intentPlay = false;
        notice('재생 버튼을 눌러 세 화면의 비교 영상을 시작하세요.');
        drawFrame();
        updatePlaybackUI();
      } else startFallback();
    }
  }
  function startFallback() {
    // MP4를 재생할 수 없는 환경에서도 원본 4개 step은 같은 시계로 표시합니다.
    if (state.engine !== 'frames') state.fallbackTime = state.step * frameSeconds;
    state.engine = 'frames';
    video.pause();
    if (state.spriteFailed) {
      state.mediaError = true;
      state.playing = false;
      notice('영상을 불러오지 못했습니다. 새로고침하거나 다른 사례를 선택해주세요.');
      updatePlaybackUI();
      return;
    }
    if (state.sprite) {
      state.ready = true;
      state.mediaError = false;
      notice('저장된 지도 프레임으로 예측을 재생합니다.');
      drawFrame();
      updatePlaybackUI();
      if (state.intentPlay) playPlayback();
    }
  }
  function updateSelectionUI() {
    $('case-select').value = String(state.caseId);
    $('active-case').textContent = `CASE ${String(state.caseId).padStart(2, '0')}`;
    $('event-id').textContent = eventIds[state.caseId];
    $('active-model').textContent = state.model;
    $('speed-select').value = String(state.speed);
    const geo = selectedGeo();
    $('forecast-region').textContent = geo.region_ko;
    $('region-summary').textContent = geo.region_en;
    $('time-reference-label').textContent = '예측 기준 · UTC';
    $('reference-time').innerHTML = `${geo.reference_time_utc.slice(0,10).replaceAll('-','.')} <b>${utcTime(geo.reference_time_utc,true)}</b>`;
    $('reference-time-note').textContent = '과거자료 · 시각 재구성';
    $('center-coordinates').textContent = `${geo.center_lat.toFixed(2)}°N · ${Math.abs(geo.center_lon).toFixed(2)}°W`;
    document.querySelectorAll('[data-step]').forEach(button => {
      const index = Number(button.dataset.step);
      button.querySelector('span').textContent = `+${geo.lead_minutes[index]} min`;
      button.querySelector('small').textContent = `${utcTime(geo.valid_times_utc[index])} · t+${steps[index]}`;
      button.setAttribute('aria-label', `${geo.lead_minutes[index]}분 후, ${utcTime(geo.valid_times_utc[index],true)} UTC, 예측 step ${steps[index]}`);
    });
    document.querySelectorAll('[data-visual]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.visual === state.visual)));
    document.querySelectorAll('[data-model]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.model === state.model)));
    $('video-download').href = pathFor('.mp4');
    $('video-download').download = `${mediaBase()}.mp4`;
    const imagePath = `./assets/images/${baseName()}.png`;
    $('source-image').src = imagePath;
    $('source-image').alt = `${state.model} Case ${state.caseId}: Ground truth, GPU FP32, NPU, Difference at forecast steps 5, 10, 15, 20`;
    $('source-title').textContent = `${state.model} · Case ${String(state.caseId).padStart(2, '0')}`;
    $('source-download').href = imagePath;
    $('source-download').download = `${baseName()}.png`;
    renderCaseCards();
  }
  function renderCaseCards() {
    $('case-cards').innerHTML = cases.map(caseId => `
      <button type="button" class="case-card" data-case="${caseId}" aria-pressed="${caseId === state.caseId}" aria-label="${state.model} Case ${caseId}, ${eventIds[caseId]} 재생">
        <div class="case-card-visual"><img src="./assets/media/${mediaBase(state.model, caseId)}_poster.webp" alt="${catalog.cases[String(caseId)].region_ko}, ${state.model}의 GPU, NPU, Difference 지도 미리보기" loading="lazy"><span class="case-card-overlay">선택됨</span></div>
        <div class="case-card-copy"><strong>${catalog.cases[String(caseId)].region_ko}</strong><small>CASE ${String(caseId).padStart(2, '0')} · ${catalog.cases[String(caseId)].region_en}</small><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></div>
      </button>`).join('');
  }
  function loadClip({initialStep = 0} = {}) {
    const token = ++state.token;
    state.ready = false;
    state.playing = false;
    state.mediaError = false;
    state.engine = 'video';
    state.sprite = null;
    state.spriteFailed = false;
    state.step = initialStep;
    state.fallbackTime = initialStep * frameSeconds;
    video.pause();
    canvas.hidden = true;
    notice('');
    updateTimeline(initialStep * frameSeconds);
    updateSelectionUI();
    updatePlaybackUI();
    // 별도 fetch나 서버 API 없이 상대경로만 사용하므로 GitHub 프로젝트 경로에서도 동작합니다.
    const sprite = new Image();
    sprite.onload = () => {
      if (token !== state.token) return;
      state.sprite = sprite;
      if (!state.playing || state.engine === 'frames') drawFrame();
      if (state.engine === 'frames') startFallback();
    };
    sprite.onerror = () => {
      if (token !== state.token) return;
      state.spriteFailed = true;
      if (state.engine === 'frames') {
        state.mediaError = true;
        state.playing = false;
        notice('영상을 불러오지 못했습니다. 새로고침하거나 다른 사례를 선택해주세요.');
        updatePlaybackUI();
      }
    };
    sprite.src = pathFor('_frames.png');
    video.poster = pathFor('_poster.webp');
    video.loop = !$('auto-next').checked;
    video.src = pathFor('.mp4');
    video.load();
    updateURL();
  }
  function selectStep(index) {
    pausePlayback();
    state.step = (index + steps.length) % steps.length;
    state.fallbackTime = state.step * frameSeconds;
    if (state.engine === 'video' && state.ready) video.currentTime = state.fallbackTime + 0.01;
    updateTimeline(state.fallbackTime);
    drawFrame();
    updateURL();
    announce(`예측 단계 t+${steps[state.step]}에서 일시정지`);
  }
  function advanceCase() {
    state.caseId = cases[(cases.indexOf(state.caseId) + 1) % cases.length];
    state.intentPlay = true;
    loadClip();
  }

  video.muted = true;
  video.defaultMuted = true;
  video.autoplay = false; // 초기 재생은 사용자 motion 설정 및 현재 탭을 반영해 시작합니다.
  video.addEventListener('loadedmetadata', () => {
    if (state.engine !== 'video') return;
    state.ready = true;
    video.playbackRate = state.speed;
    video.currentTime = Math.min(state.step * frameSeconds + 0.01, video.duration - 0.01);
    updatePlaybackUI();
    if (state.intentPlay) playPlayback();
    else drawFrame();
  });
  video.addEventListener('play', () => {
    if (state.engine !== 'video') return;
    state.playing = true;
    canvas.hidden = true;
    updatePlaybackUI();
    startTicker();
  });
  video.addEventListener('pause', () => {
    if (state.engine !== 'video') return;
    state.playing = false;
    if (state.ready) {
      updateTimeline(video.currentTime);
      drawFrame();
    }
    updatePlaybackUI();
  });
  video.addEventListener('timeupdate', () => {
    if (state.engine === 'video' && state.ready) updateTimeline(video.currentTime);
  });
  video.addEventListener('seeked', () => {
    if (video.paused && state.engine === 'video') { updateTimeline(video.currentTime); drawFrame(); }
  });
  video.addEventListener('ended', () => { if ($('auto-next').checked && state.intentPlay) advanceCase(); });
  video.addEventListener('error', startFallback);

  $('play-toggle').addEventListener('click', () => {
    if (state.playing) pausePlayback();
    else { state.intentPlay = true; playPlayback(); updateURL(); }
  });
  $('previous-step').addEventListener('click', () => selectStep(state.step - 1));
  $('next-step').addEventListener('click', () => selectStep(state.step + 1));
  document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => selectStep(Number(button.dataset.step))));
  document.querySelectorAll('[data-model]').forEach(button => button.addEventListener('click', () => {
    if (state.model === button.dataset.model) return;
    state.model = button.dataset.model;
    loadClip();
    announce(`${state.model} 모델로 변경했습니다.`);
  }));
  document.querySelectorAll('[data-visual]').forEach(button => button.addEventListener('click', () => {
    if (state.visual === button.dataset.visual) return;
    const step = state.step;
    state.visual = button.dataset.visual;
    loadClip({initialStep:step});
    announce(state.visual === 'radar' ? '레이더 색상 지도' : '등치선 지도');
  }));
  $('case-select').addEventListener('change', event => { state.caseId = Number(event.target.value); loadClip(); });
  $('case-cards').addEventListener('click', event => {
    const button = event.target.closest('[data-case]');
    if (!button) return;
    state.caseId = Number(button.dataset.case);
    loadClip();
    $('player').scrollIntoView({block:'nearest', behavior:motionPreference.matches ? 'instant' : 'smooth'});
    $('play-toggle').focus({preventScroll:true});
  });
  $('speed-select').addEventListener('change', event => {
    state.speed = Number(event.target.value);
    video.playbackRate = state.speed;
    updateURL();
    announce(`재생 속도 ${state.speed}배`);
  });
  $('auto-next').addEventListener('change', () => {
    video.loop = !$('auto-next').checked;
    updatePlaybackUI();
  });

  function activateTab(name, {setURL = true} = {}) {
    const tab = ['player','performance','research'].includes(name) ? name : 'player';
    if (state.tab === 'player' && tab !== 'player') pausePlayback({temporary:true});
    state.tab = tab;
    document.querySelectorAll('[role=tab][data-tab]').forEach(button => {
      const selected = button.dataset.tab === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      $(`panel-${button.dataset.tab}`).hidden = !selected;
    });
    if (tab === 'player' && state.intentPlay) playPlayback();
    if (setURL) updateURL();
  }
  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => activateTab(button.dataset.tab)));
  document.querySelectorAll('[data-go-tab]').forEach(button => button.addEventListener('click', () => {
    activateTab(button.dataset.goTab);
    $(`tab-${button.dataset.goTab}`).focus();
    window.scrollTo({top:0, behavior:'instant'});
  }));
  document.querySelector('.brand').addEventListener('click', event => { event.preventDefault(); activateTab('player'); });
  document.querySelector('.tab-nav').addEventListener('keydown', event => {
    const buttons = Array.from(document.querySelectorAll('[role=tab][data-tab]'));
    const current = buttons.indexOf(document.activeElement);
    if (current < 0 || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (current + (event.key === 'ArrowRight' ? 1 : 2)) % 3;
    buttons[next].focus();
    activateTab(buttons[next].dataset.tab);
  });
  window.addEventListener('hashchange', () => activateTab(location.hash.slice(1), {setURL:false}));

  $('source-open').addEventListener('click', () => {
    resumeAfterDialog = state.playing;
    pausePlayback({temporary:true});
    $('source-dialog').showModal();
  });
  $('source-close').addEventListener('click', () => $('source-dialog').close());
  $('source-dialog').addEventListener('close', () => { if (resumeAfterDialog && state.intentPlay) playPlayback(); });
  for (const dialog of [$('source-dialog'), $('share-dialog')]) dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  $('share-close').addEventListener('click', () => $('share-dialog').close());
  $('share-link').addEventListener('click', async () => {
    if (location.protocol === 'file:') { toast('웹에 올린 뒤 이 버튼으로 현재 화면 주소를 복사할 수 있습니다.'); return; }
    const url = currentURL().href;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('manual copy');
      await navigator.clipboard.writeText(url);
      toast('모델·사례·step이 포함된 링크를 복사했습니다.');
    } catch (_) {
      $('share-url').value = url;
      $('share-dialog').showModal();
      $('share-url').focus();
      $('share-url').select();
    }
  });
  function exitExpanded() { $('player').classList.remove('is-expanded'); document.body.classList.remove('expanded-player'); }
  async function toggleFullscreen() {
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    if ($('player').classList.contains('is-expanded')) { exitExpanded(); return; }
    try { if (!$('player').requestFullscreen) throw new Error('fallback'); await $('player').requestFullscreen(); }
    catch (_) { $('player').classList.add('is-expanded'); document.body.classList.add('expanded-player'); }
  }
  $('fullscreen-toggle').addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    $('fullscreen-toggle').setAttribute('aria-label', document.fullscreenElement ? '전체 화면 닫기' : '전체 화면');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausePlayback({temporary:true});
    else if (state.intentPlay) playPlayback();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') exitExpanded();
    if (state.tab !== 'player' || $('source-dialog').open || $('share-dialog').open) return;
    if (event.target.closest('button, a, input, select, textarea, [contenteditable]')) return;
    if (event.code === 'Space') { event.preventDefault(); $('play-toggle').click(); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); selectStep(state.step - 1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); selectStep(state.step + 1); }
    else if (event.key.toLowerCase() === 'f') { event.preventDefault(); toggleFullscreen(); }
  });
  motionPreference.addEventListener?.('change', event => { if (event.matches) pausePlayback(); });

  const initialStep = state.step;
  activateTab(state.tab, {setURL:false});
  loadClip({initialStep});
})();
