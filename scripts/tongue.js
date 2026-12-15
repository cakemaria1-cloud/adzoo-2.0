(() => {
 const specs = [
  {
    "view": "256.996 1494.66 495.68 468.17",
    "arrow": [
      646.836,
      1516.5,
      627.336,
      1630.0,
      730.836,
      1585.0,
      666.336,
      1585.0,
      656.586,
      1550.75,
      646.836,
      1516.5
    ],
    "curve": [
      278.836,
      1940.99,
      337.574,
      1885.17,
      358.334,
      1901.5,
      453.336,
      1901.5,
      548.338,
      1901.5,
      547.792,
      1740.92,
      627.336,
      1630.0
    ],
    "stroke": 20.0
  },
  {
    "view": "7218.9398 1165.5999 200.6502 235.0301",
    "arrow": [
      7384.18,
      1171.19,
      7377.26,
      1211.48,
      7414.0,
      1195.5,
      7391.1,
      1195.5,
      7387.64,
      1183.35,
      7384.18,
      1171.19
    ],
    "curve": [
      7224.53,
      1395.04,
      7245.38,
      1375.23,
      7270.28,
      1362.5,
      7304.0,
      1362.5,
      7317.31,
      1362.5,
      7342.64,
      1350.28,
      7349.5,
      1327.0,
      7360.02,
      1291.28,
      7360.16,
      1235.32,
      7377.26,
      1211.48
    ],
    "stroke": 8.7669
  },
  {
    "view": "7818.7451 911.344 150.0498 175.501",
    "arrow": [
      7941.84,
      916.219,
      7936.72,
      946.051,
      7963.92,
      934.223,
      7946.97,
      934.223,
      7944.4,
      925.221,
      7941.84,
      916.219
    ],
    "curve": [
      7823.62,
      1081.97,
      7839.06,
      1067.3,
      7857.5,
      1057.87,
      7882.47,
      1057.87,
      7892.32,
      1057.87,
      7911.08,
      1048.82,
      7916.16,
      1031.59,
      7923.95,
      1005.14,
      7924.06,
      963.702,
      7936.72,
      946.051
    ],
    "stroke": 6.49134
  }
];
 const poster = document.querySelector('.poster');
 const snake = document.querySelector('.snake');
 const tongue = snake.querySelector('.snake__tongue');
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const svgNS = 'http://www.w3.org/2000/svg';
 const svg = document.createElementNS(svgNS,'svg');
 svg.setAttribute('class','adz-tongue-svg'); svg.setAttribute('preserveAspectRatio','none'); svg.setAttribute('aria-hidden','true');
 const curve = document.createElementNS(svgNS,'path'), arrow = document.createElementNS(svgNS,'path');
 curve.setAttribute('fill','none'); curve.setAttribute('stroke','#4433FF'); curve.setAttribute('stroke-linecap','round');
 arrow.setAttribute('fill','#4433FF'); arrow.setAttribute('stroke','#4433FF'); arrow.setAttribute('stroke-miterlimit','16');
 svg.append(curve,arrow); tongue.append(svg); tongue.classList.add('adz-tracking');
 let spec, background, word, ad, button, dx=0, dy=0, tx=0, ty=0, active=false, inView=true, frame=0, prev=0, pending=null, lastDraw=0;
 function resize(){
   const idx=matchMedia('(max-width:402px)').matches?2:matchMedia('(max-width:599px)').matches?1:0;
   spec=specs[idx]; background=poster.querySelector('.adz-bg-'+[1680,430,375][idx]);
   if(word)word.classList.remove('adz-hover');
   word=background.querySelector('.adz-word-grow'); ad=background.querySelector('.adz-ad'); button=background.querySelector('.adz-button');
   svg.setAttribute('viewBox',spec.view); curve.setAttribute('stroke-width',spec.stroke); arrow.setAttribute('stroke-width',spec.stroke);
   dx=dy=tx=ty=0; active=false; draw(0,0);
 }
 // Основание языка закреплено; изгибается только свободная часть.
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
 const mul=(a,k)=>[a[0]*k,a[1]*k];
 const len=a=>Math.hypot(...a);
 const unit=a=>mul(a,1/Math.max(len(a),.001));
 const point=(a,i)=>[a[i],a[i+1]];
 const fmt=p=>p.map(v=>v.toFixed(3)).join(' ');
 function forkCenter(a){return mix(point(a,0),point(a,4),.5);}
 function draw(x,y){
   const c=spec.curve, a=spec.arrow, n=c.length;
   // Разделяем кривую Безье, сохраняя направление выхода из пасти.
   const p0=point(c,n-8),p1=point(c,n-6),p2=point(c,n-4),p3=point(c,n-2);
   const t=.66, q0=mix(p0,p1,t),q1=mix(p1,p2,t),q2=mix(p2,p3,t);
   const r0=mix(q0,q1,t),r1=mix(q1,q2,t),exit=mix(r0,r1,t);
   const tangent=unit(sub(exit,r0));
   const base=point(a,2), center=forkCenter(a), axis=sub(center,base);
   const target=add(center,[x,y]);
   const delta=sub(target,exit), distance=len(delta);
   const direction=distance>.001?unit(delta):tangent;
   const angle=Math.atan2(direction[1],direction[0])-Math.atan2(axis[1],axis[0]);
   const cos=Math.cos(angle),sin=Math.sin(angle);
   const rotate=v=>[v[0]*cos-v[1]*sin,v[0]*sin+v[1]*cos];
   // Кончик и язык соединяются в одной точке с общей касательной.
   const join=sub(target,rotate(axis));
   const reach=len(sub(join,exit));
   const handle=Math.min(reach*.36, Math.max(spec.stroke*2,reach*.25));
   const h1=add(exit,mul(tangent,handle)),h2=sub(join,mul(direction,handle));
   let path='M'+fmt(point(c,0));
   for(let i=2;i<n-6;i+=6)path+=' C'+[i,i+2,i+4].map(j=>fmt(point(c,j))).join(' ');
   path+=' C'+[q0,r0,exit].map(fmt).join(' ');
   path+=' C'+[h1,h2,join].map(fmt).join(' ');
   curve.setAttribute('d',path);
   let d='';
   for(let i=0;i<a.length;i+=2)d+=(i?' L':'M')+fmt(add(join,rotate(sub(point(a,i),base))));
   arrow.setAttribute('d',d+' Z');
 }
 const inside=(r,e)=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
 function updatePointer(e){
   if(e.pointerType==='touch'||motion.matches)return;
   word.classList.toggle('adz-hover',inside(button.getBoundingClientRect(),e));
   active=inside(ad.getBoundingClientRect(),e);
   if(active){ const matrix=svg.getScreenCTM(); if(matrix){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()); const center=forkCenter(spec.arrow); tx=p.x-center[0]; ty=p.y-center[1];} }
 }
 function pointer(e){ if(e.pointerType!=='touch'){pending=e;} }
 function leave(){pending=null;active=false; if(word)word.classList.remove('adz-hover');}
 function tick(t){
   frame=0; if(!inView||motion.matches||document.hidden){return;}
   if(pending){updatePointer(pending);pending=null;}
   const dt=prev?Math.min(t-prev,50):16;prev=t;
   const a=1-Math.exp(-dt/105), scale=spec.stroke;
   const targetX=active?tx:Math.sin(t/740)*scale*.75;
   const targetY=active?ty:Math.cos(t/920)*scale*.5;
   dx+=(targetX-dx)*a;dy+=(targetY-dy)*a;
   if(active || t-lastDraw>=30){draw(dx,dy);lastDraw=t;}
   frame=requestAnimationFrame(tick);
 }
 function start(){if(!frame&&inView&&!motion.matches&&!document.hidden){prev=0;frame=requestAnimationFrame(tick);} }
 resize();start();
 document.addEventListener("visibilitychange",()=>{if(document.hidden){leave();cancelAnimationFrame(frame);frame=0;}else start();});
 snake.addEventListener('pointermove',pointer,{passive:true}); snake.addEventListener('pointerleave',leave); snake.addEventListener('pointercancel',leave);
 window.addEventListener('resize',()=>{resize();start();},{passive:true});
 motion.addEventListener('change',()=>{leave();if(motion.matches){cancelAnimationFrame(frame);frame=0;draw(0,0);}else start();});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(inView)start();else{leave();cancelAnimationFrame(frame);frame=0;}},{rootMargin:'100px'}).observe(snake);
})();

// Интерактивность и управление нагрузкой четырёх экранов.
(() => {
    const poster = document.querySelector('.poster');
    const sections = [...poster.querySelectorAll('section')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const hover = matchMedia('(hover: hover)');
    // Карта зон из исходного макета Figma: 16 × 16, три адаптива.
    const hitMap = {"intro":{"keys":["crown2","crown1 crown3","crown2 crown3","crown1 crown2","crown3","crown1",""],"maps":[[0,0,0,3,5,1,4,2,0,3,5,5,4,4,5,5,0,0,0,0,5,5,4,4,0,0,5,5,4,1,5,5,0,0,0,0,5,5,4,4,0,0,5,5,4,1,5,5,0,0,6,0,6,5,6,4,6,0,6,5,6,4,5,5,0,0,6,6,6,6,6,6,6,6,6,6,6,4,4,1,0,0,0,6,6,6,6,6,6,6,6,6,6,4,4,4,0,0,6,6,6,6,6,6,6,6,6,6,6,6,4,4,0,0,6,6,6,6,6,6,6,6,6,6,6,6,4,4,5,5,5,6,6,6,6,6,6,6,6,6,6,0,0,0,5,5,5,6,6,6,6,6,6,6,6,6,6,0,0,0,5,5,6,6,6,6,6,6,6,6,6,6,6,6,0,0,1,4,6,6,6,6,6,6,6,6,6,6,6,6,3,3,4,4,4,6,6,6,6,6,6,6,6,6,6,5,5,5,4,4,6,6,6,6,6,6,6,6,6,6,6,5,5,5,4,4,6,6,6,6,6,6,6,6,6,6,6,6,5,5,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,5],[1,1,2,0,3,5,5,4,4,0,0,3,5,1,4,4,3,3,6,6,6,6,6,6,6,6,6,6,6,6,1,1,2,2,6,6,6,6,6,6,6,6,6,6,6,6,3,3,1,1,6,6,6,6,6,6,6,6,6,6,6,6,2,2,3,3,0,6,6,6,6,6,6,6,6,6,6,5,1,1,2,2,4,6,6,6,6,6,6,6,6,6,6,0,3,3,1,1,6,6,6,6,6,6,6,6,6,6,6,6,2,2,3,3,6,6,6,6,6,6,6,6,6,6,6,6,1,1,2,2,6,6,6,6,6,6,6,6,6,6,6,6,3,3,4,4,6,6,6,6,6,6,6,6,6,6,6,6,0,0,5,5,6,6,6,6,6,6,6,6,6,6,6,6,4,4,0,0,6,6,6,6,6,6,6,6,6,6,6,6,5,5,4,4,6,6,6,6,6,6,6,6,6,6,6,6,0,0,5,5,6,6,6,6,6,6,6,6,6,6,6,6,4,4,0,0,6,6,6,6,6,6,6,6,6,6,6,6,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,0,0],[1,1,1,4,2,0,0,5,5,4,4,2,0,0,5,5,4,4,6,4,6,6,0,6,5,6,4,6,0,0,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,0,0,3,0,6,6,6,6,6,6,6,6,6,6,6,6,4,2,2,2,6,6,6,6,6,6,6,6,6,6,6,6,1,1,4,4,6,6,6,6,6,6,6,6,6,6,6,6,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,0,0,3,0,6,6,6,6,6,6,6,6,6,6,6,6,4,2,2,0,6,6,6,6,6,6,6,6,6,6,6,6,4,1,4,4,6,6,6,6,6,6,6,6,6,6,6,6,5,5,0,0,6,6,6,6,6,6,6,6,6,6,6,6,0,0,2,4,6,6,6,6,6,6,6,6,6,6,6,6,4,2,4,4,6,6,6,6,6,6,6,6,6,6,6,6,4,4,5,5,6,6,6,6,6,6,6,6,6,6,6,6,5,5,3,0,6,6,6,6,6,6,6,6,6,6,6,6,0,3,0,0,6,6,6,6,6,6,6,6,6,6,6,6,0,0]]},"snake":{"keys":["mimicry","","pretend"],"maps":[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]]},"lion":{"keys":["","hook2","hook1","hook3","digits1","digits2","mane","digits3","digits4","digits5","mane fur","digits6","digits7","digits5 fur","digits5 grass1","digits8","mane grass1","digits8 fur","digits5 grass2 fur","digits5 grass2","grass1","digits9 grass1","digits8 grass1","digits9","fur","digits9 fur","grass2","digits9 grass2 fur","digits8 grass2","digits9 grass2","grass1 grass2","grass2 fur","grass2 grass3","grass2 grass3 fur","grass3","grass1 grass3","grass1 grass3 fur","grass1 fur","grass1 grass2 fur","grass3 fur"],"maps":[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,2,2,2,2,2,2,1,1,1,1,0,0,0,0,0,0,2,2,2,2,2,2,1,1,1,1,0,0,0,0,0,0,2,2,2,2,2,2,1,1,1,1,3,3,3,3,3,4,2,2,2,2,2,2,4,4,4,3,3,3,3,3,3,4,2,2,2,2,6,2,5,5,5,3,3,3,3,3,3,5,7,7,6,6,6,6,6,6,7,3,3,3,3,3,3,7,7,6,6,6,10,6,6,6,7,7,7,7,7,7,7,7,8,6,6,10,10,10,6,6,6,8,8,8,8,8,8,8,9,6,6,10,10,10,6,6,9,9,9,9,9,9,13,9,14,16,6,6,6,6,10,10,13,13,13,13,9,13,18,19,20,20,20,6,6,6,24,24,24,24,24,24,24,26,26,26,30,30,0,0,0,0,0,24,24,24,24,24,24,0,32,32,30,30,30,30,32,32,34,36,20,30,26,32,39,35,35,35,20,20,30,26,32,34,35,37,30,30,26,33,39,35,20,20],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,2,2,2,2,2,2,2,0,0,1,1,1,1,1,1,0,2,2,2,2,2,2,2,0,0,1,1,1,1,1,1,0,2,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,3,3,0,0,0,0,8,8,8,8,8,8,3,3,3,3,3,3,8,8,8,8,9,9,9,6,6,6,6,6,3,3,3,3,9,9,9,9,11,11,6,6,10,10,10,6,6,11,11,11,11,11,11,11,12,12,6,6,10,10,10,6,6,6,12,12,12,12,12,12,15,15,6,6,6,6,6,10,10,17,15,15,15,15,17,15,21,21,23,23,23,23,25,25,25,25,25,25,23,27,27,29,30,30,20,0,24,24,24,24,24,24,24,24,24,31,32,32,30,30,30,30,32,32,35,35,20,30,26,32,32,35,35,35,20,20,30,26,32,34,35,20,30,30,26,32,34,35,20,20],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,2,2,2,2,2,2,2,0,0,1,1,1,1,1,1,0,2,2,2,2,2,2,2,0,0,1,1,1,1,1,1,0,2,2,2,2,2,2,2,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,3,3,3,3,3,3,5,5,5,5,7,7,7,7,7,7,3,3,3,3,3,3,7,7,7,7,8,8,8,8,8,8,3,3,3,3,3,3,8,8,8,8,9,9,9,6,6,6,6,6,6,9,9,9,9,9,9,9,11,11,6,6,10,10,10,6,6,11,11,11,11,11,11,11,12,12,6,6,6,10,6,6,10,12,12,12,12,12,12,12,22,22,15,15,6,6,10,17,17,17,17,15,15,17,28,28,30,20,20,0,0,24,24,24,24,24,24,24,24,31,32,32,30,30,30,30,33,33,36,36,37,38,31,33,32,35,35,35,20,20,30,26,32,34,35,35,30,30,26,32,34,35,20,20]]},"final":{"keys":["","bloom1","bloom2","bloom3","bloom4","watch","sprig1","answer","answer sprig4","answer sprig1","sprig4","sprig2","sprig2 sprig4","sprig2 sprig3","sprig3"],"maps":[[0,1,0,0,0,2,0,0,0,0,3,0,0,0,4,0,1,1,1,0,0,2,2,0,0,3,3,3,0,4,4,4,0,1,0,0,0,2,2,0,0,3,3,0,0,0,4,0,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,6,0,0,0,0,0,7,7,7,7,7,8,8,8,9,9,9,7,7,7,7,7,0,0,0,0,0,0,10,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11,11,13,14,14,0,0,0,0,0,0,0,0,0,0,0,11,11,13,14,14,0,0,0,0,0,0,0,0,0,0,0,0,11,13,14,0,0,0,0,0,0],[0,0,0,1,1,1,0,0,0,0,2,2,2,0,0,0,0,0,0,1,1,1,0,0,0,0,2,2,2,0,0,0,0,0,0,3,3,0,0,0,0,0,0,4,4,0,0,0,0,0,3,3,3,3,0,0,0,0,4,4,4,4,0,0,0,0,0,3,3,0,0,0,0,0,0,4,4,0,0,0,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,0,0,0,0,0,7,7,7,7,7,7,8,7,9,9,9,7,7,7,7,7,0,0,0,0,0,10,10,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,12,12,0,14,14,0,0,0,0,0,0,0,0,0,0,0,11,11,13,14,14,0,0,0,0,0,0,0,0,0,0,0,0,11,13,14,0,0,0,0,0,0],[0,0,0,1,1,1,0,0,0,0,2,2,2,0,0,0,0,0,0,1,1,1,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,0,0,0,0,4,4,4,0,0,0,0,0,0,3,3,3,0,0,0,0,4,4,4,0,0,0,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,0,0,0,0,0,7,7,7,7,7,7,7,7,9,9,9,7,7,7,7,7,7,7,7,7,7,8,8,8,7,9,7,7,7,7,7,7,0,0,0,0,0,0,12,12,11,14,14,0,0,0,0,0,0,0,0,0,0,0,11,11,13,14,14,0,0,0,0,0,0,0,0,0,0,0,0,11,13,14,0,0,0,0,0,0]]}};
    const visible = new Set();
    const eyes = new Map(sections.map(s => [s, [...s.querySelectorAll('.pupil')]]));
    let last = null, frame = 0, current = null, hot = [], speed = new Map();
    const breakpoint = () => matchMedia('(max-width:402px)').matches ? 2 : matchMedia('(max-width:599px)').matches ? 1 : 0;
    const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
    const setSpeed = (element, rate) => {
        if(speed.get(element) === rate) return;
        speed.set(element, rate);
        for(const animation of element.getAnimations()) {
            if(animation.animationName !== 'run' && animation.animationName !== 'spin') continue;
            if(animation.updatePlaybackRate) animation.updatePlaybackRate(rate);
            else animation.playbackRate = rate;
        }
    };
    const clear = () => {
        if(current) for(const key of hot) current.classList.remove('hot-' + key);
        for(const element of speed.keys()) setSpeed(element, 1);
        hot = []; current = null;
    };
    const updateVisibility = () => {
        poster.classList.toggle('is-hidden', document.hidden);
        poster.classList.toggle('snake-visible', visible.has(sections[1]) && !document.hidden);
    };
    if('IntersectionObserver' in window) {
        sections.forEach(s => s.classList.add('is-offscreen'));
        const observer = new IntersectionObserver(entries => {
            for(const e of entries) {
                e.target.classList.toggle('is-offscreen', !e.isIntersecting);
                if(e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
            }
            updateVisibility();
            if(last) schedule();
        }, {rootMargin:'64px 0px'});
        sections.forEach(s => observer.observe(s));
    } else { sections.forEach(s => visible.add(s)); updateVisibility(); }
    function update() {
        frame = 0;
        if(!last || document.hidden || !hover.matches || motion.matches) { clear(); return; }
        const section = sections.find(s => {const r=s.getBoundingClientRect();return last.x>=r.left && last.x<=r.right && last.y>=r.top && last.y<r.bottom;});
        if(section) {
            const r = section.getBoundingClientRect();
            const x = clamp((last.x-r.left)/r.width*100,0,99.999);
            const y = clamp((last.y-r.top)/r.height*100,0,99.999);
            const data = hitMap[section.classList[0]];
            const cell = Math.floor(y/6.25)*16+Math.floor(x/6.25);
            let keys = data.keys[data.maps[breakpoint()][cell]].split(' ').filter(Boolean);
            if(last.petal && section.classList.contains('lion')) keys.push('petal','mane');
            keys = [...new Set(keys)];
            if(section!==current || keys.join(' ')!==hot.join(' ')) {
                clear(); current=section;hot=keys;
                for(const key of hot) section.classList.add('hot-'+key);
                for(const key of hot) {
                    const el=section.querySelector('.'+section.classList[0]+'__'+key);
                    if(!el) continue;
                    if(el.classList.contains('row')) setSpeed(el.querySelector('.row-track'),2.2);
                    else if(el.classList.contains('bloom') || key==='mane') setSpeed(el,2.7);
                }
            }
            // Непрерывные координаты вместо скачков между клетками.
            for(const s of visible) {
                const sr=s.getBoundingClientRect();
                const sy=clamp((last.y-sr.top)/sr.height*100,-10,110);
                for(const eye of eyes.get(s)) {
                    eye.style.setProperty('--x',x.toFixed(2));
                    eye.style.setProperty('--y',sy.toFixed(2));
                }
            }
        } else clear();
    }
    function schedule(){ if(!frame) frame=requestAnimationFrame(update); }
    poster.addEventListener('pointermove', e=>{if(e.pointerType==='touch')return;last={x:e.clientX,y:e.clientY,petal:!!e.target.closest('.petal')};schedule();},{passive:true});
    poster.addEventListener('pointerleave',()=>{last=null;clear();});
    window.addEventListener('scroll',()=>{if(last)schedule();},{passive:true});
    window.addEventListener('resize',()=>{clear();if(last)schedule();},{passive:true});
    document.addEventListener('visibilitychange',()=>{updateVisibility();if(document.hidden)clear();else if(last)schedule();});
    motion.addEventListener('change',()=>{clear();if(last)schedule();});
})();
