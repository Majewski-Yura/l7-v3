(function(){
'use strict'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),root=document.documentElement;
const head=$('header'),panel=$('#panel'),inside=$('.inside'),burger=$('.burger'),main=$('main'),opening=$('.opening'),skip=$('.omit');
const solo=!!window.L7inline;
const db=window.L7;const ix=db.list;
const here=document.body.dataset.prefix||'';
const clean=s=>String(s).toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const remembered=new Map();
function rememberPage(){
 if(!solo)return;
 const q=$('[data-query]')||$('#mainFind'),sel=$('[data-sort]');
 remembered.set(currentPage,{offset:scrollY,q:q?.value||'',group:sel?.value||'',opened:all('main details').map(a=>a.open),tabs:['group','issue','filter'].map(k=>all('[data-'+k+']').findIndex(b=>b.getAttribute('aria-pressed')==='true'))})
}
function restorePage(){
 const memory=remembered.get(currentPage);
 if(!memory || currentPage==='p38')return;
 const q=$('[data-query]')||$('#mainFind'),sel=$('[data-sort]');
 if(sel)sel.value=memory.group;
 if(q){q.value=memory.q;q.dispatchEvent(new Event('input'))}
 all('main details').forEach((s,i)=>{if(i<memory.opened.length)s.open=memory.opened[i]});
 ['group','issue','filter'].forEach((k,i)=>{const index=memory.tabs[i];if(index>0)all('[data-'+k+']')[index]?.click()});
 scrollTo({top:memory.offset,behavior:'instant'});tick()
}
let currentPage=document.body.dataset.key,byPath=Object.fromEntries(Object.entries(ix).map(([k,v])=>[v.p,k]));
function url(k){return (solo?'#/':here)+(ix[k].p?ix[k].p+'/':'')+(solo?'':'index.html')}
function go(k,q=''){location.href=url(k)+q}
function menu(b){head.classList.toggle('open',b);burger.setAttribute('aria-expanded',b)}
const motion=matchMedia('(prefers-reduced-motion: reduce)'),short=matchMedia('(max-height:625px)'),cap=n=>Math.min(1,Math.max(0,n));
let scenes=[],words=[],frames=[],current=-1,visit,group,hero;
function scene(n){if(current===n)return;current=n;scenes.forEach((x,i)=>{x.setAttribute('aria-pressed',i===n);words[i].hidden=i!==n;frames[i].classList.toggle('reveal',i<=n)})}
function draw(){
 head.classList.toggle('scrolled',scrollY>8);
 if(motion.matches||!visit||!group||!hero)return;
 const h=innerHeight,top=head.offsetHeight,v=visit.getBoundingClientRect(),g=group.getBoundingClientRect(),a=h-top;
 if(v.top<h+20&&v.bottom>0&&!short.matches){
  let entry=cap((v.top-top)/a),t=cap((top-v.top)/Math.max(1,v.height-a)),k=cap((entry-.08)/.92);
  visit.style.setProperty('--slice',(k*15)+'%');visit.style.setProperty('--zoom',(1+(.5-Math.abs((t*3)%1-.5))*.11));scene(Math.min(2,Math.floor(t*3)));
 }
 if(g.top<h&&g.bottom>0){let u=cap((g.top-h*.12)/(h*.88));group.style.setProperty('--side',(u*u*28)+'%');group.style.setProperty('--mag',1+u*.19)}
}
let requested=false;function tick(){if(!requested){requested=true;requestAnimationFrame(()=>{requested=false;draw()})}}
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);motion.addEventListener('change',tick);
let observer;
function toggle(key,index){all('[data-'+key+']').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
function orient(){
 if(observer)observer.disconnect();
 visit=$('#visit');group=$('.photo');hero=$('.hero');scenes=all('[data-scene]');words=all('.word');frames=all('.frame');current=-1;
 scenes.forEach((b,i)=>{b.onclick=()=>{scene(i);if(!motion.matches&&!short.matches){let y=scrollY+visit.getBoundingClientRect().top-head.offsetHeight+(visit.offsetHeight-innerHeight+head.offsetHeight)*(i+.46)/3;scrollTo({top:y,behavior:'instant'})}}});
 if('IntersectionObserver'in window&&!motion.matches){observer=new IntersectionObserver(v=>v.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');observer.unobserve(x.target)}}),{rootMargin:'0px 0px -3% 0px'});all('.rise').forEach(n=>observer.observe(n));root.classList.add('js')}
 else{root.classList.remove('js')}
 all('[data-issue]').forEach((el,i)=>el.onclick=()=>{$('#journal').dataset.edition=i;toggle('issue',i);all('.essay').forEach((a,j)=>a.hidden=j!==i)});
 all('[data-group]').forEach((el,i)=>el.onclick=()=>{toggle('group',i);all('.list').forEach((li,n)=>li.hidden=n!==i)});
 all('[data-filter]').forEach((el,i)=>el.onclick=()=>{toggle('filter',i);all('.dr').forEach((d,n)=>d.hidden=![[0,1,2,3],[0,2,3],[1,3],[2]][i].includes(n))});
 scene(0);draw()
}
let delay,end;
function hideOpening(){clearTimeout(delay);clearTimeout(end);opening.hidden=true;opening.setAttribute('aria-hidden','true');root.classList.remove('playing','show');tick()}
function welcome(replay){
 if(motion.matches){hideOpening();return}
 if(replay){
   if(panel.open)panel.close();menu(false);scrollTo({top:0,behavior:'instant'});root.classList.add('playing');
   if(hero){hero.hidden=true;void hero.offsetWidth;hero.hidden=false}
   opening.hidden=false;opening.removeAttribute('aria-hidden');skip.focus({preventScroll:true})
 }
 delay=setTimeout(()=>root.classList.add('show'),1820);end=setTimeout(hideOpening,2550)
}
function filter(){
 const input=$('[data-query]'),sel=$('[data-sort]');if(!input)return;
 const nodes=all('[data-entry]').map(e=>[e,clean(e.dataset.entry),e.dataset.cat]);
 function run(){let count=0,seen=new Set(),q=input.value.trim().split(/\s+/).map(clean),val=sel?.value;
 nodes.forEach(([e,s,c])=>{e.hidden=!(q.every(a=>s.includes(a))&&(!val||c.split('|').includes(val)));if(!e.hidden&&e.dataset.unique){e.hidden=seen.has(e.dataset.unique);seen.add(e.dataset.unique)}if(!e.hidden)count++});
 const box=input.closest('.catalog');if(box)box.classList.toggle('narrow',!!(val||input.value.trim()));
 all('.fgroup').forEach(e=>e.hidden=!e.querySelector('[data-entry]:not([hidden])'));$('.matches').textContent='Найдено '+count;$('.empty').hidden=count>0}
 input.oninput=run;if(sel)sel.onchange=run;run()
}
function searchRow(k){
 const parts=db.storyTitles[k],small='<small>'+escape(ix[k].label)+'</small>'
 if(!parts)return '<a class="match" href="'+url(k)+'">'+escape(ix[k].t)+small+'</a>'
 const body=parts.map(([id,text])=>id==='text'?escape(text):'<a class="med-name" href="'+url(id)+'">'+escape(text)+'</a>').join('')
 return '<div class="match story-row">'+body+small+'<a class="story-open" aria-label="Открыть материал «'+escape(ix[k].t)+'»" href="'+url(k)+'"></a></div>'
}
function searchTo(input,out){
 const popular=['s143','s83','s78','s76','prices','team','p23','after','p20'];
 const sort={expert:3,service:2,doctor:3,hub:4,cat:5,profession:6,page:7,article:8,news:9,press:10,archive:15};
 const index=Object.entries(ix).map(([k,v])=>[k,clean(v.t),clean(v.t+' '+(v.extra||'')),sort[v.type]||7]);
 function run(limit=35){let q=input.value.trim().split(/\s+/).map(clean).filter(Boolean);let found=q.length?index.filter(t=>q.every(w=>t[2].includes(w))).sort((a,b)=>{const score=x=>x[3]+(q.every(w=>x[1].includes(w))?0:30)+(x[1].startsWith(q[0])?0:10);return score(a)-score(b)}).map(x=>x[0]):popular;
 out.innerHTML='<p class="note">'+(q.length?'Найдено '+found.length:'Часто ищут')+'</p>'+found.slice(0,limit).map(searchRow).join('')+(found.length?'':'<p>Попробуйте другое слово или позвоните в центр.</p><a class="link" href="tel:+79285992214">+7 (928) 599-22-14</a>');
 if(found.length>limit){let b=document.createElement('button');b.type='button';b.className='link';b.textContent='Ещё результаты';b.onclick=()=>run(limit+40);out.append(b)}}
 input.oninput=()=>run();run()
}
function find(){
 $('#panelTitle').textContent='Поиск по сайту';inside.innerHTML='<label class="find"><input type="search" autocomplete="off" aria-label="Поиск" placeholder="Услуга, врач или вопрос"></label><div class="results" aria-live="polite"></div>';
 panel.showModal();panel.scrollTop=0;let input=$('.inside input');searchTo(input,$('.results'));input.focus()
}
// Высокий первый блок прокручивается до нижнего края, только затем фиксируется.
let stageObserver,disposeDevice;
function setupStage(){
  stageObserver?.disconnect()
  disposeDevice?.()
  disposeDevice=undefined
  const stage=main.querySelector('.l7-stage')
  if(!stage)return
  function measureStage(){stage.style.setProperty('--stage-height',stage.offsetHeight+'px')}
  measureStage()
  if(typeof ResizeObserver!=='undefined'){
    stageObserver=new ResizeObserver(measureStage)
    stageObserver.observe(stage)
  }
  stage.addEventListener('focusin',e=>{
    if(motion.matches||!e.target.matches(':focus-visible'))return
    const box=e.target.getBoundingClientRect()
    if(box.bottom>stage.nextElementSibling.getBoundingClientRect().top||box.top<head.offsetHeight){
      const within=box.top-stage.getBoundingClientRect().top
      scrollTo({top:Math.max(0,within-innerHeight*.38),behavior:'instant'})
    }
  })
  if(stage.dataset.front==='crystal'){
    if(stage.querySelector('.ad-hero')){disposeDevice=initGlass(stage);return}
    setUpMammo()
    const release=stage.querySelector('.eq-hero')?initEquipment(stage):null
    const stop=stage.querySelector('.m-view')?animateDevice():null
    disposeDevice=()=>{release?.();stop?.()}
  }
}

function setUpMammo(){
 const spotlight=$('.m-spot'), info=$('#m-info'), guide=$('#mammo-guide, [data-eq-guide]');
 $('.m-guide').onclick=()=>{guide.focus({preventScroll:true});guide.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})}
 spotlight.onclick=()=>info.showModal()
 $('.m-dismiss').onclick=()=>info.close()
 info.addEventListener('click',e=>{if(e.target.closest('a'))info.close();else if(e.target===info){const r=info.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)info.close()}})
}

// Два ракурса одной сцены. Координаты направляющей и подвижного блока в пикселях исходника.
function animateDevice(){
 const img=main.querySelector('.m-view picture img'), replay=main.querySelector('.m-replay')
 if(!img||!replay||typeof Path2D==='undefined'||!Element.prototype.animate)return
 const layer=document.createElement('canvas'), out=layer.getContext('2d')
 if(!out)return
 layer.setAttribute('aria-hidden','true')
 layer.hidden=true
 img.after(layer)
 let playback=null,stop=false,rig,piece
 const wide={
   x:1336,y:84,w:336,h:447,sample:503,travel:54,
   arm:'M1439 249 L1439 233 Q1444 215 1474 191 C1521 151 1577 145 1616 161 Q1629 165 1628 175 Q1625 223 1617 249 L1610 277 L1607 284 L1603 336 L1566 337 L1564 346 L1553 376 L1576 374 L1603 377 L1604 381 L1619 383 L1616 402 L1546 407 L1541 426 Q1555 424 1554 440 L1564 442 L1574 447 L1632 457 Q1635 457 1634 462 L1633 478 L1526 489 L1453 488 L1430 482 Q1424 481 1425 474 L1425 449 Q1425 442 1436 442 Q1437 412 1428 395 Q1391 387 1371 354 C1349 317 1374 261 1439 249 Z',
   rail:[1376,1403,1471],contact:395
 }
 const narrow={
   x:422,y:1130,w:325,h:435,sample:1538,travel:51,
   arm:'M523 1292 L524 1274 Q534 1251 569 1231 C611 1200 663 1194 697 1210 Q708 1214 705 1224 Q704 1258 696 1293 L687 1320 L684 1325 L681 1374 L643 1376 Q641 1397 634 1411 L654 1410 L683 1414 L684 1417 L697 1419 L696 1436 L626 1441 L623 1460 Q635 1459 634 1473 L644 1475 L654 1479 L710 1489 L711 1509 L610 1520 L539 1520 L514 1514 Q508 1513 509 1507 L509 1483 Q509 1476 519 1476 Q519 1447 513 1431 Q484 1424 461 1401 C431 1362 461 1309 523 1292 Z',
   rail:[460,486,553],contact:1431
 }
 function createRig(a){
   const {x,y,w,h,arm,sample,rail,contact}=a
   layer.width=w
   layer.height=h
   const path=new Path2D(arm)
   function surface(){
    const el=document.createElement('canvas')
    el.width=w;el.height=h
    const ctx=el.getContext('2d')
    ctx.translate(-x,-y)
    return ctx
   }
   const frame=surface(), moving=surface(), rear=surface()
   // На направляющей нет движения. За узлом продолжаются её вертикальные кромки и рёбра стекла.
   frame.drawImage(img,x,y,w,h,x,y,w,h)
   const [left,seam,right]=rail
   const wall=contact-95
   rear.drawImage(img,x,sample,w,31,x,y,w,h)
   rear.drawImage(img,x,wall-108,left-x,26,x,y,left-x,h)
   rear.drawImage(img,left+2.6,sample,right-left-2.6,39,left,y,right-left,h)
   rear.drawImage(img,right+1,wall-179,x+w-right-1,26,right,y,x+w-right,wall-y-36)
   // Рассеянный свет на стекле между корпусом и столиком.
   const wash=rear.createLinearGradient(0,wall-36,0,contact+95)
   wash.addColorStop(0,'rgba(47,0,15,.55)')
   wash.addColorStop(.57,'rgba(72,0,23,.16)')
   wash.addColorStop(1,'rgba(72,0,23,0)')
   rear.fillStyle=wash;rear.fillRect(right,wall-36,x+w-right,contact+131-wall)
   const blend=surface()
   blend.drawImage(rear.canvas,x,y)
   blend.globalCompositeOperation='destination-in'
   const fade=blend.createLinearGradient(0,contact-93,0,contact+131)
   fade.addColorStop(0,'transparent')
   fade.addColorStop(.20,'black')
   fade.addColorStop(.86,'black')
   fade.addColorStop(1,'transparent')
   blend.fillStyle=fade;blend.fillRect(x,y,w,h)
   const sides=blend.createLinearGradient(x,0,x+w,0)
   sides.addColorStop(0,'transparent');sides.addColorStop(.06,'black')
   sides.addColorStop(.91,'black');sides.addColorStop(1,'transparent')
   blend.fillStyle=sides;blend.fillRect(x,y,w,h)
   const brush=frame.createPattern(rear.canvas,'no-repeat')
   brush.setTransform(new DOMMatrix().translate(x,y))
   frame.fillStyle=frame.strokeStyle=brush
   frame.lineWidth=3
   frame.lineJoin='round'
   frame.fill(path);frame.stroke(path)
   frame.drawImage(blend.canvas,x,y)
   moving.save();moving.clip(path)
   moving.drawImage(img,x,y,w,h,x,y,w,h)
   // Мягкая контактная тень следует за шарниром только по ширине стойки.
   moving.restore()
   moving.save()
   moving.globalCompositeOperation='destination-over'
   moving.beginPath();moving.rect(seam,contact,right-seam,129);moving.clip()
   moving.translate(right-18,contact+84)
   moving.scale(44,36)
   const shadow=moving.createRadialGradient(0,0,0,0,0,1)
   shadow.addColorStop(0,'rgba(40,0,16,.42)');shadow.addColorStop(1,'rgba(40,0,16,0)')
   moving.fillStyle=shadow;moving.fillRect(-1,0,2,1)
   moving.restore()
   // Готовим два небольших слоя один раз. Движение выполняет композитор браузера.
   out.drawImage(frame.canvas,0,0)
   piece?.remove()
   piece=moving.canvas
   piece.hidden=true
   piece.setAttribute('aria-hidden','true')
   layer.after(piece)
   return a
 }
 function place(){
   if(!rig||stop||layer.hidden)return
   const css=getComputedStyle(img)
   const [ax,ay]=css.objectPosition.split(' ').map(n=>parseFloat(n)/100)
   const width=parseFloat(css.width),height=parseFloat(css.height)
   const scale=Math.max(width/img.naturalWidth,height/img.naturalHeight)
   const left=(width-img.naturalWidth*scale)*ax+rig.x*scale
   const top=(height-img.naturalHeight*scale)*ay+rig.y*scale
   for(const el of [layer,piece]){
     Object.assign(el.style,{inset:'auto',width:rig.w*scale+'px',height:rig.h*scale+'px',left:left+'px',top:top+'px',objectFit:'fill',pointerEvents:'none'})
   }
 }
 // The same motion runs on the compositor. No repaint or timer on each lap.
 const sheet=main.querySelector('.l7-sheet')
 const controlText=replay.querySelector('.m-motion-text'),icon=replay.querySelector('path')
 let enabled=!motion.matches,frame=0
 function sync(){
   if(stop||!rig)return
   const visible=!document.hidden&&(!sheet||sheet.getBoundingClientRect().top>Math.max(head.offsetHeight,innerHeight*.16))
   if(!enabled||!visible){if(playback?.playState==='running')playback.pause();return}
   if(playback){if(playback.playState==='paused')playback.play();return}
   layer.hidden=piece.hidden=false
   place()
   const high='translate3d(0,-'+(100*rig.travel/rig.h)+'%,0)'
   const low='translate3d(0,0,0)'
   const ease='cubic-bezier(.45,0,.3,1)'
   playback=piece.animate([
     {transform:high,offset:0},
     {transform:high,offset:.10,easing:ease},
     {transform:low,offset:.43},
     {transform:low,offset:.61,easing:ease},
     {transform:high,offset:.94},
     {transform:high,offset:1}
   ],{duration:6800,iterations:Infinity,easing:'linear'})
 }
 function updateControl(){
   const action=enabled?'Приостановить':'Включить'
   replay.title=action+' движение маммографа'
   replay.setAttribute('aria-label',replay.title)
   controlText.textContent=enabled?'Пауза':'Запустить'
   icon.setAttribute('d',enabled?'M8 5v14M16 5v14':'M6 4l14 8-14 8z')
 }
 function onScroll(){
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})
 }
 function reset(){
   playback?.cancel();playback=null;layer.hidden=true
   if(piece)piece.hidden=true
 }
 function ready(){
   if(stop||!img.naturalWidth)return
   const spec=img.naturalWidth===1964?wide:img.naturalWidth===841?narrow:null
   if(rig===spec){place();sync();return}
   reset()
   if(!spec){rig=null;replay.hidden=true;return}
   rig=createRig(spec)
   replay.hidden=false
   updateControl()
   sync()
 }
 function layout(){place();sync()}
 function preferences(){enabled=!motion.matches;reset();updateControl();sync()}
 replay.onclick=()=>{enabled=!enabled;updateControl();sync()}
 img.addEventListener('load',ready)
 if(img.complete)ready()
 const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(layout):null
 resize?.observe(img)
 window.addEventListener('resize',layout,{passive:true})
 window.addEventListener('scroll',onScroll,{passive:true})
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',preferences)
 return ()=>{
   stop=true
   cancelAnimationFrame(frame)
   resize?.disconnect()
   reset()
   replay.onclick=null
   img.removeEventListener('load',ready)
   window.removeEventListener('resize',layout)
   window.removeEventListener('scroll',onScroll)
   document.removeEventListener('visibilitychange',sync)
   motion.removeEventListener('change',preferences)
   layer.remove();piece?.remove();rig=null
 }
}

// Движение задаётся CSS, обработчиков на каждый кадр нет.
function initEquipment(stage){
  const hero=stage.querySelector('.eq-hero'), scene=hero.querySelector('.eq-scene')
  const copy=hero.querySelector('.m-copy'), title=hero.querySelector('h1')
  const replay=hero.querySelector('.m-replay'), info=stage.querySelector('#m-info')
  const sheet=stage.nextElementSibling
  const slots=Array.from(hero.querySelectorAll('.eq-slot'))
  const spot=hero.querySelector('.m-spot')
  let index=0,enabled=!motion.matches,raf=0,stopped=false
  function fit(){
    if(stopped)return
    // Шрифт Cor переменной ширины. Масштабируем строки вместе после его загрузки.
    title.style.removeProperty('--fit')
    const width=Math.max(...Array.from(title.querySelectorAll('b'),b=>b.offsetWidth))
    if(width>title.clientWidth-3)title.style.setProperty('--fit',Math.max(.45,(title.clientWidth-3)/width))
    hero.style.setProperty('--copy-end',(copy.offsetTop+copy.offsetHeight)+'px')
  }
  function update(){
    if(!scene)return
    const visible=!document.hidden && !info.open && sheet.getBoundingClientRect().top>Math.max(head.offsetHeight,innerHeight*.14)
    hero.classList.toggle('eq-live',enabled&&visible)
  }
  function tick(){
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;update()})
  }
  function control(){
    replay.title=enabled?'Приостановить анимацию':'Включить анимацию'
    replay.setAttribute('aria-label',replay.title)
    replay.querySelector('.m-motion-text').textContent=enabled?'Пауза':'Запустить'
    replay.querySelector('path').setAttribute('d',enabled?'M8 5v14M16 5v14':'M6 4l14 8-14 8z')
    update()
  }
  function preferences(){enabled=!motion.matches;control()}
  function change(step){
    index=(index+step+slots.length)%slots.length
    const slot=slots[index],n=slot.dataset.model
    hero.dataset.studio=n
    for(const el of stage.querySelectorAll('[data-model]'))el.hidden=el.dataset.model!==n
    info.setAttribute('aria-labelledby','m-name-'+n)
    spot.setAttribute('aria-label','Об аппарате — '+info.querySelector('.m-legend:not([hidden]) .label').textContent)
    hero.querySelector('.eq-counter').textContent=String(index+1).padStart(2,'0')+' / '+String(slots.length).padStart(2,'0')
    if(!motion.matches&&slot.animate)slot.querySelector('svg').animate([{opacity:.07,transform:'translateX('+step*6+'%)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.2,.72,.25,1)'})
    fit()
  }
  const resize=new ResizeObserver(()=>{fit();update()})
  resize.observe(hero)
  resize.observe(head)
  fit()
  document.fonts.ready.then(fit)
  if(scene){
    replay.hidden=false
    replay.onclick=()=>{enabled=!enabled;control()}
    for(const btn of hero.querySelectorAll('[data-step]'))btn.onclick=()=>change(+btn.dataset.step)
    spot.addEventListener('click',tick)
    info.addEventListener('close',tick)
    document.addEventListener('visibilitychange',update)
    window.addEventListener('scroll',tick,{passive:true})
    motion.addEventListener('change',preferences)
    control()
  }
  return ()=>{
    stopped=true
    resize.disconnect()
    window.removeEventListener('scroll',tick)
    document.removeEventListener('visibilitychange',update)
    motion.removeEventListener('change',preferences)
    cancelAnimationFrame(raf)
  }
}

// Блики следуют контурам стекла. Вне экрана часы SVG и CSS стоят.
function initGlass(stage){
 const hero=stage.querySelector('.ad-hero'), title=hero.querySelector('h1')
 const sheet=stage.nextElementSibling, guide=sheet.querySelector('[data-eq-guide]')
 const button=hero.querySelector('.m-replay'), light=hero.querySelector('.gs-light')
 let paused=false, disposed=false, frame=0, last
 function fit(){
  if(disposed)return
  title.style.removeProperty('--fit')
  const w=Math.max(...Array.from(title.querySelectorAll('b'),b=>b.offsetWidth))
  if(w>title.clientWidth-5)title.style.setProperty('--fit',Math.max(.32,(title.clientWidth-5)/w))
 }
 function sync(){
  if(disposed)return
  button.hidden=motion.matches
  const live=!paused&&!motion.matches&&!document.hidden&&sheet.getBoundingClientRect().top>Math.max(head.offsetHeight,innerHeight*.15)
  if(last===live)return
  last=live
  hero.classList.toggle('ad-live',live)
  if(light){
   if(live)light.unpauseAnimations?.()
   else light.pauseAnimations?.()
  }
 }
 function queue(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})
 }
 hero.querySelector('.m-guide').onclick=()=>{
  guide.focus({preventScroll:true})
  guide.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
 }
 button.onclick=()=>{
  paused=!paused
  button.setAttribute('aria-label',paused?'Продолжить анимацию':'Приостановить анимацию')
  button.querySelector('.m-motion-text').textContent=paused?'Продолжить':'Пауза'
  button.querySelector('path').setAttribute('d',paused?'M7 4l12 8-12 8z':'M8 5v14M16 5v14')
  sync()
 }
 addEventListener('scroll',queue,{passive:true})
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',sync)
 function resize(){fit();queue()}
 addEventListener('resize',resize)
 fit()
 document.fonts?.ready.then(fit)
 sync()
 return ()=>{
  disposed=true
  cancelAnimationFrame(frame)
  removeEventListener('scroll',queue)
  removeEventListener('resize',resize)
  document.removeEventListener('visibilitychange',sync)
  motion.removeEventListener('change',sync)
 }
}

const visitForm=$('#request-call'), box=$('#appointment'),who=$('#call-name'),phone=$('#call-phone'),agreed=$('#call-ok')
const what=$('#chooseService'),whom=$('#chooseDoctor'),where=$('#chooseBranch'),when=$('#visitWhen'),done=$('#ask-done'),more=$('#ask-more')
function pickText(el){return el.value?el.selectedOptions[0]?.textContent:''}
function profileOptions(target){
 const ids=new Set([whom.value,...(db.feeDoctors[what.value]||[])].filter(Boolean))
 target.replaceChildren()
 for(const key of ids){
   const a=document.createElement('a')
   a.href=url(key);a.className='med-name';a.textContent=ix[key].t
   a.target='_blank';a.rel='noopener'
   a.title='Открыть профиль в новой вкладке'
   target.append(a)
 }
}
function updateBrief(){
 const sites=db.locations[whom.value]||['ab','ba']
 for(const o of where.options){o.disabled=o.hidden=!!(o.value&&!sites.includes(o.value))}
 if(sites.length===1){where.value=sites[0];where.dataset.auto='yes'}
 else if(where.dataset.auto){where.value='';delete where.dataset.auto}
 where.disabled=sites.length===1
 profileOptions($('#ask-profiles'))
 const lines=[what.value?shortService():'',pickText(where),pickText(when)].filter(Boolean)
 const brief=$('#ask-brief');brief.replaceChildren(document.createTextNode(lines.length?lines.shift():'Уточнить детали визита'))
 if(lines.length){let s=document.createElement('small');s.textContent=lines.join(' · ');brief.append(s)}
}
function fillOptions(){
 if(what.length>1)return
 for(const kind of ['service','doctor']){
  const target=kind==='service'?what:whom
  for(const k of Object.keys(ix).filter(k=>ix[k].type===kind&&(kind!=='doctor'||db.locations[k])).sort((a,b)=>ix[a].t.localeCompare(ix[b].t,'ru')))
    target.add(new Option(ix[k].t,k))
 }
}
function shortService(){
 let label=pickText(what)
 if(!db.feeDoctors[what.value])return label
 const [name,price]=label.split(' · ')
 const subject=name.includes('Пучковой')?'Второе мнение по МРТ молочных желёз':name.split(':')[0]
 return [subject,price].filter(Boolean).join(' · ')
}
function clearCall(){
 $('#ask-profiles').replaceChildren();$('#result-profiles').replaceChildren();visitForm.reset();visitForm.hidden=false;done.hidden=true;more.open=false
 delete where.dataset.auto;where.disabled=false
 for(const item of box.querySelectorAll('.ask-error'))item.textContent=''
 for(const el of [who,phone,agreed])el.removeAttribute('aria-invalid')
 for(const option of what.querySelectorAll('[data-extra]'))option.remove()
}
function showAppointment(k){
 if(panel.open)panel.close()
 menu(false)
 clearCall();fillOptions()
 const key=k||currentPage
 if(db.locations[key])whom.value=key
 else if(ix[key]?.type==='service')what.value=key
 else if(key==='ab'||key==='ba')where.value=key
 else if(db.fees[key]||ix[key]?.type==='offer'){
  const option=new Option(db.fees[key]||ix[key].t,key);option.dataset.extra='';what.add(option);what.value=key
  if(db.feeDoctors[key])option.textContent=shortService()
 }
 updateBrief()
 if(!box.open)box.showModal()
 box.scrollTop=0;$('#ask-title').focus({preventScroll:true})
}
function booking(){
 if(box.open)box.close()
 if(currentPage==='p38'){
  const requested=solo?location.hash.split('!')[1]:location.hash.slice(1)
  requestAnimationFrame(()=>{if(currentPage==='p38')showAppointment(requested)})
 }
}
for(const el of [what,whom,where,when])el.addEventListener('change',updateBrief)
function checkContact(el){
 const kind=el.type
 const err=document.getElementById(el.getAttribute('aria-describedby'))
 let msg=''
 if(kind==='text'&&!/\p{L}/u.test(el.value.trim()))msg='Укажите, как к вам обращаться.'
 if(kind==='tel'&&!/^\+7\d{10}$/.test(el.value.replace(/[^\d+]/g,'')))msg='Введите номер целиком, включая код оператора.'
 if(kind==='checkbox'&&!el.checked)msg='Для заявки нужно ваше согласие.'
 err.textContent=msg;el.setAttribute('aria-invalid',msg?'true':'false')
 return !msg
}
function formatPhone(raw){
 let digits=raw.replace(/\D/g,'')
 if(digits.length>=11&&digits[0]==='8'||digits[0]==='7')digits=digits.slice(1)
 digits=digits.slice(0,10)
 if(!digits)return raw.trim()?'+7':''
 return '+7 ('+digits.slice(0,3)+(digits.length>3?') '+digits.slice(3,6):'')+(digits.length>6?'–'+digits.slice(6,8):'')+(digits.length>8?'–'+digits.slice(8,10):'')
}
function bindContacts(nameField,phone,consent){
phone.addEventListener('input',e=>{
 const raw=phone.value,pos=phone.selectionStart,tail=raw.slice(pos).replace(/\D/g,'').length
 if(raw==='+'||(/^\+7$/.test(raw)&&e.inputType==='deleteContentBackward'))phone.value=''
 else if(raw==='8'&&e.inputType==='insertText')phone.value='+7'
 else phone.value=formatPhone(raw)
 if(tail){let k=phone.value.length,r=tail;while(k>0&&r>0){if(/\d/.test(phone.value[--k]))r--}phone.setSelectionRange(k,k)}
})
for(const el of [nameField,phone,consent])el.addEventListener('input',()=>{if(el.getAttribute('aria-invalid')==='true')checkContact(el)})
}
bindContacts(who,phone,agreed)
visitForm.addEventListener('submit',e=>{
 e.preventDefault()
 const errors=[who,phone,agreed].filter(el=>!checkContact(el))
 if(errors.length){errors[0].focus();return}
 $('#ask-result').textContent=[who.value.trim(),phone.value,...[what,where,when].map(pickText)].filter(Boolean).join('\n')
 profileOptions($('#result-profiles'));visitForm.hidden=true;done.hidden=false;box.scrollTop=0;done.querySelector('h2').focus({preventScroll:true})
})
$('#edit-request').onclick=()=>{done.hidden=true;visitForm.hidden=false;box.scrollTop=0;who.focus()}
box.querySelector('.ask-x').onclick=()=>box.close()
box.addEventListener('close',()=>{if(!box.open){clearCall();$('#ask-result').textContent=''}})
box.addEventListener('click',e=>{if(e.target!==box)return;const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()})
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button')
 if(!el||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return
 const ref=el.getAttribute('href')||''
 if(!el.hasAttribute('data-choice')&&!el.hasAttribute('data-book')&&ref!==url('p38')&&!ref.startsWith(url('p38')+(solo?'!':'#')))return
 e.preventDefault();e.stopImmediatePropagation()
 showAppointment(el.dataset.choice||ref.split(solo?'!':'#')[1]||'')
},true)

// Закрепляем только полностью просмотренные блоки. На длинном экране
// нижний край статьи остаётся виден, пока его не накроет форма.
let storySize
function initCallback(){
 storySize?.disconnect()
 const stack=main.querySelector('.story-stack')
 if(stack&&typeof ResizeObserver!=='undefined'){
  const measure=block=>block.style.setProperty('--block-height',block.offsetHeight+'px')
  storySize=new ResizeObserver(items=>items.forEach(entry=>measure(entry.target)))
  for(const block of stack.querySelectorAll('#about,#journal')){
   measure(block)
   storySize.observe(block)
  }
  stack.classList.add('measured')
  stack.addEventListener('focusin',e=>{
   if(motion.matches||!e.target.matches(':focus-visible'))return
   const part=e.target.closest('#about,#journal')
   if(!part)return
   const r=e.target.getBoundingClientRect()
   if(r.bottom>part.nextElementSibling.getBoundingClientRect().top||r.top<head.offsetHeight){
    const local=r.top-part.getBoundingClientRect().top
    const origin=stack.getBoundingClientRect().top+scrollY+(part.id==="journal"?part.previousElementSibling.offsetHeight:0)
    scrollTo({top:Math.max(0,origin+local-innerHeight*.42),behavior:'instant'})
   }
  })
 }
 const form=main.querySelector('#callback-form')
 if(!form)return
 const nameField=$('#callback-name'),numberField=$('#callback-phone'),consent=$('#callback-ok')
 const result=$('#callback-result'),summary=main.querySelector('.callback-done')
 const fields=[nameField,numberField,consent]
 bindContacts(...fields)
 form.addEventListener('submit',e=>{
  e.preventDefault()
  numberField.value=formatPhone(numberField.value)
  const invalid=fields.filter(el=>!checkContact(el))
  if(invalid.length){invalid[0].focus();return}
  // В демоверсии заявка существует только на текущем экране.
  const choice=form.dataset.doctor,time=$('#callback-time').value.trim()
  result.replaceChildren()
  if(choice&&ix[choice]){
   const link=document.createElement('a')
   link.textContent=ix[choice].t;link.href='#specialist-info';link.className='med-name'
   result.append(link)
  }
  for(const text of [nameField.value.trim(),numberField.value,time?'Время звонка — '+time:''].filter(Boolean)){
   const line=document.createElement('div');line.textContent=text;result.append(line)
  }
  form.hidden=true;summary.hidden=false
  const title=summary.querySelector('h3')
  title.focus({preventScroll:true})
  if(title.getBoundingClientRect().top<head.offsetHeight)summary.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})
 })
 $('#callback-edit').onclick=()=>{
  summary.hidden=true;form.hidden=false;result.replaceChildren();nameField.focus()
 }
}

// Для длинных списков задержка считается только в пределах видимой группы.
let revealObserver
function initEntrances(){
 revealObserver?.disconnect()
 if(!('IntersectionObserver' in window)||!Element.prototype.animate||motion.matches||currentPage==='home')return
 const body=main.querySelector('.l7-sheet')
 if(!body)return
 const timing='cubic-bezier(.19,.78,.2,1)'
 function reveal(entries){
   let slot=0
   for(const hit of entries){
     if(!hit.isIntersecting)continue
     const node=hit.target
     revealObserver.unobserve(node)
     if(motion.matches||!node.isConnected||node.matches(':focus-within')||node.closest('details:not([open])'))continue
     const box=hit.boundingClientRect
     if(box.bottom<=head.offsetHeight||box.top<0)continue
     const card=node.matches('.human,.strip,.gallery button,.report,.callbox')
     const title=node.matches('h2,h3,.peopleHeading,.label')
     const delay=Math.min(slot++,3)*(card?75:48)
     const from=card?{opacity:0,transform:'translateY(36px) scale(.976)'}:
       {opacity:0,transform:'translateY('+(title?28:19)+'px)'}
     node.animate([from,{opacity:1,transform:'none'}],{delay,duration:card?910:title?835:640,easing:timing,fill:'backwards'})
     if(card){
       const image=node.querySelector('img')
       if(image)image.animate([{transform:'scale(1.08)'},{transform:'scale(1)'}],{delay,duration:1160,easing:timing,fill:'backwards'})
     }
   }
 }
 revealObserver=new IntersectionObserver(reveal,{rootMargin:'0px 0px -2% 0px',threshold:0})
 const selector='.human,.strip,.gallery button,.report,.callbox,.peopleHeading,.next>h2,.duo>div>h2,.duo>div>p,.duo>div>details,.duo>div>.authline,.duo>div>.flex,.fgroup>h3,.frow,.fees>.fee,.lines>.srow,.rad>.ray,.filterbar,.shortcuts,.addresses article,.sitemap>details,.inpage>details,.duo>div>img,.inpage>h2'
 body.querySelectorAll(selector).forEach(el=>revealObserver.observe(el))
}
main.addEventListener('toggle',e=>{
 const el=e.target
 if(!el.matches('details[open]')||motion.matches||!el.animate||currentPage==='home')return
 const part=el.querySelector(':scope>ol,:scope>div')
 if(part)part.animate([{opacity:.15,transform:'translateY(-9px)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.19,.78,.2,1)'})
},true)
main.addEventListener('click',e=>{
 const link=e.target.closest('a[href="#specialist-info"]')
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 const dest=main.querySelector('#specialist-info')
 if(!dest)return
 e.preventDefault()
 dest.focus({preventScroll:true})
 dest.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
})

function post(){
 document.querySelectorAll('main h1').forEach(el=>el.classList.toggle('lengthy',el.textContent.length>55));
 if(currentPage==='home')all('main .next, main .duo, main .features').forEach(el=>el.classList.add('rise'));
 const lang=$('main .crumb');if(lang)lang.setAttribute('aria-label','Навигация по разделам');
 if($('.floral')&&!$('.floral .bloom'))$('.floral').innerHTML=db.flower;
 all('a[href^="https://"]').forEach(e=>{e.target='_blank';e.rel='noopener noreferrer'});
 all('[data-choice]').forEach(b=>{if(b.dataset.choice)b.href=url('p38')+(solo?'!':'#')+b.dataset.choice});
 root.classList.toggle('subpage',currentPage!=='home');document.title=ix[currentPage].title;
 if(solo)document.body.dataset.key=currentPage;document.body.dataset.type=ix[currentPage].type;
 document.querySelectorAll('nav a').forEach(a=>{if(a.getAttribute('href')===url(currentPage))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 setupStage();orient();filter();initEntrances();booking();initCallback();if($('#mainFind'))searchTo($('#mainFind'),$('#mainResults'));
}
function show(k,animate=true){
 if(!ix[k])k='p20';
 if(panel.open)panel.close();menu(false);
 currentPage=k;
 let html=window.L7inline.html[k];
 main.innerHTML=html.replace(/@@([A-Za-z0-9]+)@@/g,(_,n)=>window.L7inline.assets[n]);
 scrollTo({top:0,behavior:'instant'});post();if(animate)main.focus({preventScroll:true});if(animate&&!motion.matches&&main.animate)main.animate([{opacity:.5},{opacity:1}],{duration:300,easing:'ease-out'});
}
function route(first=false){
 if(!solo)return;
 const hash=location.hash;
 if(hash&&!hash.startsWith('#/')){if(first||!document.getElementById(hash.slice(1)))show('home',false);let e=document.getElementById(hash.slice(1));if(e)e.scrollIntoView({behavior:motion.matches?'instant':'smooth'});return}
 let path=hash.slice(2).split('!')[0].replace(/\/$/,'');
 let next=Object.hasOwn(byPath,path)?byPath[path]:'p20';
 if(first&&!path){show('home',false);try{history.replaceState({l7page:'home'},'')}catch(e){}if(hash.endsWith('!again'))welcome(true);return}
 const back=history.state?.l7page===next;
 show(next,!first&&!back);
 if(back)restorePage();
 else try{history.replaceState({l7page:next},'')}catch(e){}
 if(hash.endsWith('!again'))welcome(true)
}
document.addEventListener('keydown',e=>{
 if(!opening.hidden&&(e.key==='Escape'||e.key==='Tab'))hideOpening();
 if(e.key==='Escape'&&head.classList.contains('open')){menu(false);burger.focus()}
});
$('.x').onclick=()=>panel.close();
document.addEventListener('click',e=>{
 if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left){panel.close();return}
 const el=e.target.closest('button,a');
 if(el?.matches('.skip')){e.preventDefault();main.focus({preventScroll:true});main.scrollIntoView({behavior:'instant'});return}
 if(el===burger){menu(!head.classList.contains('open'));return}
 menu(false);if(!el)return;let d=el.dataset;
 if(solo&&el.matches('a[href^="#/"]'))rememberPage();
 if(solo&&el.matches('a[href="#directionList"]')){e.preventDefault();$('#directionList')?.scrollIntoView({behavior:motion.matches?'instant':'smooth'});return}
 if(el.closest('dialog')&&el.matches('a'))panel.close();
 if(el===skip){hideOpening();return}
 if(el.id==='replay'){
  if(currentPage==='home')welcome(true);else go('home',solo?'!again':'#again');
  return
 }
 if('book'in d){showAppointment();return}
 if('search'in d){find();return}
 if('print'in d){const more=all('main details:not([open])');more.forEach(s=>s.open=true);window.addEventListener('afterprint',()=>more.forEach(s=>s.open=false),{once:true});window.print();return}
 if('preview'in d){$('#panelTitle').textContent='Галерея L7';inside.replaceChildren(el.querySelector('img').cloneNode(true));panel.showModal();panel.scrollTop=0}
 if(solo&&el.matches('a')&&el.getAttribute('href')===location.hash&&location.hash.startsWith('#/'))scrollTo({top:0,behavior:'smooth'})
});
if(solo){try{history.scrollRestoration='manual'}catch(e){}route(true);addEventListener('hashchange',()=>route(false))}else post();
opening.dataset.managed='yes';if(!opening.hidden)welcome(false);else if(!solo&&currentPage==='home'&&location.hash==='#again')welcome(true);
})();
