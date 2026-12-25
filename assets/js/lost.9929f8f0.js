(function(){
  var sec=document.querySelector('[data-rain]');if(!sec)return;
  var cv=sec.querySelector('canvas'),cx=cv.getContext('2d'),img=new Image();img.decoding='async';img.src=sec.dataset.dot;
  var still=matchMedia('(prefers-reduced-motion: reduce)'),W=0,H=0,dpr=1,B=[],spawn=true,last=0,acc=0,raf=0,px=-1e4,py=-1e4;
  var CAP=innerWidth<700?70:150;
  function size(){var r=sec.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0)}
  function add(y){var r=9+Math.random()*13;B.push({x:r+Math.random()*(W-2*r),y:y==null?-r-Math.random()*40:y,vx:(Math.random()-.5)*40,vy:Math.random()*60,r:r,a:Math.random()*6.28,o:1,fade:0})}
  function stepSim(dt){var g=1500;
    for(var i=0;i<B.length;i++){var b=B[i];b.vy+=g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt/b.r;
      var dx=b.x-px,dy=b.y-py,d=Math.hypot(dx,dy),R=70+b.r;if(d<R&&d>0){var f=(R-d)/R*1800*dt;b.vx+=dx/d*f*60*dt*10;b.vy+=dy/d*f*60*dt*10}
      if(b.y+b.r>H){b.y=H-b.r;b.vy*=-.32;b.vx*=.92}
      if(b.x-b.r<0){b.x=b.r;b.vx*=-.5}if(b.x+b.r>W){b.x=W-b.r;b.vx*=-.5}
      if(b.fade){b.o-=dt*2;}}
    for(var it=0;it<2;it++)for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){var p=B[i],q=B[j],dx=q.x-p.x,dy=q.y-p.y,rr=p.r+q.r;if(Math.abs(dx)>rr||Math.abs(dy)>rr)continue;var d=Math.hypot(dx,dy);if(d>=rr||d===0)continue;
      var nx=dx/d,ny=dy/d,ov=(rr-d)/2;p.x-=nx*ov;p.y-=ny*ov;q.x+=nx*ov;q.y+=ny*ov;var rv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(rv<0){var im=-(1.3)*rv/2;p.vx-=im*nx;p.vy-=im*ny;q.vx+=im*nx;q.vy+=im*ny}}
    B=B.filter(function(b){return b.o>0})}
  function draw(){cx.clearRect(0,0,W,H);for(var i=0;i<B.length;i++){var b=B[i];cx.save();cx.globalAlpha=Math.max(0,b.o);cx.fillStyle='rgba(120,60,20,.14)';cx.beginPath();cx.ellipse(b.x,Math.min(H-1,b.y+b.r*.92),b.r*.8,b.r*.22,0,0,6.283);cx.fill();cx.translate(b.x,b.y);cx.rotate(b.a);
    if(img.complete&&img.naturalWidth)cx.drawImage(img,-b.r,-b.r,2*b.r,2*b.r);else{cx.fillStyle='#e87532';cx.beginPath();cx.arc(0,0,b.r,0,6.283);cx.fill()}cx.restore()}}
  function loop(t){var dt=Math.min(.033,(t-(last||t))/1000);last=t;
    if(spawn){acc+=dt;while(acc>.11){acc-=.11;add();var live=B.filter(function(b){return !b.fade});if(live.length>CAP){live[0].fade=1}}}
    stepSim(dt/2);stepSim(dt/2);draw();raf=requestAnimationFrame(loop)}
  function pile(){B=[];for(var i=0;i<CAP*.7;i++){add(H-Math.random()*H*.3)}for(var k=0;k<240;k++)stepSim(1/120);draw()}
  function start(){cancelAnimationFrame(raf);last=0;if(still.matches){pile()}else raf=requestAnimationFrame(loop)}
  sec.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top},{passive:true});
  sec.addEventListener('pointerleave',function(){px=py=-1e4});
  [].forEach.call(document.querySelectorAll('[data-rain-stop]'),function(a){a.addEventListener('click',function(){spawn=false})});
  document.addEventListener('visibilitychange',function(){if(document.hidden)cancelAnimationFrame(raf);else if(!still.matches){last=0;raf=requestAnimationFrame(loop)}});
  new ResizeObserver(function(){size();if(still.matches)pile()}).observe(sec);
  still.addEventListener('change',start);
  size();img.onload=function(){if(still.matches)draw()};start();
})();
