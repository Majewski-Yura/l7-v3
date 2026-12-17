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
$$('[data-test]').forEach(button=>button.onclick=()=>{
 const selected=Number(button.dataset.test);
 $$('[data-test]').forEach(el=>el.setAttribute('aria-pressed',String(button===el)));
 $$('.test').forEach((article,i)=>article.hidden=i!==selected);
});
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
const photo=d=>'<img src="assets/img/'+d.image+'" alt="" loading="lazy">';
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
 'tereschenko','tamaeva-fatima-arslanovna','shejhmagomedova-zaira-adamovna','djabaevam','labazanovam','rasulovaraisat'];
const displayOrder=[...new Set([...highlights.map(slug=>doctors.findIndex(d=>d.slug===slug)),...doctors.keys()])];
const crops={
 'tereschenko':'--zoom:1.47;--pos:25%',
 'shejhmagomedova-zaira-adamovna':'--zoom:1.09;--pos:32%',
 'nurieva':'--zoom:1.49;--pos:23%',
 'saidova-aminat-shamilovna':'--zoom:1.27;--pos:41%',
 'ramazanova':'--zoom:1.04;--pos:29%',
 'magomedova-madina-abdulhalimovna':'--pos:22%'
};
let specialty='',limit=4;
function renderDoctors(){
 const selected=displayOrder.filter(id=>belongs(doctors[id],specialty));
 const grouped=byRole(specialty);
 const results=$('#featured');
 results.classList.toggle('by-role',grouped);
 results.innerHTML=selected.slice(0,limit).map(id=>{
  const d=doctors[id],showBio=grouped||!d.specs.length;
  const profile='data-specialty="'+specialty+'" data-doctor="'+id+'"';
  const price=showBio?'':docRate(d,specialty);
  const rate=price.includes('₽')?'<strong>'+esc(price)+'</strong>':esc(price);
  const action=showBio?'Подробнее':'Записаться';
  const attrs=showBio?profile:'data-specialty="'+specialty+'" data-docbook="'+id+'"';
  return '<article class="specialist">'+
   '<button class="doc-card" '+profile+'><span class="portrait" style="'+(crops[d.slug]||'')+'">'+photo(d)+'<span class="circle">'+icon('up')+'</span></span><b>'+heading(d)+'</b><small>'+esc(specText(d,specialty)).replace(/ L7/g,'&nbsp;L7')+'</small></button>'+
   (rate?'<div class="fee-line">'+rate+'</div>':'')+
   '<button class="book-doc'+(showBio?' profile-link':'')+'" '+attrs+' aria-label="'+action+' — '+esc(d.name)+'">'+action+' '+icon('right')+'</button></article>';
 }).join('');
 $('#more-docs').hidden=selected.length<=limit;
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
 indicator.style.top=(active.offsetTop+active.offsetHeight-1)+'px';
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
    play(frame,[{clipPath:'inset(65% 10% 0 round 50%)',opacity:0},{clipPath:'inset(0 0 0 round 0%)',opacity:1}],530);
   }
   play(frame.querySelector('.circle'),[{opacity:0,transform:'translateY(6px) rotate(-28deg)'},{opacity:1,transform:'none'}],365,295);
  }
  card.querySelectorAll('b,small,.fee-line,.book-doc').forEach((el,k)=>{
   play(el,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],350,195+k*30);
  });
 });
}
function filterDoc(value){
 if(specialty===value&&(limit===4||byRole(value)))return;
 const regroup=byRole(value)!==byRole(specialty);
 const previous=regroup?[]:$$('#featured .portrait img:not(.retiring)').slice(0,4);
 const bounds=previous.map(img=>img.closest('.portrait').getBoundingClientRect());
 const box=list.getBoundingClientRect();
 const from=indicator.getBoundingClientRect();
 const direction=tabs.findIndex(b=>b.dataset.spec===value)<tabs.findIndex(b=>b.dataset.spec===specialty)?-1:1;
 previous.forEach(img=>{
  const cs=getComputedStyle(img);
  img.style.transform=cs.transform;
  img.style.objectPosition=cs.objectPosition;
  img.style.transformOrigin=cs.transformOrigin;
 });
 specialty=value;
 limit=byRole(value)?doctors.length:4;
 select.value=value;
 tabs.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.spec===value)));
 moveIndicator(from);
 renderDoctors();
 changePortraits(previous,direction);
 // Если в новой группе меньше четырёх врачей, освободившиеся места
 // закрываются следом за движением линии фильтра.
 if(motionOK()&&matchMedia('(min-width:1001px)').matches){
  const count=list.children.length;
  previous.slice(count).forEach((img,i)=>{
   const r=bounds[i+count],out=document.createElement('span');
   out.className='portrait departing';
   out.setAttribute('aria-hidden','true');
   img.className='retiring';
   out.append(img);
   Object.assign(out.style,{left:r.left-box.left+'px',top:r.top-box.top+'px',width:r.width+'px',height:r.height+'px'});
   list.append(out);
   const a=out.animate([{clipPath:'inset(0)',opacity:1},{clipPath:'inset(0 0 100% 0)',opacity:.3}],{duration:365,delay:i*48,fill:'both',easing:ease});
   a.onfinish=a.oncancel=()=>out.remove();
  });
 }
}
tabs.forEach(button=>{
 if(button.dataset.spec)select.add(new Option(button.textContent,button.dataset.spec));
 button.onclick=()=>filterDoc(button.dataset.spec);
});
select.onchange=()=>filterDoc(select.value);
$('#more-docs').onclick=()=>{
 const start=limit;limit+=4;renderDoctors();
 changePortraits([],1,start);
 const next=$$('.doc-card')[start];next?.focus({preventScroll:true});
 next?.scrollIntoView({block:'nearest'});
};
renderDoctors();


$('[data-expand]').onclick=e=>{
 const b=e.currentTarget,extra=$('#other-services');
 extra.hidden=!extra.hidden;
 b.setAttribute('aria-expanded',String(!extra.hidden));
 b.innerHTML=extra.hidden?'Ещё '+icon('plus'):'Свернуть '+icon('close');
};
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
   for(const [anchor,label] of [['contacts','Контакты и адреса'],['about','О центре L7'],['reviews','Отзывы пациентов'],['quick','Быстрая запись'],['questions','Частые вопросы']]){
    if(matches(label+' '+$('#'+anchor).textContent))anchors+='<a class="row" href="#'+anchor+'"><span>'+label+'</span>'+icon('up')+'</a>';
   }
  }
  if(docs||all&&q){
   doctors.forEach((d,id)=>{
    if(belongs(d,specialties[cat])&&matches([d.name,d.desc,d.role,d.group,...d.specs].join(' ')))
     people+='<button class="row" data-specialty="'+(cat===''?'':specialties[cat])+'" data-doctor="'+id+'">'+photo(d)+'<span>'+esc(d.name)+'<small>'+esc(specText(d,specialties[cat]))+'</small></span>'+icon('up')+'</button>';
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
function doctor(id,focusSpec=''){
 const d=doctors[id];
 if(!d.specs.length){
  show('Руководство L7','<div class="bio">'+photo(d)+'<h3>'+heading(d)+'</h3></div><p>'+esc(d.desc)+'</p>'+
   '<a class="more" target="_blank" rel="noopener" href="https://mammo-center.ru/komanda-l7/'+d.slug+'/">Профиль на сайте L7 '+icon('up')+'</a>'+
   '<button class="pill solid" data-callback>Заказать звонок '+icon('phone')+'</button>');
  return;
 }
 if(byRole(focusSpec))focusSpec='';
 show('О враче','<div class="bio">'+photo(d)+'<h3>'+heading(d)+'</h3></div><p>'+esc(d.desc)+'</p><div class="box">'+esc(docRate(d,focusSpec))+'</div><a class="more" target="_blank" rel="noopener" href="https://mammo-center.ru/komanda-l7/'+d.slug+'/">Профиль на сайте L7 '+icon('up')+'</a><button class="pill solid" data-specialty="'+focusSpec+'" data-docbook="'+id+'">Записаться к врачу '+icon('up')+'</button>');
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
 show('Меню','<a class="row" href="#services">Услуги и цены</a><a class="row" href="#doctors">Врачи</a>'+row('data-open="prices"','Полный прайс')+'<a class="row" href="#diagnostics">Диагностика в L7</a><a class="row" href="#about">О центре</a><a class="row" href="#questions">Частые вопросы</a><a class="row" href="#reviews">Отзывы пациентов</a><a class="row" href="#quick">Быстрая запись</a><a class="row" href="#contacts">Контакты</a><button class="pill solid" data-book>Записаться на приём</button>');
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

// Отзывы меняются только по действию посетителя.
const reviews=$$('#reviews .review');
let currentReview=0;
function changeReview(step){
 const previous=reviews[currentReview],moveFocus=previous.contains(document.activeElement);
 currentReview=(currentReview+step+reviews.length)%reviews.length;
 previous.inert=true;
 const active=reviews[currentReview];
 active.inert=false;
 $('#review-no').textContent=[currentReview+1,reviews.length].map(i=>String(i).padStart(2,'0')).join(' / ');
 if(moveFocus)active.querySelector('a').focus({preventScroll:true});
}
$('#prev-review').onclick=()=>changeReview(-1);
$('#next-review').onclick=()=>changeReview(1);
$('#reviews').addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  changeReview(e.key==='ArrowLeft'?-1:1);
 }
});
const slides=$('#review-slides');
let reviewStart;
slides.addEventListener('touchstart',e=>reviewStart=e.touches.length===1?e.touches[0]:null,{passive:true});
slides.addEventListener('touchcancel',()=>reviewStart=null,{passive:true});
slides.addEventListener('touchend',e=>{
 if(!reviewStart)return;
 const end=e.changedTouches[0],dx=end.clientX-reviewStart.clientX,dy=end.clientY-reviewStart.clientY;
 reviewStart=null;
 if(Math.abs(dx)>42&&Math.abs(dx)>2*Math.abs(dy))changeReview(dx<0?1:-1);
},{passive:true});

// Фототур. Все снимки с сайта L7.
const tour=$('#gallery');
const galleryPhotos=[
 ['tour-a.webp','Холл центра'],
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
 ['tour-k.webp','Окно с эмблемой L7']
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


const hero=$('.hero'),art=$('.art'),shine=$('.glint');
// Координаты берём в самом SVG с тем же кадрированием, что и у фотографии.
let shineFrame=0;
function illuminate(e){
 if(calm.matches||hero.classList.contains('paused'))return;
 cancelAnimationFrame(shineFrame);
 shineFrame=requestAnimationFrame(()=>{
  const r=shine.ownerSVGElement.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const x=(e.clientX-r.left)*1536/r.width,y=(e.clientY-r.top)*1024/r.height;
  shine.setAttribute('cx',x);
  shine.setAttribute('cy',y);
  hero.classList.toggle('lit',x<604||y>1012-.27*(x-565));
 });
}
function clearLight(){
 cancelAnimationFrame(shineFrame);
 hero.classList.remove('lit');
}
hero.addEventListener('pointermove',illuminate);
hero.addEventListener('pointerdown',illuminate);
hero.addEventListener('pointerleave',clearLight);
hero.addEventListener('pointercancel',clearLight);
hero.addEventListener('pointerup',e=>{if(e.pointerType==='touch')clearLight()});
if(matchMedia('(hover: hover) and (pointer: fine)').matches){
 for(const el of $$('.category')){
  el.addEventListener('pointermove',ev=>{
   if(calm.matches)return;
   const b=el.getBoundingClientRect();
   el.style.setProperty('--tx',((ev.clientX-b.left)/b.width-.5)*24+'px');
   el.style.setProperty('--ty',((ev.clientY-b.top)/b.height-.5)*20+'px');
  });
 }
}

// Не загружаем ролик за пределами экрана или при системном ограничении движения.
const breeze=$('.breeze'),motion=$('.motion');
let inView=false,pausedByUser=!!navigator.connection?.saveData;
function syncMotion(){
 const paused=pausedByUser||calm.matches;
 const visible=inView&&!document.hidden&&!panel.open&&!tour.open;
 hero.classList.toggle('paused',paused);
 motion.hidden=calm.matches||!!breeze.error;
 motion.setAttribute('aria-label',paused?'Включить анимацию':'Приостановить анимацию');
 if(paused||!visible){breeze.pause();return}
 if(!breeze.src){breeze.muted=true;breeze.src=breeze.dataset.src}
 breeze.play().catch(e=>{
  if(e.name==='NotAllowedError'){pausedByUser=true;syncMotion()}
 });
}
motion.onclick=()=>{pausedByUser=!pausedByUser;syncMotion()};
breeze.addEventListener('playing',()=>breeze.classList.add('ready'));
breeze.addEventListener('error',()=>{breeze.classList.remove('ready');motion.hidden=true});
calm.addEventListener('change',syncMotion);
document.addEventListener('visibilitychange',syncMotion);
const modalChange=new MutationObserver(syncMotion);
for(const el of [tour,panel])modalChange.observe(el,{attributeFilter:['open']});
const visibility=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.target===art){inView=entry.isIntersecting;syncMotion()}
  else entry.target.classList.toggle('scanning',entry.isIntersecting&&entry.intersectionRatio>=.28);
 }
},{threshold:[0,.28]});
visibility.observe(art);
for(const figure of $$('.optical')){
 visibility.observe(figure);
 figure.addEventListener('animationend',e=>{
  if(e.target.matches('.scanner, use:last-child'))figure.classList.remove('scanning');
 });
 figure.addEventListener('pointerenter',()=>figure.classList.add('scanning'));
}
