'use strict';
(() => {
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
breeze.addEventListener('playing',async()=>{
 try{
  await art.querySelector('.cover').decode();
  breeze.classList.add('ready');
 }catch{breeze.classList.remove('ready')}
},{once:true});
breeze.addEventListener('error',()=>{breeze.classList.remove('ready');motion.hidden=true});
calm.addEventListener('change',syncMotion);
document.addEventListener('visibilitychange',syncMotion);
const modalChange=new MutationObserver(syncMotion);
for(const el of [tour,panel])modalChange.observe(el,{attributeFilter:['open']});
new IntersectionObserver(([e])=>{inView=e.isIntersecting;syncMotion()}).observe(art);
})();
