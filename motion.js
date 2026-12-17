// Однократное появление. Уже открытый экран и переходы по якорям
// остаются видимыми. Для обычной прокрутки готовим элементы за краем окна.
(() => {
 const root=document.documentElement;
 const header=document.querySelector('.header');
 const targets=new Map();
 const register=(selector,kind,step=0,columns=1)=>{
  document.querySelectorAll(selector).forEach((el,i)=>{
   targets.set(el,{kind,delay:step*(i%columns)});
  });
 };
 register('main h2:not(#quick-heading), #contact-heading','heading');
 register('.section-top > :not(h2), .specialties, .filter-docs, .diag-title .switch','lift',45,2);
 register('.category','service',60,4);
 register('#popular button','lift',22,8);
 register('#featured .specialist','doctor',60,4);
 register('.test:not([hidden]) .optical','glass');
 register('.test:not([hidden]) :is(h3,p,.actions)','lift',60,3);
 register('.team','photo');
 register('.about p, .about .actions','lift',50,3);
 register('.questions details','question',45,5);
 register('.review-slides','quote');
 register('.reviews-in > .more, .review-controls','lift',60,2);
 register('.quick-intro, .quick-body','lift',55,2);
 register('.locations article','lift',75,2);
 register('.closing','phone');
 register('.foot > div','lift',50,3);

 const reveal=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target:el,boundingClientRect:r} of entries){
   if(!isIntersecting||!el.hasAttribute('data-pending'))continue;
   reveal.unobserve(el);
   const kind=el.dataset.pending;
   delete el.dataset.pending;
   if(r.top>innerHeight*.42&&!el.matches(':focus-within'))el.dataset.enter=kind;
  }
 },{rootMargin:'0px 0px 12px'});
 function show(el){
  if(!el)return;
  reveal.unobserve(el);
  delete el.dataset.pending;
  delete el.dataset.enter;
 }
 function clearDestination(){
  const target=document.getElementById(location.hash.slice(1));
  target?.querySelectorAll('[data-pending],[data-enter]').forEach(show);
 }
 window.addEventListener('hashchange',clearDestination);
 document.addEventListener('focusin',event=>{
  if(event.target.matches(':focus-visible'))show(event.target.closest('[data-pending],[data-enter]'));
 });
 const nativeScroll=CSS.supports('animation-timeline: view()');
 let frame=0;
 function fallback(){
  if(frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;
   const read=scrollY/Math.max(1,root.scrollHeight-innerHeight);
   header.style.setProperty('--read',Math.max(0,Math.min(read,1)));
  });
 }
 // Никогда не скрываем уже просмотренные элементы при возврате и смене настроек.
 function update(){
  const stop=pausedByUser||calm.matches;
  root.classList.toggle('still',stop);
  if(stop){
   reveal.disconnect();
   document.querySelectorAll('[data-pending],[data-enter]').forEach(show);
   window.removeEventListener('scroll',fallback);
   window.removeEventListener('resize',fallback);
  }else if(!nativeScroll){
   window.addEventListener('scroll',fallback,{passive:true});
   window.addEventListener('resize',fallback);
   fallback();
  }
 }
 motion.addEventListener('click',update);
 calm.addEventListener('change',update);
 update();
 if(!root.classList.contains('still')){
  const pending=Array.from(targets).filter(([el])=>el.getBoundingClientRect().top>=innerHeight);
  for(const [el,{kind,delay}] of pending){
   el.style.setProperty('--wait',(innerWidth<=700?Math.min(delay,50):delay)+'ms');
   el.dataset.pending=kind;
   reveal.observe(el);
  }
  clearDestination();
 }
 targets.clear();
})();
