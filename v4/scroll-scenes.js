'use strict';
(() => {
 const about=document.getElementById('about'), services=document.getElementById('services');
 const reviews=document.getElementById('reviews'), form=document.getElementById('quick');
 const gallery=about.querySelector('.tour-grid'), trigger=gallery.querySelector('button');
 const hero=document.querySelector('.hero'), coast=hero.querySelector('.coast');
 const manualCoast=!CSS.supports('(animation-timeline:--coast-exit) and (animation-range:exit-crossing 0% exit-crossing 54%)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ramp=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const px=x=>x.toFixed(2)+'px';
 let job=0,lastCover,lastPush,lastCoast;
 const queue=()=>{if(!job)job=requestAnimationFrame(render)};
 function render(){
  job=0;
  if(reduced.matches)return;
  // Geometry is sampled on untransformed anchors. No wheel/touch capture or inertia.
  const h=window.innerHeight;
  const serviceY=services.getBoundingClientRect().top;
  const formY=form.getBoundingClientRect().top;
  if(manualCoast){
   const frame=hero.getBoundingClientRect();
   const progress=ramp(-frame.top/Math.max(1,.54*frame.height));
   if(progress!==lastCoast){
    coast.style.setProperty('--coast-progress',progress.toFixed(5));
    lastCoast=progress;
   }
  }
  const cover=ramp((.93-serviceY/h)/.84);
  const approach=ramp((1.08-formY/h)/.38);
  const release=ramp((.71-formY/h)/.43);
  const push=approach+release;
  const adjust=lastCover!==cover;
  const advance=lastPush!==push;
  if(!(adjust||advance))return;
  const gap=adjust?Math.max(0,serviceY-about.getBoundingClientRect().bottom):0;
  const trailing=adjust?gallery.lastElementChild.offsetHeight:0;
  const actionAtBottom=adjust&&trigger.offsetHeight>=gallery.offsetHeight-2;
  const space=advance?Math.max(0,formY-reviews.getBoundingClientRect().bottom):0;

  if(adjust){
   // The image deck recedes. The services panel stays at native scroll speed.
   const depth=Math.min(132,trailing*.39,h*.175);
   const shift=Math.min(gap+depth,h*.445)*cover;
   about.style.setProperty('--cover-offset',px(shift));
   about.style.setProperty('--gallery-scale',String(1-.048*cover));
   about.style.setProperty('--tour-action',px(actionAtBottom?Math.min(0,gap-shift)/.952:0));
   lastCover=cover;
  }
  if(advance){
   // Gather the gap first, then carry the entire reviews group away, controls included.
   const distance=Math.min(space*.63,h*.125,110);
   const pressure=distance*approach*(1-release);
   reviews.style.setProperty('--push-offset',px(pressure));
   form.style.setProperty('--form-scale',String(1-.068*(1-release)*approach));
   lastPush=push;
  }
 }
 function reset(){lastCover=lastPush=undefined;queue()}
 new ResizeObserver(reset).observe(document.body);
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',reset);
 window.addEventListener('pageshow',reset);
 reduced.addEventListener('change',reset);
 queue();
})();
