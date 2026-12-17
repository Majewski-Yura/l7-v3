'use strict';
(() => {
 // Номер в прайсе определяет и стоимость, и услугу в форме записи.
 const topics=[
  ['Популярное',[290,1,10,100]],
  ['Маммология',[290,291,292,1]],
  ['УЗИ',[10,8,11,12]],
  ['Гинекология',[100,101,11]],
  ['Эндокринология',[159,161,12]],
  ['Онлайн',[255,253,256]]
 ];
 const info={
  290:['Приём маммолога','Расскажите врачу, что вас беспокоит. Маммолог проведёт осмотр и ответит на ваши вопросы. Если есть прошлые снимки, возьмите их с собой.'],
  291:['Грудное вскармливание','Приём онколога-маммолога, который также консультирует по вопросам грудного вскармливания.'],
  292:['Повторный приём','Обсудите с онкологом-маммологом результаты обследований в течение месяца после первого визита.'],
  1:['Маммография','Цифровые снимки в двух проекциях проверяют рентгенолог и система искусственного интеллекта. Заключение даёт врач.'],
  8:['3D-УЗИ груди','Сканирование на аппарате Invenia ABUS и прицельное двухмерное УЗИ молочных желёз.'],
  10:['УЗИ груди','Врач обследует молочные железы и близлежащие лимфоузлы. Результаты описывает по системе BI-RADS.'],
  11:['УЗИ малого таза','УЗИ органов малого таза с допплерографией. Врач оценивает состояние органов и кровоток в сосудах.'],
  12:['УЗИ щитовидной железы','В исследование также входит осмотр паращитовидных желёз и лимфоузлов.'],
  100:['Приём гинеколога','Первая консультация акушера-гинеколога. Вы сможете обсудить самочувствие, менструальный цикл и планирование беременности.'],
  101:['Повторный приём','Второй визит к акушеру-гинекологу для обсуждения результатов обследований и дальнейших рекомендаций.'],
  159:['Приём эндокринолога','На приёме можно обсудить изменения самочувствия и результаты анализов на гормоны.'],
  161:['Повторный приём','Повторная консультация эндокринолога в течение месяца после первого визита.'],
  255:['Маммолог онлайн','Дистанционная консультация онколога-маммолога. Подготовьте снимки и заключения, которые хотите обсудить.'],
  253:['Эндокринолог онлайн','Обсудите с эндокринологом вопросы о работе щитовидной железы и результаты анализов.'],
  256:['Невролог онлайн','Дистанционная консультация невролога по вашим вопросам и результатам обследований.']
 };
 const popular=$('#popular'),rates=$('#rates');
 popular.innerHTML=topics.map(([name],i)=>`<button data-topic="${i}" aria-controls="rates">${name}</button>`).join('');
 function select(i){
  for(const el of popular.children)el.setAttribute('aria-pressed',el.dataset.topic===String(i));
  rates.innerHTML=topics[i][1].map((key,index)=>{
   const [name,description]=info[key],expanded=index===0;
   return `<div class="service">
    <button type="button" class="tariff" aria-expanded="${expanded}" aria-controls="info-${key}">
     <span>${name}</span><strong>${money(fees[key][3])}</strong><span class="circle">${icon('up')}</span>
    </button>
    <div class="rate-info" id="info-${key}" ${expanded?'':'inert'}>
     <div><div class="explanation">
      <p>${description}</p>
      <button class="rate-book" data-fee="${key}" aria-label="Записаться — ${name}">Записаться ${icon('right')}</button>
     </div></div>
    </div>
   </div>`;
  }).join('');
 }
 select(0);
 popular.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-topic]');
  if(!trigger||trigger.getAttribute('aria-pressed')==='true')return;
  select(+trigger.dataset.topic);
  if(!calm.matches)rates.animate([{transform:'translateY(9px)'},{transform:'none'}],{duration:340,easing:'ease-out'});
 });
 rates.addEventListener('click',e=>{
  const clicked=e.target.closest('.tariff');
  if(!clicked)return;
  for(const button of rates.querySelectorAll('.tariff')){
   const show=button===clicked&&button.getAttribute('aria-expanded')!=='true';
   button.setAttribute('aria-expanded',String(show));
   button.nextElementSibling.inert=!show;
  }
 });

 // На узком экране карточки можно листать пальцем или кнопками.
 const stories=$('#stories'),nav=$('.story-nav');
 const cards=Array.from(stories.children);
 function mark(){
  const left=stories.getBoundingClientRect().left;
  let nearest=0;
  for(let i=1;i<cards.length;i++){
   if(Math.abs(cards[i].getBoundingClientRect().left-left)<Math.abs(cards[nearest].getBoundingClientRect().left-left))nearest=i;
  }
  for(const [i,item] of Array.from(nav.children).entries())item.setAttribute('aria-pressed',String(i===nearest));
 }
 cards.forEach((card,index)=>{
  const btn=document.createElement('button');
  btn.setAttribute('aria-label','Статья '+(index+1)+' из '+cards.length);
  btn.setAttribute('aria-controls','stories');
  btn.onclick=()=>stories.scrollTo({left:card.offsetLeft-cards[0].offsetLeft,behavior:calm.matches?'instant':'smooth'});
  nav.append(btn);
 });
 stories.addEventListener('scroll',mark,{passive:true});
 new ResizeObserver(mark).observe(stories);
})();
