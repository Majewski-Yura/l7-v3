'use strict';
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[-–,.]/g,' ');
const panel=$('#panel'), body=$('#panel-body'), title=$('#panel-title');
const branchNames=['Любой филиал','ул. Абубакарова, 74','ул. Батырая, 88'];
let stack=[];
function menuHasFocus(b){return document.getElementById(b.dataset.menu).contains(document.activeElement)}
function closeMenus(){
  $$('[data-menu]').forEach(b=>{if(menuHasFocus(b))b.focus({preventScroll:true});b.setAttribute('aria-expanded','false');document.getElementById(b.dataset.menu).hidden=true});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});
document.addEventListener('focusin',e=>{if(!e.target.closest('.nav-item'))closeMenus()});
function show(name,html){
  if(panel.open){
    stack.push({name:title.textContent,nodes:[...body.childNodes],scroll:panel.scrollTop,focus:document.activeElement});
  }else stack=[];
  title.textContent=name;
  body.innerHTML=html;
  $('#return').hidden=!stack.length;
  if(!panel.open)panel.showModal();
  $('#dismiss').focus({preventScroll:true});
  panel.scrollTop=0;
}
$('#return').onclick=()=>{
  const last=stack.pop();
  title.textContent=last.name;
  body.replaceChildren(...last.nodes);
  $('#return').hidden=!stack.length;
  last.focus.focus({preventScroll:true});
  panel.scrollTop=last.scroll;
};
$('#dismiss').onclick=()=>panel.close();
panel.onclick=e=>{
 if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}
};
const row=(data,text,end='')=>'<button class="row" '+data+'><span>'+text+'</span>'+end+icon('up')+'</button>';
const options=(list,first)=>'<option value="">'+first+'</option>'+list.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('');
const groupOrder=[13,0,1,2,4,8,6,7,9,3,5,10,11,12];
const specialties=$$('[data-spec]').map(tab=>tab.dataset.spec).filter(Boolean);
const belongs=(person,filter)=>!filter||person.group===filter||person.specs.includes(filter);
const byRole=filter=>filter==='Руководство'||filter==='Заведующие';
const photo=d=>'<img data-person="'+esc(d.slug)+'" src="assets/img/'+d.image+'" alt="" loading="lazy">';
const specText=(d,filter='')=>d.role&&(byRole(filter)||!d.specs.length||(!filter&&d.group==='Руководство'))?d.role:d.specs.map((label,i)=>i?label[0].toLowerCase()+label.slice(1):label).join(', ');
// Используем только тарифы с однозначной связью врача и специальности.
function docRate(d,focusSpec=""){
 const hits=fees.filter(([group,,label])=>[13,2].includes(group)&&/^(экспертный )?прием врача /i.test(norm(label))&&label.includes(d.name));
 if(hits.length!==1||focusSpec&&focusSpec!==(hits[0][0]===2?'Гинеколог':'Маммолог'))return 'Стоимость уточнит администратор';
 const [group,,label,cost]=hits[0];
 const name=group===2?'Приём гинеколога':label.startsWith('Экспертный')?'Экспертный приём':'Приём маммолога';
 return name+' · '+money(cost);
}
const heading=d=>esc(d.name).replace(' ','<br>');
const highlights=['nurieva','saidova-aminat-shamilovna','magomedova-madina-abdulhalimovna','ramazanova',
 'tamaeva-fatima-arslanovna','tereschenko','shejhmagomedova-zaira-adamovna','djabaevam','labazanovam','rasulovaraisat'];
const displayOrder=[...new Set([...highlights.map(slug=>doctors.findIndex(d=>d.slug===slug)),...doctors.keys()])];
const crops={
 "tereschenko": "--zoom:1.61;--pos:25%;--x:42%",
 "shejhmagomedova-zaira-adamovna": "--zoom:1.22;--pos:48%;--x:53%",
 "nurieva": "--zoom:1.8;--pos:29%;--x:53%",
 "saidova-aminat-shamilovna": "--zoom:1.31;--pos:44%;--x:50%",
 "ramazanova": "--zoom:1.1;--pos:32%;--x:50%",
 "magomedova-madina-abdulhalimovna": "--pos:22%",
 "surkhayeva": "--zoom:2.12;--pos:55%;--x:1%",
 "shaxcinova": "--zoom:2.02;--pos:49%;--x:17%",
 "dalgatova-soltanat-ibragimovna": "--zoom:1.48;--pos:46%;--x:90%",
 "tamaeva-fatima-arslanovna": "--pos:5%",
 "murachuev-mirza-azhubovich": "--zoom:3.1;--pos:2%;--x:52%",
 "babaeva": "--zoom:2.02;--pos:30%;--x:65%",
 "daitgadzhieva-aminat-magomedovna": "--zoom:1.12;--pos:36%;--x:53%",
 "dalgatova-patimat-omardibirovna": "--zoom:1.14;--pos:37%;--x:49%",
 "zakarzhaeva-zaira-magadovna": "--zoom:1.75;--pos:31%;--x:49%",
 "ildarova": "--zoom:1.56;--pos:32%;--x:49%",
 "ismailova": "--zoom:1.32;--pos:32%;--x:55%",
 "magomedov-omardibir-magomedovich": "--zoom:1.67;--pos:47%;--x:47%",
 "magomedova-dzhamilya-asadulaevna": "--zoom:1.37;--pos:45%;--x:21%",
 "muslimova-batibat-magomedaripovna": "--zoom:1.57;--pos:23%;--x:53%",
 "omarova": "--zoom:2.17;--pos:32%;--x:70%",
 "omarovaoksana": "--zoom:1.12;--pos:49%;--x:52%",
 "syleimanova": "--zoom:1.13;--pos:37%;--x:53%",
 "tagirova-ajsha-gadzhievna": "--zoom:2.11;--pos:42%;--x:34%",
 "djabaevam": "--zoom:1.23;--pos:28%;--x:47%",
 "labazanovam": "--zoom:1.61;--pos:22%;--x:48%",
 "rasulovaraisat": "--zoom:1.76;--pos:23%;--x:34%"
};
let specialty='',offset=0;
const pageSize=()=>matchMedia('(max-width:620px)').matches?1:matchMedia('(max-width:940px)').matches?2:3;
let count=pageSize();
function matchingDoctors(){
 return displayOrder.filter(id=>belongs(doctors[id],specialty));
}
// Короткие подписи для карточек. Полная должность остаётся в профиле.
const teamLabels={
 'tamaeva-fatima-arslanovna':['Основатель L7 · к.м.н.','Основатель сети L7, врач УЗД-онколог, к.м.н.',['Онкология','Рентгенология','УЗИ']],
 tereschenko:['Медицинский директор','Медицинский директор Маммологического центра L7',['Руководство','Организация работы центра']],
 'shejhmagomedova-zaira-adamovna':['Хирург · Диагност','Мед. директор сети L7, врач УЗИ, рентгенолог, хирург',['УЗИ','Рентгенология','Хирургия']],
 djabaevam:['Директор по развитию','Директор по развитию сети клиник L7',['Руководство','Развитие сети']],
 labazanovam:['Управляющая сетью','Управляющая сетью клиник L7',['Руководство','Управление']],
 rasulovaraisat:['Контент-отдел','Руководитель контент-отдела сети клиник L7',['Руководство','Контент']],
 nurieva:['Заведующая отделением','Онколог-маммолог, специалист по дерматоскопии и грудному вскармливанию',['Маммология','Онкология','Дерматоскопия']],
 'saidova-aminat-shamilovna':['Онколог-маммолог','Онколог-маммолог, рентгенолог, врач УЗИ',['Маммология','Рентгенология','УЗИ']],
 'magomedova-madina-abdulhalimovna':['Гинеколог · к.м.н.','Гинеколог-эндокринолог, кандидат медицинских наук',['Гинекология','Эндокринология']],
 ramazanova:['Заведующая службой','Эндокринолог, диетолог, заведующая эндокринологической службой',['Эндокринология','Диетология']],
 'mutalimova-kamila-bagautdinovna':['Руководитель отделения УЗИ','Врач ультразвуковой диагностики, рентгенолог, онколог',['УЗИ','Рентгенология','Онкология']],
 'ahmedova-zaira-magomedovna':['Высшая категория','Врач ультразвуковой диагностики высшей категории',['УЗИ']],
 'gadzhieva-madina-halilbegovna':['Врач УЗИ · Рентгенолог','Специалист по ультразвуковой и интервенционной диагностике',['УЗИ','Рентгенология','Ревматология']],
 'magomedov-omardibir-magomedovich':['Доцент · к.м.н.','Маммолог высшей категории, кандидат медицинских наук',['Маммология']],
 'magomedova-dzhamilya-asadulaevna':['Онколог-маммолог','Онколог-маммолог, рентгенолог, врач УЗИ',['Маммология','Рентгенология','УЗИ']],
 'tagirova-ajsha-gadzhievna':['Гинеколог · д.м.н.','Гинеколог-хирург, онколог, маммолог, доктор медицинских наук',['Гинекология','Онкология','Маммология']],
 shaxcinova:['Акушер-гинеколог · к.м.н.','Акушер-гинеколог, заслуженный работник здравоохранения РД',['Акушерство','Гинекология']]
};
const fieldLabels={'Маммолог':'Маммология','Гинеколог':'Гинекология','Эндокринолог':'Эндокринология','Невролог':'Неврология','Рентгенолог':'Рентгенология','Врач УЗИ':'УЗИ'};
function cardContent(d){
 if(teamLabels[d.slug])return teamLabels[d.slug];
 const tags=d.specs.map(k=>fieldLabels[k]||k);
 for(const [match,label] of [[/онколог/i,'Онкология'],[/хирург/i,'Хирургия'],[/акушер/i,'Акушерство'],[/ботулино/i,'Ботулинотерапия'],[/грудному/i,'Грудное вскармливание'],[/онкодерматолог/i,'Онкодерматология']]){
  if(match.test(d.desc)&&tags.length<3)tags.push(label);
 }
 return [d.specs[0],d.desc.replace('акушер- гинеколог','акушер-гинеколог'),tags];
}
function renderDoctors(){
 const selected=matchingDoctors();
 const grouped=byRole(specialty);
 const results=$('#featured');
 results.innerHTML=selected.slice(offset,offset+count).map(id=>{
  const d=doctors[id],bio=grouped||!d.specs.length;
  const [badge,description,tags]=cardContent(d);
  const price=bio?'':docRate(d,specialty).split(' · ')[1];
  const experience=clinicalExperience[d.slug];
  const info=[price,experience?'Стаж '+experience:''].filter(Boolean);
  const meta=info.length?info.join('  ·  '):d.group==='Руководство'?'Руководство L7':'Цена по запросу';
  const attr='data-specialty="'+esc(specialty)+'"';
  const link=bio?'':'<button class="book-doc" '+attr+' data-docbook="'+id+'" aria-label="Записаться — '+esc(d.name)+'">Записаться '+icon('up')+'</button>';
  return '<article class="specialist">'+
   '<div class="portrait" style="'+(crops[d.slug]||'')+'">'+photo(d)+'<span class="post">'+esc(badge)+'</span></div>'+
   '<div class="details"><span class="fee-line">'+esc(meta)+'</span>'+link+'</div>'+
   '<h3><button class="doc-card" '+attr+' data-doctor="'+id+'"><b>'+esc(d.name)+'</b></button></h3>'+
   '<small>'+esc(description).replace(/ L7/g,'&nbsp;L7')+'</small>'+
   '<div class="doc-tags">'+tags.map(tag=>'<span>'+esc(tag)+'</span>').join('')+'</div></article>';
 }).join('');
 const pages=Math.ceil(selected.length/count);
 $('.team-nav').hidden=pages<=1;
 $('#team-page').textContent=[Math.floor(offset/count)+1,pages].map(n=>String(n).padStart(2,'0')).join(' / ');
}
const select=$('#doc-filter'),bar=$('.specialties'),list=$('#featured');
const tabs=$$('[data-spec]'),indicator=document.createElement('span');
indicator.className='tab-line';
indicator.setAttribute('aria-hidden','true');
bar.append(indicator);
const motionOK=()=>!calm.matches&&!!Element.prototype.animate;
const ease='cubic-bezier(.2,.72,.18,1)';
function moveIndicator(from){
 const active=bar.querySelector('[aria-pressed=true]');
 if(!bar.offsetWidth||!active)return;
 indicator.getAnimations().forEach(a=>a.cancel());
 indicator.style.left=active.offsetLeft+'px';
 indicator.style.width=active.offsetWidth+'px';
 indicator.style.top=active.offsetTop+'px';
 indicator.style.height=active.offsetHeight+'px';
 if(!from?.width||!motionOK())return;
 const dest=indicator.getBoundingClientRect(),dx=from.left-dest.left,dy=from.top-dest.top;
 indicator.animate([
  {transform:'translate('+dx+'px,'+dy+'px) scaleX('+from.width/dest.width+')'},
  {transform:'translate(0,0) scaleX(1)'}
 ],{duration:460,easing:ease});
}
const barSize=new ResizeObserver(()=>moveIndicator());
barSize.observe(bar);
document.fonts.ready.then(()=>moveIndicator());

// Переключение происходит внутри рамки портрета. Кнопки и данные
// принадлежат только текущему фильтру, прежние фото декоративны.
function changePortraits(previous,direction,start=0){
 if(!motionOK())return;
 const cards=Array.from(list.children).slice(start);
 cards.forEach((card,i)=>{
  const delay=(direction>0?i:cards.length-i-1)*(cards.length>4?36:62);
  const frame=card.querySelector('.portrait'),img=frame.querySelector('img'),last=previous[i];
  const play=(el,frames,duration,offset=0)=>el.animate(frames,{duration,easing:ease,delay:delay+offset,fill:'backwards'});
  img.loading='eager';
  if(last?.src!==img.src){
   if(last?.complete&&last.naturalWidth){
    // Два соседних кадра одной ленты перемещаются вместе без наложения лиц.
    const reel=document.createElement('span');
    reel.className='portrait-reel';
    const cell=image=>{
     const slot=document.createElement('span');
     slot.append(image);
     return slot;
    };
    last.className='retiring';
    last.setAttribute('aria-hidden','true');
    const pair=[cell(last),cell(img)];
    reel.append(...(direction>0?pair:pair.reverse()));
    frame.prepend(reel);
    const frames=[{transform:'translateY(0)'},{transform:'translateY(-50%)'}];
    const a=reel.animate(direction>0?frames:frames.reverse(),{
     duration:570,delay,easing:'cubic-bezier(.62,.02,.17,1)',fill:'both'
    });
    a.oncancel=a.onfinish=()=>{
     if(reel.isConnected)reel.replaceWith(img);
    };
   }else{
    play(img,[{scale:1.045},{scale:1}],530);
   }
   play(frame.querySelector('.post'),[{transform:'translateY(5px)'},{transform:'none'}],310,245);
  }
  card.querySelectorAll('.details,.doc-card b,small,.doc-tags').forEach((el,k)=>{
   play(el,[{translate:'0 8px'},{translate:'0 0'}],350,195+k*30);
  });
 });
}
function updateTeam(value,next,direction){
 const previous=$$('#featured .portrait img:not(.retiring)');
 const from=indicator.getBoundingClientRect();
 previous.forEach(img=>{
  const cs=getComputedStyle(img);
  img.style.transform=cs.transform;
  img.style.objectPosition=cs.objectPosition;
  img.style.maskPosition=cs.maskPosition;
  img.style.transformOrigin=cs.transformOrigin;
 });
 specialty=value;
 offset=next;
 select.value=value;
 tabs.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.spec===value)));
 moveIndicator(from);
 renderDoctors();
 changePortraits(previous,direction);
}
function filterDoc(value){
 if(specialty===value&&offset===0)return;
 const direction=tabs.findIndex(b=>b.dataset.spec===value)<tabs.findIndex(b=>b.dataset.spec===specialty)?-1:1;
 updateTeam(value,0,direction);
}
tabs.forEach(button=>{
 if(button.dataset.spec)select.add(new Option(button.textContent,button.dataset.spec));
 button.onclick=()=>filterDoc(button.dataset.spec);
});
select.onchange=()=>filterDoc(select.value);
function advanceTeam(step){
 const pages=Math.ceil(matchingDoctors().length/count);
 if(pages<2)return;
 updateTeam(specialty,((Math.floor(offset/count)+step+pages)%pages)*count,step);
}
$('#prev-docs').onclick=()=>advanceTeam(-1);
$('#more-docs').onclick=()=>advanceTeam(1);
window.addEventListener('resize',()=>{
 if(pageSize()===count)return;
 count=pageSize();
 offset=Math.floor(offset/count)*count;
 renderDoctors();
});
let finger;
list.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
list.addEventListener('touchcancel',()=>finger=null,{passive:true});
list.addEventListener('touchend',e=>{
 if(!finger)return;
 const end=e.changedTouches[0],dx=end.clientX-finger.clientX,dy=end.clientY-finger.clientY;
 finger=null;
 if(Math.abs(dx)>42&&Math.abs(dx)>2*Math.abs(dy))advanceTeam(dx<0?1:-1);
},{passive:true});
renderDoctors();

const aliases={
 0:'цифровая маммография',1:'маммография с ии',
 8:'3d узи груди abus молочных желез',9:'3d узи груди abus молочных желез',
 10:'узи молочных желез',100:'прием гинеколога',
 159:'прием эндокринолога',290:'прием маммолога'
};
function catalogue(mode,group=''){
 const docs=mode==='doctors',all=mode==='search',list=docs?specialties:groups;
 const header=docs?'Команда L7':all?'Поиск':mode==='services'?'Все услуги':'Услуги и цены';
 show(header,'<div class="filters"><input id="query" type="search" aria-label="Поиск" placeholder="'+(docs?'Фамилия, должность или специальность':all?'Услуга, врач или адрес':'Найти услугу, например УЗИ')+'">'+(all?'':'<select aria-label="Фильтр" id="filter">'+options(list,docs?'Вся команда':'Все направления')+'</select>')+'</div><div id="results"></div>');
 const query=$('#query'),filter=$('#filter'),results=$('#results');
 if(filter)filter.value=group;
 function render(){
  const q=norm(query.value.trim()).replace(/3\s*[дd]/g,'3d').replaceAll('абус','abus').replace(/\s+/g,' '),cat=filter?.value??'';
  const matches=str=>q.split(/\s+/).every(w=>norm(str).includes(w));
  let out='',anchors='',people='';
  if(all){
   for(const [anchor,label] of [['contacts','Контакты и адреса'],['about','О центре L7'],['reviews','Отзывы пациентов'],['quick','Быстрая запись'],['questions','Частые вопросы'],['blog','Блог и статьи врачей']]){
    if(matches(label+' '+$('#'+anchor).textContent))anchors+='<a class="row" href="#'+anchor+'"><span>'+label+'</span>'+icon('up')+'</a>';
   }
  }
  if(docs||all&&q){
   doctors.forEach((d,id)=>{
    if(belongs(d,specialties[cat])&&matches([d.name,d.desc,d.role,d.group,...d.specs].join(' ')))
     people+='<button class="row" data-specialty="'+(cat===''?'':specialties[cat])+'" data-doctor="'+id+'"><i class="mini-portrait">' +photo(d)+'</i><span>'+esc(d.name)+'<small>'+esc(specText(d,specialties[cat]))+'</small></span>'+icon('up')+'</button>';
   });
  }
  if(all&&!q){out+=anchors;anchors=''}
  if(!docs){
   if(!q&&cat===''){
    out+=groupOrder.map(i=>row('data-group="'+i+'"',esc(groups[i]))).join('');
   }else{
    const seen=new Set();
    let found=[];
    fees.forEach(([i,sub,label,cost],id)=>{
     if((cat!==''&&+cat!==i)||!matches([label,sub,groups[i],aliases[id]||'',id===10?'узи груди':''].join(' ')))return;
     const priority=(aliases[id]===q||(id===10&&q==='узи груди'))?-3:aliases[id]&&matches(aliases[id])?-2:matches(label)?0:1;
     found.push({id,label,sub,cost,priority});
    });
    if(found.length){
     out+='<p>Выберите услугу для записи. Цены взяты из <a class="link" target="_blank" rel="noopener" href="https://mammo-center.ru/prices/">прайса L7</a>. Уточните стоимость у администратора.</p>';
     out+=found.sort((a,b)=>a.priority-b.priority).filter(f=>{
      const key=norm(f.label)+f.cost;
      if(seen.has(key))return false;
      seen.add(key);
      return true;
     }).map(f=>row('data-fee="'+f.id+'"',esc(f.label)+'<small>'+esc(f.sub)+'</small>','<b>'+money(f.cost)+'</b>')).join('');
    }
   }
  }
  const firstFees=/узи|3d|абус|abus|маммограф|прием|анализ|биопс|цена|стоим/.test(q);
  out=(firstFees?out+people:people+out)+anchors;
  results.innerHTML=out||'<p>Совпадений нет. Попробуйте другое название или позвоните в центр.</p><a class="more" href="tel:+79285992214">+7 (928) 599-22-14</a>';
 }
 query.oninput=render;if(filter)filter.onchange=render;
 render();if(all||docs)query.focus();
}
function doctor(id, focusSpec=''){
 showProfile(id,focusSpec);
}
function booking({fee,docbook,branch,specialty:focusSpec=''}){
 const service=fees[fee],d=doctors[docbook],online=service?.[0]===9;
 const abus='3D-УЗИ груди Invenia ABUS с прицельным 2D-УЗИ';
 const shortNames={1:'Маммография в двух проекциях с анализом ИИ',8:abus,9:abus,10:'УЗИ молочных желёз и регионарных лимфоузлов'};
 const detail=service?esc(shortNames[fee]||service[2])+' · '+money(service[3]):
  d?esc(d.name)+(focusSpec?' · '+esc(focusSpec):'')+'<p>'+esc(docRate(d,focusSpec))+'</p>':'';
 const choices=['Помогите выбрать услугу',...[[290,'Приём маммолога'],[1,'Маммография с ИИ'],[10,'УЗИ молочных желёз и лимфоузлов'],[8,'3D-УЗИ ABUS'],[100,'Первичный приём гинеколога'],[159,'Приём эндокринолога']].map(([i,name])=>name+' · '+money(fees[i][3])),'Другая услуга'];
 const moscow=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'});
 // Считаем календарные дни в UTC от московской даты, независимо от часового пояса устройства.
 const today=moscow.format(new Date());
 const days=['Сегодня','Завтра','Послезавтра'].map((name,offset)=>{
  const date=new Date(today+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()+offset);
  const label=date.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
  return '<button type="button" data-date="'+date.toISOString().slice(0,10)+'" aria-pressed="false">'+name+'<span>'+label+'</span></button>';
 }).join('');
 show('Запись на приём','<p>Демонстрация записи. Данные не отправляются в клинику.</p><form id="request">'+
 (detail?'<div class="box">'+detail+'</div>':'<label for="reason">Цель визита</label><select id="reason">'+choices.map(c=>'<option>'+c+'</option>').join('')+'</select>')+
 (online?'':'<label for="office">Удобный филиал</label><select id="office">'+branchNames.map((s,i)=>'<option '+(branch==i?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>')+
 '<label for="day">Желаемая дата</label><div class="quick-dates" role="group" aria-label="Ближайшие даты">'+days+'</div>'+
 '<div class="date-field"><input type="date" id="day" min="'+today+'" required aria-describedby="info"><span aria-hidden="true" id="date-value">Другая дата</span></div><p class="note" id="info" aria-live="polite"></p><button type="submit" class="pill solid">Продолжить '+icon('right')+'</button></form>');
 const day=$('#day'),office=$('#office'),reason=$('#reason'),info=$('#info');
 const buttons=$$('#request [data-date]');
 function closed(iso){
  return office?.selectedIndex===2 && new Date(iso+'T00:00:00Z').getUTCDay()===0;
 }
 function check(){
  day.min=moscow.format(new Date());
  $('#date-value').textContent=day.value?new Date(day.value+'T00:00:00Z').toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'Другая дата';
  for(const b of buttons){
   b.disabled=closed(b.dataset.date)||b.dataset.date<day.min;
   b.setAttribute('aria-pressed',String(!b.disabled&&day.value===b.dataset.date));
  }
  const msg=closed(day.value)?'По воскресеньям филиал на Батырая закрыт. Выберите другую дату или филиал.':
   day.validity.rangeUnderflow?'Выберите сегодня или более позднюю дату.':'';
  day.setCustomValidity(msg);
  day.setAttribute('aria-invalid',String(!!msg));
  info.textContent=msg||(office?.selectedIndex===2?'На Батырая воскресенье — выходной. ':'')+'Дату и время приёма подтвердит администратор.';
 }
 for(const b of buttons)b.onclick=()=>{day.value=b.dataset.date;check()};
 day.oninput=day.onchange=check;
 day.onclick=e=>{if(e.isTrusted&&day.showPicker&&e.offsetX<day.offsetWidth-46){try{day.showPicker()}catch{ /* Нативный ввод остаётся доступен. */ }}};
 if(office)office.onchange=check;
 check();
 $('#request').onsubmit=e=>{
  e.preventDefault();
  check();
  if(!day.reportValidity())return;
  const summary=(detail||esc(reason.value))+'<p>'+(online?'Онлайн':esc(office.value))+' · '+day.value.split('-').reverse().join('.')+'</p>';
  show('Проверьте заявку','<div class="box">'+summary+'</div><p class="note">Это демонстрация. Контактные данные не запрашиваются, заявка не отправляется.</p><button class="pill solid" id="demo">Завершить демонстрацию</button>');
  $('#demo').onclick=()=>{
   show('Демонстрация завершена','<p>Вы прошли все шаги. Визит не забронирован. Для записи позвоните в центр L7.</p><a class="pill solid" href="tel:+79285992214">'+icon('phone')+' +7 (928) 599-22-14</a>');
   stack=[];$('#return').hidden=true;
  };
 };
}
function menu(){
 show('Меню',row('data-open="search"','Поиск по сайту')+'<a class="row" href="#services">Услуги и цены</a><a class="row" href="#doctors">Врачи</a>'+row('data-open="prices"','Полный прайс')+'<a class="row" href="#diagnostics">Диагностика в L7</a><a class="row" href="#about">О центре</a><a class="row" href="#blog">Блог</a><a class="row" href="#questions">Частые вопросы</a><a class="row" href="#reviews">Отзывы пациентов</a><a class="row" href="#quick">Быстрая запись</a><a class="row" href="#contacts">Контакты</a><button class="pill solid" data-book>Записаться на приём</button>');
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a'),a=el?.dataset;
 const expanded=el?.getAttribute('aria-expanded')==='true';
 closeMenus();
 if(!el)return;
 if(a.menu&&!expanded){document.getElementById(a.menu).hidden=false;el.setAttribute('aria-expanded','true')}
 if(a.open)a.open==='menu'?menu():catalogue(a.open);
 if(a.group!==undefined)catalogue('prices',a.group);
 if(a.doctor!==undefined)doctor(a.doctor,a.specialty);
 if(['book','branch','fee','docbook'].some(k=>k in a))booking(a);

 if(el.matches('a[href^="#"]')&&panel.open)panel.close();
});

// Демонстрация заказа звонка. У формы нет сетевого обработчика.
document.addEventListener('click',event=>{
 const opener=event.target.closest('[data-callback]');
 if(!opener)return;
 event.preventDefault();
 opener.focus({preventScroll:true});
 show('Заказать звонок',`
  <form id="callback" method="dialog" autocomplete="off" novalidate>
   <p id="callback-info">Это демонстрация. Номер не сохранится и не поступит в клинику. Можно ввести пример из поля ниже.</p>
   <label for="callback-phone">Телефон</label>
   <input id="callback-phone" type="tel" inputmode="tel" required autocomplete="off" placeholder="+7 (900) 000-00-00" aria-describedby="callback-info callback-error">
   <p id="callback-error" class="callback-error" role="alert"></p>
   <label class="callback-consent">
    <input id="callback-consent" type="checkbox" required aria-describedby="consent-error">
    <span>Я даю согласие на обработку персональных данных в соответствии с <a class="link" href="https://mammo-center.ru/politika-konfidencialnosti-l7/" target="_blank" rel="noopener">политикой конфиденциальности</a>.</span>
   </label>
   <p id="consent-error" class="callback-error" role="alert"></p>
   <button class="pill solid" type="submit">Заказать звонок ${icon('right')}</button>
  </form>`);
 const form=$('#callback'),phone=$('#callback-phone'),consent=$('#callback-consent');
 const controls=new AbortController(),{signal}=controls;
 function clear(){
  form.reset();
  controls.abort();
  panel.style.removeProperty('--callback-keyboard');
  if(!panel.open&&opener.isConnected)opener.focus({preventScroll:true});
 }
 panel.addEventListener('close',clear,{signal});
 $('#return').addEventListener('click',clear,{signal});
 // При открытии экранной клавиатуры прокручиваем только содержимое окна.
 function fitKeyboard(){
  const view=window.visualViewport;
  const keyboard=view?Math.max(0,window.innerHeight-view.height-view.offsetTop):0;
  panel.style.setProperty('--callback-keyboard',keyboard+'px');
  const field=document.activeElement;
  if(!form.contains(field))return;
  const box=field.getBoundingClientRect(),bottom=panel.getBoundingClientRect().bottom-14;
  const top=$('.panel-head').getBoundingClientRect().bottom+10;
  if(box.bottom>bottom)panel.scrollTop+=box.bottom-bottom;
  else if(box.top<top)panel.scrollTop+=box.top-top;
 }
 window.visualViewport?.addEventListener('resize',fitKeyboard,{signal});
 form.addEventListener('focusin',fitKeyboard);
 function error(field,id,message){
  field.setCustomValidity(message);
  field.setAttribute('aria-invalid',String(Boolean(message)));
  $(id).textContent=message;
 }
 phone.oninput=()=>error(phone,'#callback-error','');
 consent.onchange=()=>error(consent,'#consent-error','');
 form.onsubmit=e=>{
  e.preventDefault();
  const number=phone.value.replace(/[\s().‐‑–—-]/g,'');
  const valid=/^(?:\+?7|8)?[3489]\d{9}$/.test(number);
  error(phone,'#callback-error',valid?'':'Введите 10 цифр номера или 11 цифр с кодом +7 или 8.');
  error(consent,'#consent-error',consent.checked?'':'Подтвердите согласие на обработку персональных данных.');
  if(!valid||!consent.checked){
   (valid?consent:phone).focus({preventScroll:true});
   fitKeyboard();
   return;
  }
  form.reset();
  // Оставляем в истории только исходный экран, например профиль врача.
  title.textContent='Демонстрация завершена';
  body.innerHTML='<p role="status">Форма заполнена верно. Заявка не отправлена. Чтобы связаться с центром, позвоните по номеру ниже.</p><a class="pill solid" href="tel:+79285992214">'+icon('phone')+' +7 (928) 599-22-14</a>';
  panel.scrollTop=0;
  $('#dismiss').focus({preventScroll:true});
 };
 phone.focus({preventScroll:true});
});

// На больших экранах видны все три цитаты. На телефоне можно листать их пальцем.
const slides=$('#review-slides'),reviews=$$('.review');
function currentReview(){
 const box=slides.getBoundingClientRect();
 const i=reviews.findIndex(r=>Math.abs(r.getBoundingClientRect().left-box.left)<box.width/2);
 return Math.max(0,i);
}
function changeReview(step){
 const n=(currentReview()+step+reviews.length)%reviews.length;
 slides.scrollTo({left:reviews[n].offsetLeft,behavior:calm.matches?'instant':'smooth'});
}
$('#prev-review').onclick=()=>changeReview(-1);
$('#next-review').onclick=()=>changeReview(1);
slides.addEventListener('scroll',()=>{
 $('#review-no').textContent=[currentReview()+1,reviews.length].map(i=>String(i).padStart(2,'0')).join(' / ');
},{passive:true});
$('#reviews').addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||slides.scrollWidth<=slides.clientWidth)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  changeReview(e.key==='ArrowLeft'?-1:1);
 }
});

// Фототур. Все снимки с сайта L7.
const tour=$('#gallery');
const galleryPhotos=[
 ['tour-l.webp','Врачи центра L7'],
 ['tour-b.webp','На приёме'],
 ['diagnostics.jpg','Кабинет маммографии'],
 ['ultrasound.jpg','Ультразвуковая диагностика'],
 ['team.jpg','Команда L7'],
 ['tour-c.webp','Филиал на Батырая, 88'],
 ['tour-d.webp','Зона ожидания'],
 ['tour-e.webp','Кабинет гинеколога'],
 ['tour-f.webp','Рабочее место врача УЗИ'],
 ['tour-g.webp','Ультразвуковые датчики'],
 ['tour-h.webp','Кабинет 3D-УЗИ'],
 ['tour-i.webp','Подготовка сканера'],
 ['tour-j.webp','Врачи обсуждают снимки'],
 ['tour-k.webp','Окно с эмблемой L7'],
 ['tour-a.webp','Холл центра']
];
const tourStrip=$('#tour-thumbs');
function buildThumbnails(){
 if(tourStrip.childElementCount)return;
 galleryPhotos.forEach(([src,caption],index)=>{
  const button=document.createElement('button'),pic=new Image();
  button.type='button';
  button.setAttribute('aria-label','Фото '+(index+1)+' из '+galleryPhotos.length+'. '+caption);
  button.setAttribute('aria-controls','tour-slide');
  button.title=caption;
  button.onclick=()=>renderPhoto(index);
  pic.alt='';
  pic.draggable=false;
  pic.decoding='async';
  pic.src='assets/img/'+src;
  button.append(pic);
  tourStrip.append(button);
 });
}
function alignThumbnail(){
 if(!tourStrip.clientWidth)return;
 const active=tourStrip.children[currentPhoto];
 if(!active)return;
 const left=active.offsetLeft-(tourStrip.clientWidth-active.offsetWidth)/2;
 tourStrip.scrollTo({left,behavior:'instant'});
}
new ResizeObserver(alignThumbnail).observe(tourStrip);
let currentPhoto=0;
function renderPhoto(n) {
 currentPhoto=(n+galleryPhotos.length)%galleryPhotos.length;
 const [src,caption]=galleryPhotos[currentPhoto],img=$('#tour-slide');
 img.src='assets/img/'+src;img.alt=caption;
 $('#tour-no').textContent=String(currentPhoto+1).padStart(2,'0')+' / '+String(galleryPhotos.length).padStart(2,'0');
 $('#tour-caption').textContent=caption;
 Array.from(tourStrip.children).forEach((button,index)=>{
  button.tabIndex=index===currentPhoto?0:-1;
  button.setAttribute('aria-current',String(index===currentPhoto));
 });
 if(tourStrip.contains(document.activeElement))tourStrip.children[currentPhoto].focus({preventScroll:true});
 alignThumbnail();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&img.animate)img.animate([{opacity:.65,transform:'scale(1.015)'},{opacity:1,transform:'scale(1)'}],{duration:470,easing:'ease-out'});
}
let returnFromTour;
tour.addEventListener('close',()=>{returnFromTour?.focus({preventScroll:true});returnFromTour=null});
$$('[data-tour]').forEach(b=>b.addEventListener('click',()=>{
 const source=b.closest('.dropdown');
 returnFromTour=source?document.querySelector('[data-menu="'+source.id+'"]'):b;
 if(panel.open)panel.close();
 tour.showModal();
 buildThumbnails();
 renderPhoto(Number(b.dataset.index||0));
 $('#close-tour').focus({preventScroll:true})
}));
$('#close-tour').onclick=()=>tour.close();
$('#prev-photo').onclick=()=>renderPhoto(currentPhoto-1);
$('#next-photo').onclick=()=>renderPhoto(currentPhoto+1);
tour.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const target={ArrowLeft:currentPhoto-1,ArrowRight:currentPhoto+1,Home:0,End:galleryPhotos.length-1};
 if(Object.hasOwn(target,e.key)){e.preventDefault();renderPhoto(target[e.key])}
};
tour.addEventListener('click',e=>{if(e.target!==tour)return;const r=tour.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)tour.close()});
let swipeStart;
const tourScene=tour.querySelector('.scene');
tourScene.addEventListener('touchstart',e=>swipeStart=e.touches.length===1?e.touches[0]:null,{passive:true});
tourScene.addEventListener('touchcancel',()=>swipeStart=null,{passive:true});
tourScene.addEventListener('touchend',e=>{if(!swipeStart)return;const p=e.changedTouches[0],dx=p.clientX-swipeStart.clientX;
 if(Math.abs(dx)>42&&Math.abs(dx)>2*Math.abs(p.clientY-swipeStart.clientY))renderPhoto(currentPhoto+(dx<0?1:-1));
 swipeStart=null;
},{passive:true});


