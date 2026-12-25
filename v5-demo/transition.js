(()=>{
 const by=id=>document.querySelector(id);
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function wrap(start,end,cls){
  const block=document.createElement('div');
  block.className=cls;
  start.before(block);block.append(start);
  if(end)block.append(end);
  return block;
 }
 const pairs=[wrap(by('.hero'),by('#about'),'overlap'),wrap(by('#blog'),by('#questions'),'overlap')];
 const section=by('#diagnostics'),seq=wrap(section,null,''),panel=by('.tests');
 const cards=[...panel.querySelectorAll('.test')], figures=cards.map(c=>c.querySelector('figure'));
 const steps=document.createElement('div');steps.className='steps';
 const buttons=['Маммография','УЗИ груди','3D-УЗИ ABUS'].map((label,i)=>{
  const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>scrollBy({top:seq.getBoundingClientRect().top-pin+i*distance/2,behavior:'smooth'});
  steps.append(b);return b;
 });
 panel.before(steps);
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.className='dust';canvas.width=900;canvas.height=600;panel.append(canvas);
 const clouds=[];
 async function sample(fig){
  const img=fig.querySelector('img'),mask=new Image();
  img.loading='eager';
  const echo=fig.classList.contains("echo");if(!echo)mask.src=getComputedStyle(fig).maskImage.slice(5,-2);
  await Promise.all([img.decode(),echo?null:mask.decode()]);
  const tmp=document.createElement('canvas');tmp.width=180;tmp.height=120;
  const g=tmp.getContext('2d');g.drawImage(img,0,0,180,120);if(!echo){g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,180,120)}
  const pixels=g.getImageData(0,0,180,120).data,points=[];
  for(let i=0;i<pixels.length;i+=4){
   if(echo?pixels[i+3]<12:pixels[i+3]<100||pixels[i+1]>237)continue;
   const x=(i/4%180)*5,y=Math.floor(i/720)*5;
   points.push({x,y,c:'rgb('+pixels[i]+','+pixels[i+1]+','+pixels[i+2]+')'});
  }
  for(let j=points.length-1;j>0;j--){
   const k=Math.floor(Math.random()*(j+1));[points[j],points[k]]=[points[k],points[j]];
  }
  return points;
 }
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 let failed=false,pin=0,distance=0,last=-1,queued=false;
 function layout(){
  pairs.forEach(pair=>pair.style.setProperty('--hold',Math.min(0,innerHeight-pair.firstChild.offsetHeight)+'px'));
  seq.className='sequence';
  steps.hidden=false;
  if(failed||reduced.matches||section.offsetHeight>innerHeight+1){
   seq.className='';steps.hidden=true;canvas.hidden=true;
   cards.forEach((c,i)=>{c.inert=false;figures[i].style.opacity='';c.lastElementChild.style.cssText=''});
   return;
  }
  steps.hidden=false;canvas.hidden=false;
  pin=0;
  const title=section.querySelector(".row-heading");
  steps.style.top=title.offsetTop+(title.offsetHeight-steps.offsetHeight)/2+"px";
  seq.style.setProperty('--pin',pin+'px');
  distance=seq.offsetHeight-section.offsetHeight;
  const r=figures[0].getBoundingClientRect(),base=panel.getBoundingClientRect();
  Object.assign(canvas.style,{left:r.left-base.left+'px',top:r.top-base.top+'px',width:r.width+'px',height:r.height+'px'});
  last=-1;render();
 }
 function render(){
  queued=false;if(!seq.className)return;
  const y=-seq.getBoundingClientRect().top;
  const edge=Math.max(-y,y-distance,0)/innerHeight;
  const depth=ease(edge*1.28), side=y<0?1:-1;
  section.style.setProperty('--cut',depth*5+'%');
  section.style.setProperty('--round',depth*58+'px');
  section.style.setProperty('--rise',side*depth*46+'px');
  section.style.setProperty('--drift',side*depth*92+'px');
  section.style.setProperty('--zoom',1-depth*.09);
  const pos=clamp(y/distance)*2,stage=+(pos>=1),t=ease((pos-stage-.18)/.64),phase=stage+t;
  if(phase===last)return;last=phase;
  const active=Math.round(phase);
  cards.forEach((c,i)=>{
   const a=Math.abs(i-phase);figures[i].dataset.open=1-ease(a/.33);
   c.inert=active!==i;
   buttons[i].setAttribute('aria-pressed',String(i===active));
   figures[i].style.opacity=1-ease(a/.39);
   const copy=c.lastElementChild;
   copy.style.opacity=i===active?1:0;
      copy.style.transform="translateY("+(i===active?0:(i-active)*32)+"px)";
  });
  ctx.clearRect(0,0,900,600);
  if(!clouds.length||!t||t===1)return;
  const a=clouds[stage],b=clouds[stage+1],wave=Math.sin(t*Math.PI);
  ctx.globalAlpha=ease(wave*1.65);
  const mix=ease(wave), count=Math.min(7600,a.length,b.length);
  for(let i=0;i<count;i++){
   const u=a[i],v=b[i],row=Math.floor(i/128),col=i%128;
   const x=(u.x*(1-t)+v.x*t)*(1-mix)+mix*(69+col*6);
   const angle=col*.066+row*.082+t*4+stage*2;
   const z=Math.sin(angle);
   const y=(u.y*(1-t)+v.y*t)*(1-mix)+mix*(300+(row-count/256)*5.4+z*76+36*Math.cos(col*.11-t*6));
   const size=2.1+1.1*z+Math.sin(i)*.65;
   ctx.fillStyle=i%11===0?'#fff':z>0?'#ffcedb':'#fc8eb1';
   ctx.fillRect(x,y,size,size);
   if(i%157===0){ctx.fillRect(x-5,y,12,1);ctx.fillRect(x,y-5,1,12)}
  }
 }
 Promise.all(figures.map(sample)).then(data=>{clouds.push(...data);last=-1;render()}).catch(()=>{failed=true;seq.className='';steps.remove();canvas.remove();cards.forEach((c,i)=>{c.inert=false;figures[i].style.opacity='';c.lastElementChild.style.cssText=''});});
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(render)}},{passive:true});
 addEventListener('resize',layout);reduced.addEventListener('change',layout);
 document.fonts.ready.then(layout);layout();
})();
