'use strict';
(() => {
 const canvas=document.querySelector('#studio');
 const holder=canvas.parentElement,hero=holder.parentElement;
 const button=hero.querySelector('.studio-toggle');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const inspection=new URLSearchParams(location.search).has('mesh');
 const mobile=matchMedia('(max-width:539px),(max-width:760px) and (max-aspect-ratio:4/5)');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl||typeof L7studio==='undefined')return;
 const PI=Math.PI;
 const vert=`#version 300 es
 precision highp float;precision highp int;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec2 map;
 layout(location=3) in vec3 waveSin;
 layout(location=4) in vec3 waveCos;
 layout(location=5) in vec3 rippleSin;
 layout(location=6) in vec3 rippleCos;
 layout(location=7) in vec3 wispSin;
 layout(location=8) in vec3 wispCos;
 uniform vec4 wind;
 uniform vec2 flutter;
 uniform vec4 frame;
 uniform vec4 air;
 uniform int kind;
 out vec2 tex;
 out vec3 N;
 void main(){
  // Only the sleeve responds through these modes. The curl has its own strand simulation.
  vec3 drift=waveSin*wind.x+waveCos*wind.y+rippleSin*wind.z+rippleCos*wind.w;
  drift+=wispSin*flutter.x+wispCos*flutter.y;
  vec3 p=pos+drift*(1./6.);
  if(kind==3){
    // Pointer wind acts at the free tip. Anchor the roots at the temple.
    float loose=map.x*map.x;
    p.x+=air.z*7.*loose;
    p.z+=air.w*5.*loose;
  }
  if(kind==4){
    float freeEnd=1.-smoothstep(.02,.71,map.x);
    float wave=sin(6.8*map.x+.78*air.x);
    p.y+=freeEnd*(air.w*13.+air.z*10.*wave);
    p.z+=freeEnd*14.*air.z*cos(map.x*6.8+.68*air.x);
  }
  if(kind==1||kind==4)p+=air.y*vec3(-.23,-1.24,1.28);
  tex=map;N=norm;
  vec2 q=(p.xy-frame.xy)/frame.zw;
  gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,-p.z/650.,1.);
 }`;
 const frag=`#version 300 es
 precision highp float;precision highp int;
 in vec2 tex;
 in vec3 N;
 uniform int kind,clay;
 uniform sampler2D photo;
 uniform vec4 air;
 out vec4 outColor;
 float sat(float n){return clamp(n,0.,1.);}
 void main(){
  vec3 n=normalize(N);if(n.z<0.)n=-n;
  vec3 light=normalize(vec3(-.52,-.64,.65));
  float lightDot=dot(n,light);
  if(clay==1){
    vec3 base=kind==4?vec3(.82,.50,.56):vec3(.94,.91,.85);
    outColor=vec4(base*(.46+.5*sat(lightDot))+.07*pow(1.-n.z,3.),1.);return;
  }
  if(kind==4){
    // The weave follows the actual folds. A broad, matte sheen replaces the bright stripes.
    vec3 fiber=texture(photo,tex).rgb;
    float pin=smoothstep(.67,.76,tex.x);
    float grazing=pow(1.-abs(n.z),2.);
    float fill=.035*(lightDot-.54)+.026*grazing;
    float scattering=.016*pow(max(dot(n,normalize(light+vec3(.0,.0,1.))),.0),4.);
    vec3 silk=fiber*(1.+fill)+scattering*vec3(1.,.94,.9);
    outColor=vec4(mix(silk,fiber,pin),mix(.92+.055*grazing,1.,pin));return;
  }
  if(kind==3){
    vec3 pigment=mix(vec3(.172,.078,.048),vec3(.435,.254,.157),tex.y);
    float gloss=pow(sat(dot(n,normalize(light+vec3(0.,0.,1.)))),8.);
    float fade=smoothstep(.025,.146,tex.x)*(1.-smoothstep(.69,.997,tex.x));
    float density=pow(sat(n.z),1.8)*(.25-.195*tex.y);
    float grain=.87+.13*sin(105.*tex.x-tex.y*7.);
    outColor=vec4(pigment*(.97+.15*lightDot)+gloss*.13,fade*density*grain);return;
  }
  if(kind==2){
   float reflection=pow(max(0.,dot(n,normalize(vec3(-.4,-.28,1.)))),8.);
   outColor=vec4(vec3(.65,.40,.19)+.25*lightDot+reflection*.8,1.);return;
  }
  vec3 albedo=texture(photo,tex).rgb;
  vec3 c=albedo;
  float faceLight=smoothstep(.34,.95,n.z)*.017;
  c+=vec3(1.,.86,.79)*faceLight;
  if(kind==0){
   float pink=length(albedo-vec3(.976,.829,.865));
   float edge=smoothstep(.027,.104,pink);
   if(tex.y>.344&&tex.y<.66&&tex.x<.86)edge=1.;
   if(edge<.015)discard;
   outColor=vec4(c,edge);
  }else outColor=vec4(c,1.);
 }`;
 function shader(type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
 }
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const U=Object.fromEntries(['frame','air','kind','clay','wind','flutter'].map(n=>[n,gl.getUniformLocation(program,n)]));
 gl.uniform1i(U.clay,Number(inspection));
 function decode(value,type){
  const raw=atob(value),buf=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i);
  return new type(buf.buffer);
 }
 function normals(p,idx,no){
  no.fill(0);
  for(let i=0;i<idx.length;i+=3){
   const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
   const X=p[c]-p[a],Y=p[c+1]-p[a+1],Z=p[c+2]-p[a+2];
   const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
   no[a]+=nx;no[a+1]+=ny;no[a+2]+=nz;
   no[b]+=nx;no[b+1]+=ny;no[b+2]+=nz;
   no[c]+=nx;no[c+1]+=ny;no[c+2]+=nz;
  }
  for(let j=0;j<no.length;j+=3){
   const len=Math.hypot(no[j],no[j+1],no[j+2])||1;
   no[j]/=len;no[j+1]/=len;no[j+2]/=len;
  }
 }
 function makeMesh(data){
  const kind=['head','body','gold','lock','silk'].indexOf(data.kind);
  const idx=decode(data.index,Uint16Array),p=Float32Array.from(decode(data.position,Int16Array),v=>v/16);
  const no=new Float32Array(p.length),uv=new Float32Array(p.length*2/3);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  if(data.uv){
   const coords=decode(data.uv,Int16Array);
   for(let i=0;i<uv.length;i++)uv[i]=coords[i]/32767;
  }else{
   for(let i=0;i<p.length/3;i++){
    uv[i*2]=p[i*3]/1672;uv[i*2+1]=p[i*3+1]/941;
   }
  }
  normals(p,idx,no);
  const buffers=[p,no,uv].map((src,i)=>{
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
   gl.bufferData(gl.ARRAY_BUFFER,src,data.keys&&i!==2?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,0,0);return b;
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
  if(kind===1&&data.wind&&data.modes===6){
   const ids=decode(data.windIndex,Uint16Array),packed=decode(data.wind,Int8Array);
   const modes=new Int8Array(p.length*6);
   for(let i=0;i<ids.length;i++)modes.set(packed.subarray(18*i,18*i+18),18*ids[i]);
   const response=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,response);gl.bufferData(gl.ARRAY_BUFFER,modes,gl.STATIC_DRAW);
   for(let i=0;i<6;i++){
    gl.enableVertexAttribArray(3+i);
    gl.vertexAttribPointer(3+i,3,gl.BYTE,false,18,3*i);
   }
  }
  const frames=data.keys&&decode(data.keys,Int16Array);
  function update(seconds){
   // Cubic interpolation of the distance-constrained 3D cloth and hair caches (10 s loop).
   const count=data.count,phase=seconds*.1*count,frame=Math.floor(phase),t=phase-frame;
   const a=((frame+count-1)%count)*p.length,b=(frame%count)*p.length,c=((frame+1)%count)*p.length,d=((frame+2)%count)*p.length;
   const k1=-t*(1-t)*(1-t)*.5,k2=1+t*t*(1.5*t-2.5),k3=t*(.5+t*(2-1.5*t)),k4=.5*t*t*(t-1);
   for(let j=0;j<p.length;j++)p[j]=(k1*frames[a+j]+k2*frames[b+j]+k3*frames[c+j]+k4*frames[d+j])/16;
   normals(p,idx,no);
   gl.bindBuffer(gl.ARRAY_BUFFER,buffers[0]);gl.bufferSubData(gl.ARRAY_BUFFER,0,p);
   gl.bindBuffer(gl.ARRAY_BUFFER,buffers[1]);gl.bufferSubData(gl.ARRAY_BUFFER,0,no);
  }
  return sec=>{
   gl.bindVertexArray(vao);
   if(frames)update(sec);
   gl.uniform1i(U.kind,kind);
   if(kind===3)gl.depthMask(false);
   gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
   if(kind===3)gl.depthMask(true);
  };
 }
 const pieces=L7studio.map(makeMesh);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const mode of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,mode,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
 // The portrait, silk and strands are composited over the rose coastline in CSS.
 gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.clearColor(0,0,0,0);
 let ready=false,visible=true,playing=!reduced.matches,id=0,stamp=0,sec=0;
 let targetX=0,targetY=0,x=0,y=0,scroll=0;
 function render(){
  const {width,height}=holder.getBoundingClientRect();
  const ratio=width/Math.max(1,height);
  const H=mobile.matches?1530:Math.min(1085,Math.max(941,1672/ratio)),W=H*ratio;
  const left=mobile.matches?Math.min(1680-W,1421-W*.63):(1672-W)*.54;
  const top=941-H;
  gl.uniform4f(U.frame,left,top,W,H);
  const b=Math.sin(sec*.4*PI-1);
  // One phase for hair, linen and silk. Pointer input is small and continuous.
  const phase=.2*PI*sec;
  gl.uniform2f(U.flutter,Math.sin(4*phase),Math.cos(4*phase));
  gl.uniform4f(U.wind,Math.sin(phase)+.17*x,Math.cos(phase)+.14*y+.12*scroll,Math.sin(2*phase),Math.cos(2*phase));
  gl.uniform4f(U.air,sec,b,x,y+scroll*.7);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(const draw of pieces)draw(sec);
 }
 function resize(){
  const dpi=Math.min(devicePixelRatio,2,1800/Math.max(1,holder.clientWidth),1920/Math.max(1,holder.clientHeight));
  canvas.width=Math.max(1,Math.round(holder.clientWidth*dpi));canvas.height=Math.max(1,Math.round(holder.clientHeight*dpi));
  gl.viewport(0,0,canvas.width,canvas.height);
  if(ready)render();
 }
 function tick(now){
  if(stamp&&now-stamp<1000/60-1){id=requestAnimationFrame(tick);return;}
  const dt=stamp?Math.min(.08,(now-stamp)/1000):0;
  stamp=now;sec+=dt;
  const approach=1-Math.exp(-dt*2.15);
  x+=(targetX-x)*approach;y+=(targetY-y)*approach;
  scroll+=(Math.min(1,Math.max(0,window.scrollY/holder.clientHeight))-scroll)*approach;
  render();id=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(id);stamp=0;
  if(ready&&visible&&playing&&!document.hidden)id=requestAnimationFrame(tick);
  button.classList.toggle('paused',!playing);
  button.setAttribute('aria-label',playing?'Остановить движение':'Включить движение');
 }
 new ResizeObserver(resize).observe(holder);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero);
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',()=>{playing=!reduced.matches;sync()});
 hero.addEventListener('pointermove',e=>{
  const r=hero.getBoundingClientRect();
  targetX=((e.clientX-r.left)/r.width-.5)*2;
  targetY=((e.clientY-r.top)/r.height-.5)*2;
 },{passive:true});
 hero.addEventListener('pointerleave',()=>{targetX=targetY=0});
 hero.addEventListener('pointerup',e=>{if(e.pointerType==='touch')targetX=targetY=0});
 button.onclick=()=>{playing=!playing;sync()};
 canvas.addEventListener('webglcontextlost',()=>{ready=false;holder.classList.remove('ready');button.hidden=true;sync()});
 const img=new Image();
 img.onload=()=>{
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.generateMipmap(gl.TEXTURE_2D);
  if(gl.getError()!==gl.NO_ERROR)return;
  button.hidden=false;
  function start(){ready=true;resize();holder.classList.add('ready');sync()}
  if(playing||inspection)start();else{button.addEventListener('click',start,{once:true});sync()}
 };
 img.src='assets/portrait-albedo.webp';
})();
