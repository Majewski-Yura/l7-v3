'use strict';
(() => {
 if(!window.Path2D||!window.IntersectionObserver)return;
 const W=1536, H=1024;
 // Outlines follow the glass rims in the two original images. Draw rear to
 // front so that the hidden part of every plate stays behind its neighbour.
 const scan=[
  'M1084 142L1247 115Q1278 110 1298 134Q1304 142 1304 175V759Q1304 806 1245 801L1084 786Z',
  'M876 100L1034 70Q1045 69 1069 81Q1087 91 1087 117V808Q1089 856 1024 853L876 836Z',
  'M204 203Q202 162 246 148L803 35Q824 30 846 41L868 53Q880 63 879 89V859Q879 895 824 910Q819 912 789 906L247 829Q204 825 204 785Z'
 ].map(path=>new Path2D(path));
 const volume=[
  'M259 682L462 650H1070L1261 679L1323 692Q1354 702 1354 719V748Q1353 768 1312 782L857 939Q781 968 666 939L223 793Q180 780 180 762V721Q180 707 215 697Z',
  'M252 569L462 536H1070L1250 568L1323 582Q1355 592 1355 610V637Q1354 653 1314 665L861 798Q779 817 678 791L211 666Q178 657 178 640V610Q178 592 213 583Z',
  'M250 456L462 417H1070L1247 454L1322 473Q1357 484 1357 498V526Q1357 543 1317 554L860 683Q779 703 681 678L205 550Q177 543 177 522V496Q178 479 215 470Z',
  'M250 350L462 298H1070L1245 342L1324 363Q1358 373 1358 389V414Q1357 431 1316 443L860 565Q779 582 681 559L208 438Q177 431 177 414V387Q177 369 214 361Z',
  'M250 235L462 186H1070L1236 225L1327 251Q1359 259 1359 273V302Q1359 317 1312 329L860 445Q779 466 681 441L208 324Q175 316 175 299V266Q175 251 210 245Z',
  'M173 154Q173 135 220 126L692 16Q763 2 843 16L1324 129Q1361 137 1361 156V184Q1359 201 1315 210L857 325Q781 344 681 322L203 204Q173 198 173 181Z'
 ].map(path=>new Path2D(path));
 const clamp=n=>Math.min(1,Math.max(n,0));
 const smooth=n=>n*n*(3-2*n);
 const states=new Map();
 // Clip only the caustics under the object, preserving the original falloff.
 function shadow(img,isScan,compact=false){
  const layer=document.createElement('canvas');
  layer.width=W;layer.height=H;
  const c=layer.getContext('2d');
  c.save();
  c.clip(new Path2D(isScan
   ?'M0 710L205 784Q202 824 256 831L796 907Q871 918 879 836L1020 853Q1081 856 1088 789L1250 804Q1302 807 1304 756L1536 707V1024H0Z'
   :'M0 655L183 751Q180 779 215 790L663 934Q778 962 877 934L1311 787Q1352 773 1353 748L1536 655V1024H0Z'));
  c.drawImage(img,0,0);
  c.restore();
  c.globalCompositeOperation='destination-in';
  if(isScan){c.translate(757,868);c.scale(740,156)}
  else {c.translate(768,821);c.scale(762,203)}
  const grad=c.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(isScan ? .56 : .48,'white');grad.addColorStop(1,'transparent');
  c.fillStyle=grad;c.fillRect(-2,-6,4,12);
  if(compact){
   c.setTransform(1,0,0,1,0,0);
   const fade=c.createLinearGradient(700,0,942,0);
   fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');
   c.fillStyle=fade;c.fillRect(0,0,W,H);
  }
  return layer;
 }
 function draw(s,opening){
  const {art,img,canvas,isScan,ctx}=s;
  if(opening===1||calm.matches){
   art.classList.remove('unfolding');
   if(!calm.matches&&s.progress!==null&&s.progress<1)art.classList.add('scanning');
   return;
  }
  art.classList.remove('scanning');
  const layers=isScan?scan:volume;
  const close=1-smooth(opening);
  const zoom=1-.12*close;
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  ctx.clearRect(0,0,W,H);
  ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-W/2,-H/2);
  s.shadow??=shadow(img,isScan);
  if(isScan){
   s.compact??=shadow(img,true,true);
   const split=(1-close)**3;
   ctx.globalAlpha=split;
   ctx.drawImage(s.shadow,0,0);
   ctx.globalAlpha=(1-split)*(1-.19*close);
   ctx.drawImage(s.compact,209*close,0);
  }else{
   ctx.globalAlpha=1-.55*close;
   ctx.drawImage(s.shadow,0,-253*close);
  }
  ctx.globalAlpha=1;
  for(let i=0;i<layers.length;i++){
   ctx.save();
   if(isScan)ctx.translate((i-1)*209*close,0);
   else ctx.translate(0,[-253,-153,-52,51,157,266][i]*close);
   ctx.clip(layers[i]);
   ctx.drawImage(img,0,0);
   ctx.restore();
  }
  art.classList.add('unfolding');
 }
 let frame=0;
 const enqueue=()=>{if(!frame)frame=requestAnimationFrame(tick)};
 function tick(now){
  frame=0;
  for(const s of states.values()){
   if(!s.visible||!s.ready)continue;
   const {top,height,width}=s.art.getBoundingClientRect();
   if(!width)continue;
   const start=innerHeight-.47*height;
   const end=Math.min(innerHeight*.27,start-180);
   const target=calm.matches?1:clamp((start-top)/(start-end));
   const prev=s.progress;
   const scale=Math.min(1,width*devicePixelRatio/W);
   const pw=Math.round(W*scale), ph=Math.round(H*scale);
   const resized=pw!==s.canvas.width||ph!==s.canvas.height;
   if(resized){s.canvas.width=pw;s.canvas.height=ph}
   if(!resized&&prev===target)continue;
   // Damped tracking absorbs wheel steps and allows immediate reversal.
   const dt=Math.min(38,now-s.last);
   const current=prev===null||calm.matches||Math.abs(target-prev)<.001
    ?target:prev+(1-Math.exp(-dt/105))*(target-prev);
   draw(s,current);
   s.last=now;
   s.progress=current;
   if(current!==target)enqueue();
  }
 }
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)states.get(e.target).visible=e.isIntersecting;
  enqueue();
 },{rootMargin:'240px 0px'});
 for(const art of document.querySelectorAll('#diagnostics .optical')){
  const img=art.querySelector('img');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)continue;
  canvas.className='slices';canvas.setAttribute('aria-hidden','true');
  art.insertBefore(canvas,art.querySelector('svg'));
  const state={art,img,canvas,ctx,isScan:art.classList.contains('scan'),last:0,progress:null};
  states.set(art,state);
  observer.observe(art);
  function ready(){state.ready=true;enqueue()}
  if(img.complete&&img.naturalWidth)ready();else img.addEventListener('load',ready,{once:true});
  art.addEventListener('animationend',e=>{
   if(e.target.matches('.scanner,use:last-child'))art.classList.remove('scanning');
  });
  art.addEventListener('pointerenter',()=>{
   if(!calm.matches&&state.progress===1)art.classList.add('scanning');
  });
 }
 window.addEventListener('resize',enqueue);
 window.addEventListener('scroll',enqueue,{passive:true});
 calm.addEventListener('change',enqueue);
})();
