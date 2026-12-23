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
 if(scrollY<h+120)hero.style.setProperty('--arch',Math.min(1,scrollY/(h*.64))*Math.min(106,innerWidth*.095)+'px');
 if(scrollY<h+100)hero.style.setProperty('--shift',Math.min(115,scrollY*(innerWidth<761 ? .06 : .19))+'px');
 if(v.top<h+20&&v.bottom>0&&!short.matches){
  let entry=cap((v.top-top)/a),t=cap((top-v.top)/Math.max(1,v.height-a)),k=cap((entry-.08)/.92);
  visit.style.setProperty('--slice',(k*15)+'%');visit.style.setProperty('--bend',(k*230)+'px');visit.style.setProperty('--zoom',(1+(.5-Math.abs((t*3)%1-.5))*.11));scene(Math.min(2,Math.floor(t*3)));
 }
 if(g.top<h&&g.bottom>0){let u=cap((g.top-h*.12)/(h*.88));group.style.setProperty('--side',(u*u*28)+'%');group.style.setProperty('--round',(u*u*360)+'px');group.style.setProperty('--mag',1+u*.19)}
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
function searchTo(input,out){
 const popular=['s143','s83','s78','s76','prices','team','p23','after','p20'];
 const sort={service:2,doctor:3,hub:4,cat:5,profession:6,page:7,article:8,news:9,press:10,archive:15};
 const index=Object.entries(ix).map(([k,v])=>[k,clean(v.t),clean(v.t+' '+(v.extra||'')),sort[v.type]||7]);
 function run(limit=35){let q=input.value.trim().split(/\s+/).map(clean).filter(Boolean);let found=q.length?index.filter(t=>q.every(w=>t[2].includes(w))).sort((a,b)=>{const score=x=>x[3]+(q.every(w=>x[1].includes(w))?0:30)+(x[1].startsWith(q[0])?0:10);return score(a)-score(b)}).map(x=>x[0]):popular;
 out.innerHTML='<p class="note">'+(q.length?'Найдено '+found.length:'Часто ищут')+'</p>'+found.slice(0,limit).map(k=>'<a class="match" href="'+url(k)+'">'+escape(ix[k].t)+'<small>'+escape(ix[k].label)+'</small></a>').join('')+(found.length?'':'<p>Попробуйте другое слово или позвоните в центр.</p><a class="link" href="tel:+79285992214">+7 (928) 599-22-14</a>');
 if(found.length>limit){let b=document.createElement('button');b.type='button';b.className='link';b.textContent='Ещё результаты';b.onclick=()=>run(limit+40);out.append(b)}}
 input.oninput=()=>run();run()
}
function find(){
 $('#panelTitle').textContent='Поиск по сайту';inside.innerHTML='<label class="find"><input type="search" autocomplete="off" aria-label="Поиск" placeholder="Услуга, врач или вопрос"></label><div class="results" aria-live="polite"></div>';
 panel.showModal();panel.scrollTop=0;let input=$('.inside input');searchTo(input,$('.results'));input.focus()
}
function booking(){
 const field=$('#chooseService'),doctor=$('#chooseDoctor'),branch=$('#chooseBranch');
 if(!field)return;
 const list=type=>Object.keys(ix).filter(k=>ix[k].type===type).sort((a,b)=>ix[a].t.localeCompare(ix[b].t,'ru'));
 function opt(parent,k,t){let o=document.createElement('option');o.value=k;o.textContent=t;parent.append(o)}
 const subset=[...new Set(['s143','s83','s78','s76','s81','s71','again',...list('service'),'p59','p60'])];
 subset.forEach(k=>opt(field,k,ix[k].t));list('doctor').filter(j=>!['d37','d38','d39','d40','d41'].includes(j)).forEach(j=>opt(doctor,j,ix[j].t));
 let k=solo?location.hash.split('!')[1]:location.hash.slice(1);if(k&&k.startsWith('fee')&&db.fees[k]){opt(field,k,db.fees[k]);field.value=k}else if(subset.includes(k))field.value=k;else if(k==='ab'||k==='ba')branch.value=k;else if(ix[k]?.type==='doctor')doctor.value=k;
 function sync(){if(db.assigned.includes(field.value))doctor.selectedIndex=0;let s=[field,doctor,branch].map(x=>x.value?x.selectedOptions[0].textContent:'').filter(Boolean);
 $('.summary').innerHTML=s.length?s.map(txt=>'<div>'+escape(txt)+'</div>').join(''):'<div>Помощь администратора</div>';
 let rate=db.rates[field.value]?.[doctor.value],price=doctor.value?rate:ix[field.value]?.price;
 if(price)$('.summary').innerHTML+='<small>По прайсу '+escape(price)+'. Итоговую цену уточните у администратора.</small>';
 doctor.disabled=db.assigned.includes(field.value);if(doctor.disabled)doctor.options[0].textContent='Указан в позиции прайса';else doctor.options[0].textContent='Помогите выбрать';
 if(doctor.value&&field.value&&!rate)$('.summary').innerHTML+='<small>Уточните у администратора, проводит ли специалист эту услугу и сколько стоит приём.</small>'}
 for(let f of [field,doctor,branch])f.onchange=sync;
 $('[data-clear]').onclick=()=>{field.selectedIndex=doctor.selectedIndex=branch.selectedIndex=0;sync()};sync()
}
function post(){
 document.querySelectorAll('main h1').forEach(el=>el.classList.toggle('lengthy',el.textContent.length>55));
 all('main .next, main .duo, main .features').forEach(el=>el.classList.add('rise'));
 const lang=$('main .crumb');if(lang)lang.setAttribute('aria-label','Навигация по разделам');
 if($('.floral')&&!$('.floral .bloom'))$('.floral').innerHTML=db.flower;
 all('a[href^="https://"]').forEach(e=>{e.target='_blank';e.rel='noopener noreferrer'});
 all('[data-choice]').forEach(b=>{if(b.dataset.choice)b.href=url('p38')+(solo?'!':'#')+b.dataset.choice});
 root.classList.toggle('subpage',currentPage!=='home');document.title=ix[currentPage].title;
 if(solo)document.body.dataset.key=currentPage;document.body.dataset.type=ix[currentPage].type;
 document.querySelectorAll('nav a').forEach(a=>{if(a.getAttribute('href')===url(currentPage))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 orient();filter();booking();if($('#mainFind'))searchTo($('#mainFind'),$('#mainResults'));
}
function show(k,animate=true){
 if(!ix[k])k='p20';
 if(panel.open)panel.close();menu(false);
 currentPage=k;
 let html=window.L7inline.html[k];
 main.innerHTML=html.replace(/@@([A-Za-z0-9]+)@@/g,(_,n)=>window.L7inline.assets[n]);
 scrollTo({top:0,behavior:'instant'});post();if(animate)main.focus({preventScroll:true});if(animate&&!motion.matches&&main.animate)main.animate([{opacity:.18,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:600,easing:'cubic-bezier(.16,.78,.18,1)'});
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
 if('book'in d){if(currentPage==='p38'){$('#chooseService').focus()}else go('p38');return}
 if('search'in d){find();return}
 if('print'in d){const more=all('main details:not([open])');more.forEach(s=>s.open=true);window.addEventListener('afterprint',()=>more.forEach(s=>s.open=false),{once:true});window.print();return}
 if('preview'in d){$('#panelTitle').textContent='Галерея L7';inside.replaceChildren(el.querySelector('img').cloneNode(true));panel.showModal();panel.scrollTop=0}
 if(solo&&el.matches('a')&&el.getAttribute('href')===location.hash&&location.hash.startsWith('#/'))scrollTo({top:0,behavior:'smooth'})
});
if(solo){try{history.scrollRestoration='manual'}catch(e){}route(true);addEventListener('hashchange',()=>route(false))}else post();
opening.dataset.managed='yes';if(!opening.hidden)welcome(false);else if(!solo&&currentPage==='home'&&location.hash==='#again')welcome(true);
})();
