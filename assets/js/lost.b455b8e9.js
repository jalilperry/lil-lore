(function(){
  var sec=document.querySelector('[data-rain]');if(!sec)return;
  var cv=sec.querySelector('canvas'),cx=cv.getContext('2d'),img=new Image();img.decoding='async';img.src=sec.dataset.dot;
  var still=matchMedia('(prefers-reduced-motion: reduce)'),W=0,H=0,dpr=1,B=[],spawn=true,last=0,acc=0,raf=0,px=-1e4,py=-1e4;
  var CAP=innerWidth<700?70:150;

  // sound: startup chime, then chrome clinks on landing, fading to silence
  var AC=window.AudioContext||window.webkitAudioContext,ac=null,master=null,verb=null,t0=-1,played=false;
  function ir(){var n=ac.sampleRate*2.4,b=ac.createBuffer(2,n,ac.sampleRate);for(var c=0;c<2;c++){var d=b.getChannelData(c);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}return b}
  function boot(){if(played||!AC)return;if(!ac){try{ac=new AC()}catch(e){return}master=ac.createGain();master.gain.value=.55;verb=ac.createConvolver();verb.buffer=ir();var wet=ac.createGain();wet.gain.value=.35;verb.connect(wet);wet.connect(ac.destination);master.connect(ac.destination);master.connect(verb)}
    if(ac.state!=='running'){ac.resume().then(function(){ac.state==='running'&&chime()}).catch(function(){});return}chime()}
  function chime(){if(played)return;played=true;var t=ac.currentTime+.05;t0=t;
    [130.81,196,261.63,329.63,392,493.88,587.33].forEach(function(f,i){[0,6].forEach(function(dt){var o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();o.type=dt?'triangle':'sine';o.frequency.value=f;o.detune.value=dt*(i%2?1:-1);lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(4200,t+.25);lp.frequency.exponentialRampToValueAtTime(1400,t+3);
      var pk=(dt?.025:.06)*(1-i*.07);g.gain.setValueAtTime(1e-4,t);g.gain.exponentialRampToValueAtTime(pk,t+.03+i*.012);g.gain.exponentialRampToValueAtTime(1e-4,t+3.4);o.connect(lp);lp.connect(g);g.connect(master);o.start(t);o.stop(t+3.5)})})}
  var lastClink=0;
  function clink(v){if(!ac||t0<0||ac.state!=='running')return;var now=ac.currentTime,age=now-t0;if(age<1.3||age>7)return;if(now-lastClink<.07)return;lastClink=now;
    var fade=Math.pow(1-(age-1.3)/5.7,2)*Math.min(1,v/600),base=1900+Math.random()*900;if(fade<.01)return;
    [[1,.5,.28],[2.76,.32,.16],[5.4,.2,.09],[8.93,.1,.05]].forEach(function(p){var o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=base*p[0];g.gain.setValueAtTime(1e-4,now);g.gain.exponentialRampToValueAtTime(p[1]*.22*fade,now+.003);g.gain.exponentialRampToValueAtTime(1e-4,now+p[2]);o.connect(g);g.connect(master);o.start(now);o.stop(now+p[2]+.02)})}
  boot();
  ['pointerdown','keydown','touchstart'].forEach(function(ev){addEventListener(ev,function h(){boot();removeEventListener(ev,h)},{once:true,passive:true})});
  function size(){var r=sec.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0)}
  function add(y){var r=9+Math.random()*13;B.push({x:r+Math.random()*(W-2*r),y:y==null?-r-Math.random()*40:y,vx:(Math.random()-.5)*40,vy:Math.random()*60,r:r,a:Math.random()*6.28,o:1,fade:0})}
  function stepSim(dt){var g=1500;
    for(var i=0;i<B.length;i++){var b=B[i];b.vy+=g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt/b.r;
      var dx=b.x-px,dy=b.y-py,d=Math.hypot(dx,dy),R=70+b.r;if(d<R&&d>0){var f=(R-d)/R*1800*dt;b.vx+=dx/d*f*60*dt*10;b.vy+=dy/d*f*60*dt*10}
      if(b.y+b.r>H){if(b.vy>250)clink(b.vy);b.y=H-b.r;b.vy*=-.32;b.vx*=.92}
      if(b.x-b.r<0){b.x=b.r;b.vx*=-.5}if(b.x+b.r>W){b.x=W-b.r;b.vx*=-.5}
      if(b.fade){b.o-=dt*2;}}
    for(var it=0;it<2;it++)for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){var p=B[i],q=B[j],dx=q.x-p.x,dy=q.y-p.y,rr=p.r+q.r;if(Math.abs(dx)>rr||Math.abs(dy)>rr)continue;var d=Math.hypot(dx,dy);if(d>=rr||d===0)continue;
      var nx=dx/d,ny=dy/d,ov=(rr-d)/2;p.x-=nx*ov;p.y-=ny*ov;q.x+=nx*ov;q.y+=ny*ov;var rv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(rv<0){if(rv<-300)clink(-rv*.8);var im=-(1.3)*rv/2;p.vx-=im*nx;p.vy-=im*ny;q.vx+=im*nx;q.vy+=im*ny}}
    B=B.filter(function(b){return b.o>0})}
  function draw(){cx.clearRect(0,0,W,H);for(var i=0;i<B.length;i++){var b=B[i];cx.save();cx.globalAlpha=Math.max(0,b.o);cx.fillStyle='rgba(120,60,20,.14)';cx.beginPath();cx.ellipse(b.x,Math.min(H-1,b.y+b.r*.92),b.r*.8,b.r*.22,0,0,6.283);cx.fill();cx.translate(b.x,b.y);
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
