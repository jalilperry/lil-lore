(function(){
  var sec=document.querySelector('[data-rain]');if(!sec)return;
  var cv=sec.querySelector('canvas'),cx=cv.getContext('2d'),img=new Image();img.decoding='async';img.src=sec.dataset.dot;
  var still=matchMedia('(prefers-reduced-motion: reduce)'),W=0,H=0,dpr=1,B=[],spawn=true,last=0,acc=0,raf=0,px=-1e4,py=-1e4;
  // sound: startup chime, then chrome clinks on landing, fading to silence
  var AC=window.AudioContext||window.webkitAudioContext,ac=null,master=null,verb=null,t0=-1,played=false;
  function ir(){var n=ac.sampleRate*2.4,b=ac.createBuffer(2,n,ac.sampleRate);for(var c=0;c<2;c++){var d=b.getChannelData(c);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}return b}
  function boot(){if(played||!AC)return;if(!ac){try{ac=new AC()}catch(e){return}master=ac.createGain();master.gain.value=.55;verb=ac.createConvolver();verb.buffer=ir();var wet=ac.createGain();wet.gain.value=.35;verb.connect(wet);wet.connect(ac.destination);master.connect(ac.destination);master.connect(verb)}
    if(ac.state!=='running'){ac.resume().then(function(){ac.state==='running'&&chime()}).catch(function(){});return}chime()}
  function chime(){if(played)return;played=true;var t=ac.currentTime+.05;t0=t;
    [130.81,196,261.63,329.63,392,493.88,587.33].forEach(function(f,i){[0,6].forEach(function(dt){var o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();o.type=dt?'triangle':'sine';o.frequency.value=f;o.detune.value=dt*(i%2?1:-1);lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(4200,t+.25);lp.frequency.exponentialRampToValueAtTime(1400,t+3);
      var pk=(dt?.025:.06)*(1-i*.07);g.gain.setValueAtTime(1e-4,t);g.gain.exponentialRampToValueAtTime(pk,t+.03+i*.012);g.gain.exponentialRampToValueAtTime(1e-4,t+3.4);o.connect(lp);lp.connect(g);g.connect(master);o.start(t);o.stop(t+3.5)})})}
  var lastClink=0;
  function clink(v){if(!ac||t0<0||ac.state!=='running')return;var now=ac.currentTime,age=now-t0;if(age<1.3)return;if(now-lastClink<(age>7?.14:.07))return;lastClink=now;
    var fade=Math.max(.16,Math.pow(Math.max(0,1-(age-1.3)/5.7),2))*Math.min(1,v/600),base=1900+Math.random()*900;if(fade<.01)return;
    [[1,.5,.28],[2.76,.32,.16],[5.4,.2,.09],[8.93,.1,.05]].forEach(function(p){var o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=base*p[0];g.gain.setValueAtTime(1e-4,now);g.gain.exponentialRampToValueAtTime(p[1]*.22*fade,now+.003);g.gain.exponentialRampToValueAtTime(1e-4,now+p[2]);o.connect(g);g.connect(master);o.start(now);o.stop(now+p[2]+.02)})}
  boot();
  ['pointerdown','keydown','touchstart'].forEach(function(ev){addEventListener(ev,function h(){boot();removeEventListener(ev,h)},{once:true,passive:true})});
  function size(){var r=sec.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0)}
  var full=false,G=44,grid=new Map(),grab=null,gx0=0,gy0=0,gt0=0,moved=false,pvx=0,pvy=0,lpx=0,lpy=0,chk=0;
  function add(y){var r=9+Math.random()*13;B.push({x:r+Math.random()*(W-2*r),y:y==null?-r-Math.random()*30:y,vx:(Math.random()-.5)*20,vy:60+Math.random()*60,r:r,s:0,q:0})}
  function key(cx,cy){return cx*4096+cy}
  function build(){grid.clear();for(var i=0;i<B.length;i++){var b=B[i],k=key(Math.floor(b.x/G),Math.floor((b.y+400)/G)),c=grid.get(k);c?c.push(i):grid.set(k,[i])}}
  function near(b,R,f){var gx=Math.floor(b.x/G),gy=Math.floor((b.y+400)/G),n=Math.ceil(R/G);for(var ox=-n;ox<=n;ox++)for(var oy=-n;oy<=n;oy++){var c=grid.get(key(gx+ox,gy+oy));if(c)for(var m=0;m<c.length;m++)f(c[m])}}
  function wake(b){b.s=0;b.q=0}
  function stepSim(dt){var g=1500;
    for(var i=0;i<B.length;i++){var b=B[i];if(b.s||b===grab)continue;b.vy+=g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.y+b.r>H){if(b.vy>250)clink(b.vy);b.y=H-b.r;b.vy*=-.18;b.vx*=.6;b.f=1}
      if(b.x-b.r<0){b.x=b.r;b.vx*=-.3}if(b.x+b.r>W){b.x=W-b.r;b.vx*=-.3}}
    for(var it=0;it<3;it++){build();
      for(var i=0;i<B.length;i++){var p=B[i];if(p.s&&p!==grab)continue;
        near(p,44,function(jj){var q=B[jj];if(q===p)return;if(!q.s&&q!==grab&&jj<i&&!(p.s||p===grab))return;var dx=q.x-p.x,dy=q.y-p.y,rr=p.r+q.r;if(dx>rr||dx<-rr||dy>rr||dy<-rr)return;var d=Math.hypot(dx,dy);if(d>=rr||d===0)return;
          var nx=dx/d,ny=dy/d,ov=rr-d,pk=p===grab,qk=q===grab;
          if(qk||(q.s&&!pk)){p.x-=nx*ov;p.y-=ny*ov;var rv=p.vx*nx+p.vy*ny;if(rv>0){if(rv>300&&it===0)clink(rv*.8);p.vx-=nx*rv*1.2;p.vy-=ny*rv*1.2}p.vx*=.92;if(ny>.4)p.f=1;if(qk)wake(p)}
          else if(pk){if(q.s)wake(q);q.x+=nx*ov;q.y+=ny*ov;var rv2=q.vx*nx+q.vy*ny;if(rv2<0){q.vx-=nx*rv2*1.2;q.vy-=ny*rv2*1.2}}
          else{p.x-=nx*ov/2;p.y-=ny*ov/2;q.x+=nx*ov/2;q.y+=ny*ov/2;var rv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(rv<0){if(rv<-300&&it===0)clink(-rv*.8);var im=-1.2*rv/2;p.vx-=im*nx;p.vy-=im*ny;q.vx+=im*nx;q.vy+=im*ny}p.vx*=.95;q.vx*=.95;if(ny>.4)p.f=1;if(ny<-.4)q.f=1}})}}
    for(var i=0;i<B.length;i++){var b=B[i];if(b.s||b===grab)continue;if(b.y+b.r>H)b.y=H-b.r;if(b.x-b.r<0)b.x=b.r;if(b.x+b.r>W)b.x=W-b.r;
      var sp=Math.abs(b.vx)+Math.abs(b.vy);if(b.f&&sp<40){b.q+=dt;if(b.q>.18){b.s=1;b.vx=b.vy=0}}else b.q=0;b.f=0}}
  function topFull(){var n=0;for(var i=0;i<B.length;i++){var b=B[i];if(b.s&&b.y-b.r<28)n++}return n>W/60}
  function draw(){cx.clearRect(0,0,W,H);var ok=img.complete&&img.naturalWidth;for(var i=0;i<B.length;i++){var b=B[i];
    if(ok)cx.drawImage(img,b.x-b.r,b.y-b.r,2*b.r,2*b.r);else{cx.fillStyle='#e8a13e';cx.beginPath();cx.arc(b.x,b.y,b.r,0,6.283);cx.fill()}}}
  function loop(t){var dt=Math.min(.033,(t-(last||t))/1000);last=t;
    if(spawn&&!full){acc+=dt;var rate=B.length<200?.06:.025;while(acc>rate){acc-=rate;add()}chk+=dt;if(chk>.5){chk=0;if(topFull())full=true}}
    stepSim(dt/2);stepSim(dt/2);draw();raf=requestAnimationFrame(loop)}
  function pile(){B=[];var n=Math.round(W*H*.4/900);for(var i=0;i<n;i++)add(H-Math.random()*H*.45);for(var k=0;k<300;k++)stepSim(1/120);draw()}
  function hit(x,y){for(var i=B.length-1;i>=0;i--){var b=B[i],dx=b.x-x,dy=b.y-y;if(dx*dx+dy*dy<b.r*b.r*1.3)return b}return null}
  function tap(b){wake(b);b.vy=-380-Math.random()*120;b.vx=(Math.random()-.5)*120;build();near(b,60,function(k){var q=B[k];if(q!==b&&q.y<b.y)wake(q)});ding()}
  function ding(){if(!ac||ac.state!=='running')return;var now=ac.currentTime,base=2100+Math.random()*700;[[1,.5,.3],[2.76,.32,.17],[5.4,.2,.1]].forEach(function(p){var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=base*p[0];g.gain.setValueAtTime(1e-4,now);g.gain.exponentialRampToValueAtTime(p[1]*.2,now+.003);g.gain.exponentialRampToValueAtTime(1e-4,now+p[2]);o.connect(g);g.connect(master);o.start(now);o.stop(now+p[2]+.02)})}
  function start(){cancelAnimationFrame(raf);last=0;if(still.matches){pile()}else raf=requestAnimationFrame(loop)}
  function pt(e){var r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  sec.addEventListener('pointerdown',function(e){if(e.target.closest('.lost__copy,a,button,input,.site-header,.lore-pop,.lore-tab'))return;var p=pt(e),b=hit(p[0],p[1]);if(!b)return;
    grab=b;wake(b);gx0=lpx=p[0];gy0=lpy=p[1];gt0=performance.now();moved=false;pvx=pvy=0;build();near(b,60,function(k){var q=B[k];if(q!==b&&q.y<b.y)wake(q)});try{sec.setPointerCapture(e.pointerId)}catch(x){}});
  sec.addEventListener('pointermove',function(e){if(!grab)return;var p=pt(e);if(Math.abs(p[0]-gx0)+Math.abs(p[1]-gy0)>5)moved=true;if(!moved)return;pvx=(p[0]-lpx)*60;pvy=(p[1]-lpy)*60;lpx=p[0];lpy=p[1];grab.x=Math.max(grab.r,Math.min(W-grab.r,p[0]));grab.y=Math.max(grab.r,Math.min(H-grab.r,p[1]));e.preventDefault()});
  function rel(){if(!grab)return;var b=grab;grab=null;if(!moved&&performance.now()-gt0<400){tap(b)}else{b.vx=Math.max(-1600,Math.min(1600,pvx));b.vy=Math.max(-1600,Math.min(1600,pvy))}}
  sec.addEventListener('pointerup',rel);sec.addEventListener('pointercancel',rel);
  [].forEach.call(document.querySelectorAll('[data-rain-stop]'),function(a){a.addEventListener('click',function(){spawn=false})});
  document.addEventListener('visibilitychange',function(){if(document.hidden)cancelAnimationFrame(raf);else if(!still.matches){last=0;raf=requestAnimationFrame(loop)}});
  new ResizeObserver(function(){size();if(still.matches)pile()}).observe(sec);
  still.addEventListener('change',start);
  size();img.onload=function(){if(still.matches)draw()};start();
})();
