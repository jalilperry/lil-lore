(function(){
  var el=document.querySelector('[data-lore]');if(!el)return;
  var K='lore-pop',st='',tab=document.querySelector('[data-lore-tab]');
  try{st=localStorage.getItem(K)||''}catch(e){}
  if(st==='done')return;
  var tabbed=st.indexOf('later')===0;
  var still=matchMedia('(prefers-reduced-motion: reduce)'),form=el.querySelector('[data-lore-form]'),msg=el.querySelector('[data-lore-msg]'),shown=false,gone=false;
  function save(v){try{localStorage.setItem(K,v)}catch(e){}}
  function running(){return !!document.querySelector('.chromey.is-running')}
  function showTab(){if(!tab||running())return;tab.hidden=false;requestAnimationFrame(function(){tab.classList.add('is-in')})}
  function hideTab(){if(!tab)return;tab.classList.remove('is-in');tab.hidden=true}
  function show(){if(shown||running())return;shown=true;gone=false;hideTab();el.classList.remove('is-out');el.style.setProperty('--dx','0px');el.style.setProperty('--dy','0px');el.style.setProperty('--fade','1');el.hidden=false;requestAnimationFrame(function(){el.classList.add('is-in')});start();}
  function hide(dir,thenTab){if(gone)return;gone=true;shown=false;el.classList.add('is-out');el.classList.remove('is-in');el.style.setProperty('--out',dir||'translateX(110%)');setTimeout(function(){el.hidden=true;stop();thenTab&&showTab()},still.matches?0:420);}
  function dismiss(dir){save('later');tabbed=true;hide(dir,true);}
  if(tab)tab.addEventListener('click',function(){show();var i=el.querySelector('input[type=email]');setTimeout(function(){i&&i.focus()},350)});
  var onGame=!!document.querySelector('[data-chromey]');
  if(onGame){document.addEventListener('chromey:fx',function(e){if(e.detail&&e.detail.type==='start'){hideTab();if(shown&&!gone){el.hidden=true}}});document.addEventListener('chromey:gameover',function(){setTimeout(function(){tabbed?showTab():show()},1800)});if(tabbed)showTab()}
  else if(tabbed){setTimeout(showTab,1200)}
  else{var t=setTimeout(show,9000);addEventListener('scroll',function s(){var h=document.documentElement;if((h.scrollTop+innerHeight)/h.scrollHeight>.45){clearTimeout(t);show();removeEventListener('scroll',s)}},{passive:true});}
  el.querySelector('[data-lore-close]').addEventListener('click',function(){dismiss()});
  el.addEventListener('keydown',function(e){if(e.key==='Escape')dismiss()});
  // swipe away
  var sx=0,sy=0,dx=0,dy=0,t0=0,drag=false,id=null;
  el.addEventListener('pointerdown',function(e){if(e.target.closest('input,button,label,a'))return;drag=true;id=e.pointerId;sx=e.clientX;sy=e.clientY;dx=dy=0;t0=performance.now();el.setPointerCapture(id);el.classList.add('is-drag')});
  el.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==id)return;dx=e.clientX-sx;dy=Math.max(-20,e.clientY-sy);el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',(Math.abs(dy)>Math.abs(dx)?dy:dy*.3)+'px');el.style.setProperty('--fade',Math.max(.2,1-Math.max(Math.abs(dx),Math.max(0,dy))/260))});
  function up(e){if(!drag||e.pointerId!==id)return;drag=false;el.classList.remove('is-drag');var dt=Math.max(1,performance.now()-t0),vx=dx/dt,vy=dy/dt;
    if(Math.abs(dx)>90||Math.abs(vx)>.6){dismiss(dx>0?'translateX(120vw)':'translateX(-120vw)')}
    else if(dy>70||vy>.6){dismiss('translateY(120%)')}
    else{el.style.setProperty('--dx','0px');el.style.setProperty('--dy','0px');el.style.setProperty('--fade','1')}}
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  // submit
  form.addEventListener('submit',function(e){e.preventDefault();var em=form.querySelector('input[type=email]'),v=em.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){msg.textContent='Add a full email, like you@email.com';em.focus();return}
    var b=form.querySelector('button');b.disabled=true;msg.textContent='Sending';
    fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString()})
      .then(function(r){if(!r.ok)throw 0;msg.textContent='You’re in. Watch your inbox';el.classList.add('is-done');save('done');tab&&tab.remove();setTimeout(function(){hide('translateY(120%)')},2600)})
      .catch(function(){b.disabled=false;msg.textContent='That didn’t send. Try again in a moment'});
  });
  // heat map (option C)
  var cv=el.querySelector('canvas'),cx=cv&&cv.getContext('2d'),GW=48,GH=32,H=new Float32Array(GW*GH),T=new Float32Array(GW*GH),img,lut=new Uint8ClampedArray(1024),raf=0,last=0,lx=null,ly=null;
  var S=[[0,[245,244,240],0],[.14,[111,208,143],.85],[.32,[20,147,76],1],[.5,[15,107,58],1],[.62,[255,90,10],1],[.8,[255,138,30],1],[.93,[255,193,90],1],[1,[255,243,214],1]];
  for(var i=0;i<256;i++){var u=i/255,a=S[0],b=S[S.length-1];for(var k=0;k<S.length-1;k++)if(u>=S[k][0]&&u<=S[k+1][0]){a=S[k];b=S[k+1];break}var f=(u-a[0])/((b[0]-a[0])||1);for(var c=0;c<3;c++)lut[i*4+c]=a[1][c]+(b[1][c]-a[1][c])*f;lut[i*4+3]=255*(a[2]+(b[2]-a[2])*f)}
  if(cx){cv.width=GW;cv.height=GH;img=cx.createImageData(GW,GH)}
  function splat(x,y,amt,rad){var r2=rad*rad;for(var j=Math.max(0,y-rad|0);j<Math.min(GH,y+rad+1);j++)for(var i=Math.max(0,x-rad|0);i<Math.min(GW,x+rad+1);i++){var d=(i-x)*(i-x)+(j-y)*(j-y);if(d<r2)H[j*GW+i]=Math.min(1.2,H[j*GW+i]+amt*Math.exp(-d/(r2*.35)))}}
  function step(){for(var j=1;j<GH-1;j++)for(var i=1;i<GW-1;i++){var k=j*GW+i;T[k]=(H[k]*4+H[k-1]+H[k+1]+H[k-GW]+H[k+GW])/8*.985}var s=H;H=T;T=s}
  function draw(){var d=img.data;for(var k=0;k<GW*GH;k++){var v=Math.min(255,H[k]*255|0)*4;d[k*4]=lut[v];d[k*4+1]=lut[v+1];d[k*4+2]=lut[v+2];d[k*4+3]=lut[v+3]}cx.putImageData(img,0,0)}
  el.addEventListener('pointermove',function(e){if(!cx||still.matches)return;var r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*GW,y=(e.clientY-r.top)/r.height*GH;if(lx!==null){var n=Math.ceil(Math.hypot(x-lx,y-ly)/1.2);for(var s=1;s<=n;s++)splat(lx+(x-lx)*s/n,ly+(y-ly)*s/n,.28,4.5)}lx=x;ly=y;last=performance.now()},{passive:true});
  el.addEventListener('pointerleave',function(){lx=ly=null});
  function loop(t){if(t-last>1500){var q=t/1000;splat(GW*(.5+.35*Math.sin(q*.5)),GH*(.5+.3*Math.sin(q*.7+1)),.07,6)}step();draw();raf=requestAnimationFrame(loop)}
  function start(){if(!cx)return;cancelAnimationFrame(raf);if(still.matches){H.fill(0);splat(GW*.7,GH*.4,1,14);splat(GW*.25,GH*.7,.6,10);for(var i=0;i<5;i++)step();draw()}else raf=requestAnimationFrame(loop)}
  function stop(){cancelAnimationFrame(raf)}
  document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else if(shown&&!gone)start()});
})();
(function(){var b=document.querySelector('.lore-pop__btn');b&&b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.setProperty('--gx',(e.clientX-r.left)+'px');b.style.setProperty('--gy',(e.clientY-r.top)+'px')})})();
