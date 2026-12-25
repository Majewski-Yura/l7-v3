'use strict';
(() => {
 const header=$('.header'), hero=$('.hero'), root=document.documentElement;
 const booking=hero.querySelector('[data-book]');
 let queued=false,range=Math.max(1,root.scrollHeight-innerHeight);
 function paint(){
   queued=false;
   const pos=Math.max(0,window.scrollY);
   // Keep a single booking action visible as the cover passes behind the header.
   const passed=pos>40&&(booking.getBoundingClientRect().bottom<=header.firstElementChild.offsetHeight||document.getElementById("about").getBoundingClientRect().top<booking.getBoundingClientRect().bottom);
   header.classList.toggle('pinned',pos>40);
   header.classList.toggle('with-actions',passed);
   header.style.setProperty('--read',Math.min(1,pos/range));
 }
 function queue(){
   if(!queued){queued=true;requestAnimationFrame(paint)}
 }
 new ResizeObserver(()=>{
   range=Math.max(1,root.scrollHeight-window.innerHeight);
   queue();
 }).observe(document.body);
 window.addEventListener('scroll',queue,{passive:true});
 paint();

 // Each section is staged before entering the viewport. No visibility or opacity toggle.
 const live=new Set();
 const curve='cubic-bezier(.19,.77,.22,1)';
 function play(el,frames,duration,delay=0){
  if(!el||!motionOK())return;
  const anim=el.animate(frames,{duration,delay,easing:curve,fill:'backwards'});
  live.add(anim);
  anim.oncancel=anim.onfinish=()=>live.delete(anim);
 }
 const lift=(el,dy,delay=0)=>play(el,[{translate:'0 '+dy+'px'},{translate:'0 0'}],980,delay);
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const el=entry.target;
   reveal.unobserve(el);
   if(!motionOK()||entry.boundingClientRect.top<innerHeight*.55||el.matches(':focus-within'))continue;
   const index=Math.min(3,Math.max(0,[...el.parentNode.children].indexOf(el)));
   if(el.matches('.section-label')){
    lift(el,20);
    lift(el.querySelector('.index'),8,90);
   }else if(el.matches('.lead,.quick-intro,.call')){
    lift(el,38,35);
   }else if(el.matches('.doctors,.facts')){
    [...el.children].forEach((card,i)=>{
     lift(card,32,i*78);
     const picture=card.querySelector('.portrait');
     if(picture)play(picture,[{clipPath:'inset(0 0 10% 0 round 20px)'},{clipPath:'inset(0 0 0 0 round 16px)'}],1150,i*78);
    });
   }else if(el.matches('.story,.tour-grid button,.test')){
    lift(el,30,index*70);
    const photo=el.querySelector('img');
    if(photo&&!el.matches('.test'))play(photo,[{transform:'scale(1.075) translateY(1.6%)'},{transform:'scale(1) translateY(0)'}],1450,index*70);
    lift(el.querySelector('.story-intro,.test>div'),18,100+index*60);
   }else if(el.matches('.rates')){
    [...el.children].forEach((row,i)=>lift(row,17,i*54));
   }else if(el.matches('.locations,.faq')){
    [...el.children].forEach((row,i)=>lift(row,17,i*55));
   }else lift(el,22,el.matches('.review')?index*70:50);
  }
 },{rootMargin:'0px 0px 64px 0px'});
 const targets=$$('.section-label,.lead,.facts,.tour-grid button,.frequent,.rates,.story,.doctors,.faq,.review,.quick-intro,.quick-body,.call,.locations');
 for(const el of targets){
  if(el.getBoundingClientRect().top>=innerHeight)reveal.observe(el);
 }
 calm.addEventListener('change',()=>{if(calm.matches)for(const anim of live)anim.cancel()});
})();
