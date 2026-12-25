(function(){
  var el=document.querySelector('[data-nye]');if(!el)return;
  var END=Date.UTC(2027,0,2,4,59,0); // Jan 1 2027, 11:59 PM Eastern
  var NY=new Date(2027,0,1,0,0,0).getTime(); // visitor's own midnight
  if(Date.now()>=END){el.remove();return;}
  var u={d:el.querySelector('[data-u=d]'),h:el.querySelector('[data-u=h]'),m:el.querySelector('[data-u=m]'),s:el.querySelector('[data-u=s]')};
  var lead=el.querySelector('[data-nye-lead]'),clock=el.querySelector('[data-nye-clock]'),done=el.querySelector('[data-nye-done]');
  function p(n){return n<10?'0'+n:''+n}
  function tick(){
    var now=Date.now();
    if(now>=END){clearInterval(t);el.remove();return;}
    var left=NY-now;
    if(left<=0){clock.hidden=true;lead.hidden=true;done.hidden=false;el.classList.add('is-live');el.setAttribute('aria-label','Happy New Year from lil.lore');return;}
    var s=Math.floor(left/1000),d=Math.floor(s/86400);s-=d*86400;var h=Math.floor(s/3600);s-=h*3600;var m=Math.floor(s/60);s-=m*60;
    u.d.textContent=p(d);u.h.textContent=p(h);u.m.textContent=p(m);u.s.textContent=p(s);
    el.setAttribute('aria-label','2027 in '+d+' days, '+h+' hours and '+m+' minutes');
  }
  el.hidden=false;tick();var t=setInterval(tick,1000);
})();
