/* v1.2 · 한 영상의 세 지도를 동일한 예측 시각으로 재생합니다. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const {minutes,valid,regions,reference} = window.FORECAST;
  const video = $('forecast-video'), canvas = $('frame-canvas'), ctx = canvas.getContext('2d');
  const auto = $('auto-next'), play = $('play-toggle'), player = $('player');
  const stepButtons = all('[data-step]'), tabs = all('nav [role=tab]');
  const panels = all('[data-panel]'), scroll = $('map-scroll');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const query = new URLSearchParams(location.search);
  const duration = 6, period = duration / minutes.length;
  // 이전에 발급된 주소는 지역명 기반 주소로 변환합니다.
  const oldRegion = {'0':'rio-grande','2':'gulf-coast','4':'texas-louisiana'}[query.get('case')];
  const slug = query.get('region') || oldRegion;
  const state = {
    region: Math.max(0,regions.findIndex(r=>r.slug===slug)),
    model: query.get('model')==='Compact'?'Compact':'Large',
    view: query.get('view')==='radar'?'radar':'contour',
    rate: [0.5,1,1.5,2].includes(+query.get('speed'))?+query.get('speed'):1,
    step: Math.max(0,minutes.indexOf(+query.get('lead') || +query.get('step')*5)),
    intended: query.get('play')!=='0' && (!reduced.matches || query.get('play')==='1'),
    tab: location.hash==='#performance'?'performance':'player',
    mobilePanel:0, token:0, ready:false, fallback:false,
    position:0, sprite:null, running:false, raf:0, last:0
  };
  auto.checked=query.get('cycle')!=='0';
  const region=()=>regions[state.region];
  const name=(r=region())=>'./assets/media/'+state.view+'_'+state.model.toLowerCase()+'_'+r.slug;
  const time=stamp=>stamp.slice(11,19);
  const visible=()=>state.tab==='player' && !document.hidden;
  function press(list,key,value){
    list.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset[key]===String(value))));
  }
  function writeURL(){
    const params=new URLSearchParams({region:region().slug, model:state.model, view:state.view});
    if(!state.intended){params.set('play','0');params.set('lead',minutes[state.step]);}
    if(state.rate!==1)params.set('speed',state.rate);
    if(!auto.checked)params.set('cycle','0');
    try{history.replaceState(null,'','?'+params.toString()+'#'+(state.tab==='player'?'compare':'performance'));}catch(_){}
  }
  function setStatus(msg=''){
    $('media-notice').textContent=msg;
    $('media-notice').hidden=!msg;
  }
  function toggleLabel(){
    const active=state.intended;
    play.setAttribute('aria-label',active?'일시정지':'재생');
    play.title=active?'일시정지':'재생';
    play.querySelector('use').setAttribute('href',active?'#pause':'#play');
  }
  function draw(){
    if(!state.sprite || !ctx)return;
    ctx.drawImage(state.sprite,0,state.step*512,1560,512,0,0,1560,512);
    canvas.hidden=false;
  }
  function timeline(t,force=false){
    const bounded=Math.min(duration-.001,Math.max(0,t||0));
    const step=Math.floor(bounded/period);
    if(force || step!==state.step){
      state.step=step;
      $('lead-value').textContent='+'+minutes[step];
      $('forecast-valid-time').textContent=time(valid[step]);
      $('forecast-valid-time').dateTime=valid[step];
      press(stepButtons,'step',step);
      stepButtons.forEach((button,i)=>button.classList.toggle('completed',i<step));
      const label=region().name+' · '+state.model+' · '+minutes[step]+'분 후 GPU, NPU, Difference';
      video.setAttribute('aria-label',label); canvas.setAttribute('aria-label',label);
      $('expanded-region').textContent=region().name+'  ·  '+time(valid[step])+' UTC';
      if(state.fallback || !state.intended)draw();
    }
    const pct=state.intended ? Math.max(1,(bounded%period)*100/period) : 100;
    stepButtons[step].style.setProperty('--progress',pct+'%');
  }
  function renderRegions(){
    $('forecast-region').textContent=region().name;
    $('region-detail').textContent=region().detail;
    $('region-select').value=region().slug;
    $('speed-select').value=String(state.rate);
    press(all('[data-visual]'),'visual',state.view);
    press(all('[data-model]'),'model',state.model);
    if(!$('region-cards').children.length){
      for(const r of regions){
        const tile=document.createElement('button');
        tile.className='tile';
        tile.dataset.region=r.slug;
        tile.innerHTML='<span class="thumb"><img alt="" width="1560" height="512"></span>'+
          '<span class="tile-copy"><b></b><small></small></span><svg class="icon" aria-hidden="true"><use/></svg>';
        tile.querySelector('b').textContent=r.name;
        tile.querySelector('small').textContent=r.detail;
        tile.addEventListener('click',()=>{
          chooseRegion(r.slug);
          if(player.getBoundingClientRect().top<0) $('panel-player').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
        });
        $('region-cards').appendChild(tile);
      }
    }
    all('.tile').forEach((tile,i)=>{
      const active=i===state.region;
      tile.setAttribute('aria-pressed',active);
      const thumb=tile.querySelector('img'), path=name(regions[i])+'_poster.webp';
      if(thumb.getAttribute('src')!==path)thumb.src=path;
      tile.querySelector('use').setAttribute('href',active?'#check':'#arrow');
    });
    document.title=state.tab==='player'?region().name+' · NPU Nowcasting':'성능 비교 · NPU Nowcasting';
  }
  function stopClock(){
    cancelAnimationFrame(state.raf);
    state.raf=state.last=0;
    state.running=false;
  }
  function tick(now){
    if(!state.running)return;
    if(state.fallback){
      if(state.last)state.position+=Math.min(.3,(now-state.last)/1000)*state.rate;
      state.last=now;
      if(state.position>=duration){
        if(auto.checked){advance();return;}
        state.position%=duration;
      }
      timeline(state.position);
    }else if(!video.seeking){
      state.position=video.currentTime;
      timeline(state.position);
    }
    state.raf=requestAnimationFrame(tick);
  }
  function startClock(){
    if(state.running)return;
    state.running=true;
    state.raf=requestAnimationFrame(tick);
  }
  function pause(manual=false){
    if(manual)state.intended=false;
    stopClock();
    if(!state.fallback && state.ready && !video.seeking && !video.paused)state.position=video.currentTime;
    video.pause();
    timeline(state.position,true);draw();toggleLabel();
    if(manual)writeURL();
  }
  function loadSprite(){
    if(state.sprite || state.spritePending)return;
    const version=state.token;
    const img=new Image();state.spritePending=true;
    img.onload=()=>{
      if(version!==state.token)return;
      state.spritePending=false;state.sprite=img;
      if(!state.intended || state.fallback || !visible())draw();
      if(state.fallback){state.ready=true;resume();}
    };
    img.onerror=()=>{
      if(version!==state.token)return;
      state.spritePending=false;
      if(state.fallback){state.intended=false;toggleLabel();setStatus('지도를 불러올 수 없습니다. 다른 지역을 선택해 주세요.');}
    };
    img.src=name()+'_frames.png';
  }
  function useFrames(){
    if(state.fallback)return;
    state.fallback=true;stopClock();video.pause();
    state.ready=Boolean(state.sprite);
    if(!state.ready){loadSprite();return;}
    draw();resume();
  }
  async function resume(){
    toggleLabel();
    if(!state.intended || !visible() || !state.ready)return;
    if(state.fallback){draw();startClock();return;}
    const version=state.token;
    try{
      video.playbackRate=state.rate;
      await video.play();
      if(state.token!==version || !state.intended || !visible() || state.fallback)return;
      canvas.hidden=true;setStatus();startClock();
    }catch(e){
      if(version!==state.token || e.name==='AbortError')return;
      if(e.name==='NotAllowedError'){
        pause(true);loadSprite();setStatus('재생 버튼을 눌러 시작하세요.');
      }else useFrames();
    }
  }
  function loadClip(step=0){
    ++state.token;stopClock();video.pause();
    state.fallback=false;state.ready=false;state.sprite=null;state.spritePending=false;
    state.position=step*period;canvas.hidden=true;
    renderRegions();timeline(state.position,true);toggleLabel();setStatus();
    video.poster=name()+'_poster.webp';
    video.loop=!auto.checked;
    video.src=name()+'.mp4';
    video.load();
    if(!state.intended)loadSprite();
    writeURL();
  }
  function advance(){
    state.region=(state.region+1)%regions.length;
    loadClip(0);
  }
  function chooseRegion(slug){
    const index=regions.findIndex(r=>r.slug===slug);
    if(index<0 || state.region===index)return;
    state.region=index;loadClip(state.intended?0:state.step);
  }
  function pickStep(index){
    pause(true);
    const i=(index+minutes.length)%minutes.length;
    state.position=i*period;
    if(!state.fallback && state.ready)video.currentTime=state.position+.01;
    timeline(state.position,true);loadSprite();draw();writeURL();
  }
  video.muted=true;
  video.addEventListener('loadedmetadata',()=>{
    if(state.fallback || video.currentSrc!==video.src)return;
    state.ready=true;
    video.playbackRate=state.rate;
    if(state.position>0)video.currentTime=state.position+.01;
    resume();
  });
  video.addEventListener('ended',()=>{
    if(!state.fallback && video.ended && state.intended && auto.checked)advance();
  });
  video.addEventListener('error',()=>{if(video.error)useFrames();});
  play.addEventListener('click',()=>{
    if(state.intended){pause(true);loadSprite();}
    else{
      state.intended=true;
      if(!state.ready && !state.spritePending){loadClip(state.step);return;}
      if(state.ready && !state.fallback && Math.abs(video.currentTime-state.position)>.1)video.currentTime=state.position+.01;
      setStatus();resume();writeURL();
    }
  });
  $('previous-step').addEventListener('click',()=>pickStep(state.step-1));
  $('next-step').addEventListener('click',()=>pickStep(state.step+1));
  stepButtons.forEach((button,i)=>{
    button.querySelector('time').dateTime=valid[i];
    button.setAttribute('aria-label',minutes[i]+'분 후, '+time(valid[i])+' UTC');
    button.addEventListener('click',()=>pickStep(i));
  });
  $('reference-time').querySelector('time').dateTime=reference;
  $('region-select').addEventListener('change',e=>chooseRegion(e.target.value));
  $('speed-select').addEventListener('change',e=>{
    state.rate=Number(e.target.value);video.playbackRate=state.rate;writeURL();
  });
  auto.addEventListener('change',()=>{video.loop=!auto.checked;writeURL();});
  all('[data-model]').forEach(button=>button.addEventListener('click',()=>{
    if(state.model===button.dataset.model)return;
    state.model=button.dataset.model;loadClip(state.step);
  }));
  all('[data-visual]').forEach(button=>button.addEventListener('click',()=>{
    if(state.view===button.dataset.visual)return;
    state.view=button.dataset.visual;loadClip(state.step);
  }));
  // 작은 화면에서도 한 MP4의 세 부분을 번갈아 보며 동일 시각을 유지합니다.
  function movePanel(index,smooth=true){
    state.mobilePanel=index;
    press(panels,'panel',index);
    scroll.scrollTo({left:index*(scroll.scrollWidth-scroll.clientWidth)/2,behavior:smooth&&!reduced.matches?'smooth':'instant'});
  }
  panels.forEach((button,i)=>button.addEventListener('click',()=>movePanel(i)));
  scroll.addEventListener('scroll',()=>{
    const delta=scroll.scrollWidth-scroll.clientWidth;
    if(delta>2){
      const i=Math.max(0,Math.min(2,Math.round(scroll.scrollLeft*2/delta)));
      if(i!==state.mobilePanel){state.mobilePanel=i;press(panels,'panel',i);}
    }
  },{passive:true});
  new ResizeObserver(()=>{if(scroll.clientWidth)movePanel(state.mobilePanel,false);}).observe(scroll);
  function tab(name){
    const onMap=name==='player';
    if(!onMap && state.tab==='player')pause();
    state.tab=name;
    for(const item of tabs){
      const active=item.id==='tab-'+name;
      item.tabIndex=active?0:-1;item.setAttribute('aria-selected',active);
      $(item.getAttribute('aria-controls')).hidden=!active;
    }
    document.title=(onMap?region().name:'성능 비교')+' · NPU Nowcasting';
    if(onMap && state.intended)resume();
    writeURL();
  }
  tabs.forEach(item=>item.addEventListener('click',()=>tab(item.id.slice(4))));
  document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();tab('player');});
  document.querySelector('nav').addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const index=e.key==='Home'?0:e.key==='End'?1:1-tabs.indexOf(document.activeElement);
    tabs[index].focus();tabs[index].click();
  });
  window.addEventListener('hashchange',()=>tab(location.hash==='#performance'?'performance':'player'));
  function expanded(){
    const on=Boolean(document.fullscreenElement || player.classList.contains('expanded-player'));
    const button=$('fullscreen-toggle');
    button.title=on?'전체 화면 닫기':'전체 화면';
    button.setAttribute('aria-label',button.title);
    button.querySelector('use').setAttribute('href',on?'#shrink':'#expand');
    document.body.classList.toggle('expanded',on);
  }
  async function fullscreen(){
    if(document.fullscreenElement){await document.exitFullscreen();return;}
    if(player.classList.contains('expanded-player')){player.classList.remove('expanded-player');expanded();return;}
    try{await player.requestFullscreen();}
    catch(_){player.classList.add('expanded-player');expanded();}
  }
  $('fullscreen-toggle').addEventListener('click',fullscreen);
  document.addEventListener('fullscreenchange',expanded);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && player.classList.contains('expanded-player')){fullscreen();return;}
    if(state.tab!=='player' || event.target.closest('input,select,button,a,[contenteditable]'))return;
    if(event.code==='Space'){event.preventDefault();play.click();}
    else if(event.key==='ArrowLeft'){event.preventDefault();pickStep(state.step-1);}
    else if(event.key==='ArrowRight'){event.preventDefault();pickStep(state.step+1);}
    else if(event.key.toLowerCase()==='f')fullscreen();
  });
  reduced.addEventListener?.('change',e=>{if(e.matches)pause(true);});
  tab(state.tab);loadClip(state.step);
})();
