/* Cielo del descenso: de la órbita (arriba de la página) al suelo (abajo). Un solo shader a media resolución. */
(function(){
  'use strict';
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  var cv = document.getElementById('sky'), gl = cv.getContext('webgl', {alpha:false, antialias:false, powerPreference:'low-power'});

  var FS = 'precision highp float;uniform vec2 r;uniform float t,p,y,v;'
  + 'float h(vec2 q){vec3 k=fract(vec3(q.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}'
  + 'float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}'
  + 'float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(q);q=mat2(1.6,1.2,-1.2,1.6)*q;a*=.5;}return s;}'
  + 'void main(){vec2 u=gl_FragCoord.xy/r;float A=r.x/r.y;vec2 q=vec2((u.x-.5)*A,u.y);'
  /* aire: más claro cuanto más abajo */
  + 'float air=smoothstep(.05,.95,p);'
  + 'vec3 c=mix(mix(vec3(.004,.010,.032),vec3(.012,.065,.235),air),mix(vec3(.001,.003,.010),vec3(.008,.022,.095),air),pow(u.y,.75));'
  /* nebulosa */
  + 'float nb=fb(q*1.5+vec2(t*.008,-y*.12));float nb2=fb(q*3.1+nb*1.7+vec2(0.,-y*.2));'
  + 'c+=vec3(.015,.13,.55)*smoothstep(.42,.95,nb*.6+nb2*.55)*.75*(1.-air);'
  /* planeta: horizonte curvo con atmósfera */
  + 'float R=2.6,k=smoothstep(0.,1.5,y);float d=length(q-vec2(.12,-R+mix(.115,-.42,k)))-R;'
  + 'float sun=.3+.7*smoothstep(-.9,.75,q.x/max(A,.6)*1.3);'
  + 'if(d>0.){c+=(vec3(.02,.2,.95)*exp(-d*6.5)*.62+vec3(.45,.72,1.)*exp(-d*46.)*.8)*sun;}'
  + 'else{float sf=fb(q*vec2(3.,9.)+vec2(t*.012,0.));c=mix(vec3(.002,.006,.022),vec3(.012,.065,.25),smoothstep(.4,.8,sf)*exp(d*5.));c+=vec3(.36,.64,1.)*exp(d*58.)*.75*sun;c+=vec3(.01,.13,.6)*exp(d*11.)*.55*sun;}'
  /* nubes que suben mientras caes */
  + 'float w=smoothstep(.22,.5,p)*(1.-smoothstep(.9,1.,p)*.5);'
  + 'if(w>.01){float c1=fb(vec2(q.x*1.1+t*.015,q.y*2.3-y*.85));float c2=fb(vec2(q.x*2.1-t*.02+4.,q.y*4.2-y*1.5)+c1);'
  + 'c+=vec3(.02,.13,.5)*(smoothstep(.45,.85,c1)*.34+smoothstep(.5,.95,c2)*.26)*w;}'
  /* estelas al caer rápido */
  + 'float col=floor(gl_FragCoord.x/2.);float ln=step(.965,h(vec2(col,3.)));float sg=fract(u.y*(.6+h(vec2(col,9.)))-y*2.2+h(vec2(col,1.)));'
  + 'c+=vec3(.45,.7,1.)*ln*smoothstep(.8,1.,sg)*v*.5;'
  /* suelo: sierra, resplandor y luces del pueblo */
  + 'float g=smoothstep(.86,1.,p);if(g>.001){float hl=-.12+g*(.36+.07*fb(vec2(q.x*2.2+7.,1.))+.03*n(vec2(q.x*11.,2.)));'
  + 'c+=vec3(.05,.27,1.)*exp(-abs(u.y-hl)*9.)*.5*g;'
  + 'if(u.y<hl){float dp=(hl-u.y);c=mix(vec3(.007,.026,.09),vec3(.002,.005,.017),smoothstep(0.,.14,dp));'
  + 'vec2 gr=gl_FragCoord.xy/r.y*vec2(90.,170.);float l=step(.965,h(floor(gr)))*smoothstep(.45,.1,length(fract(gr)-.5));'
  + 'c+=mix(vec3(1.,.8,.5),vec3(.6,.65,1.),h(floor(gr)+5.))*l*smoothstep(.17,.02,dp)*(.6+.4*sin(t*2.+h(floor(gr))*40.));}}'
  + 'c+=(h(gl_FragCoord.xy+fract(t))-.5)/140.;gl_FragColor=vec4(c,1.);}';

  function sky(){
    if(!gl) return false;
    function sh(type, src){ var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(s)); } return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['r','t','p','y','v'].forEach(function(k){ U[k] = gl.getUniformLocation(pr, k); });
    var scale = .5, P = 0, Y = scrollY / innerHeight, V = 0, last = 0, slow = 0, raf = 0;
    function size(){ cv.width = Math.max(2, innerWidth * scale | 0); cv.height = Math.max(2, innerHeight * scale | 0); gl.viewport(0, 0, cv.width, cv.height); }
    function target(){ return Math.min(1, Math.max(0, scrollY / Math.max(1, root.scrollHeight - innerHeight))); }
    P = target();
    function paint(now){
      gl.uniform2f(U.r, cv.width, cv.height); gl.uniform1f(U.t, REDUCE ? 0 : now / 1000 % 3600); gl.uniform1f(U.p, P); gl.uniform1f(U.y, Y); gl.uniform1f(U.v, REDUCE ? 0 : Math.min(1, V));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      root.style.setProperty('--stars', Math.max(0, 1 - P * 1.35).toFixed(2));
    }
    function step(now){
      raf = 0; if(document.hidden) return;
      var dt = now - last, moving = Math.abs(scrollY / innerHeight - Y) > .002;
      if(dt < (moving ? 15 : 40)){ raf = requestAnimationFrame(step); return; }   /* quieto: 24 fps bastan */
      last = now;
      if(dt < 250){ slow = Math.max(0, slow + (dt > 60 ? 1 : -1)); if(slow > 20 && scale > .25){ scale = .25; slow = 0; size(); } }
      var f = Math.min(1, dt / 1000 * 9), ny = scrollY / innerHeight, dy = (ny - Y) * f;
      Y += dy; P += (target() - P) * f; V += (Math.min(1, Math.abs(dy) * 9) - V) * Math.min(1, dt / 1000 * 7);
      paint(now); raf = requestAnimationFrame(step);
    }
    function kick(){ if(!raf && !document.hidden) raf = requestAnimationFrame(step); }
    function still(){ P = target(); Y = scrollY / innerHeight; paint(0); }
    size(); paint(0);
    addEventListener('resize', function(){ size(); if(REDUCE) still(); });
    if(REDUCE) addEventListener('scroll', still, {passive:true}); else { document.addEventListener('visibilitychange', kick); kick(); }
    cv.addEventListener('webglcontextlost', function(){ root.classList.remove('gl'); cv.style.display = 'none'; });
    return true;
  }
  if(sky()) root.classList.add('gl'); else cv.style.display = 'none';

  /* el logo del aterrizaje es el mismo del hero */
  var land = document.querySelector('.landing .word'), base = document.getElementById('wordBase').cloneNode(true); base.removeAttribute('id'); land.appendChild(base);

  /* cintas y perchero: avanzan con el scroll, no solos */
  var star = '<svg viewBox="0 0 24 24"><path d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z"/></svg>';
  document.querySelectorAll('.tape').forEach(function(t){
    var one = t.dataset.t.split('|').map(function(x){ return x + star; }).join('');
    t.innerHTML = '<span>' + one + one + one + one + '</span>';
  });
  var $ = function(s){ return document.querySelector(s); }, each = function(s, f){ Array.prototype.forEach.call(document.querySelectorAll(s), f); };
  var clamp = function(x){ return Math.min(1, Math.max(0, x)); };
  var tapes = $('.tapes'), drop = $('#drop'), rail = $('#dropRail'), zoom = $('#zoom'), fig = $('#zoom figure'), cap = $('#zoom p'), traj = $('#traj'), can = $('#traj .can'), stars = document.getElementById('stars');
  var wide = matchMedia('(min-width:1081px) and (min-height:640px)'), dist = 0, wait = false;
  if(!REDUCE) root.classList.add('anim');

  /* titulares: cada palabra sube por su cuenta (el texto lo repone setLang) */
  function words(h){
    if(h.querySelector('.w')) return;
    var n = 0, walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), list = [];
    while(walk.nextNode()) list.push(walk.currentNode);
    list.forEach(function(tx){
      var fr = document.createDocumentFragment();
      tx.data.split(/(\s+)/).forEach(function(p){
        if(!p) return;
        if(!p.trim()){ fr.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span'), s = document.createElement('span'); w.className = 'w'; s.style.setProperty('--i', n++); s.textContent = p; w.appendChild(s); fr.appendChild(w);
      });
      tx.parentNode.replaceChild(fr, tx);
    });
  }
  function onLang(){ each('.h2.rv', words); layout(); }

  /* crew drop: el alto de la sección es lo que mide el recorrido lateral */
  function layout(){
    var fx = wide.matches && !REDUCE; root.classList.toggle('fx', fx);
    dist = fx ? Math.max(0, rail.scrollWidth - innerWidth) : 0;
    if(fx) drop.style.setProperty('--drop-h', innerHeight + dist + 'px'); else rail.style.transform = '';
    move();
  }
  rail.addEventListener('focusin', function(e){
    if(!dist || !e.target.matches(':focus-visible')) return;
    scrollTo({top: drop.getBoundingClientRect().top + scrollY + Math.min(dist, Math.max(0, e.target.offsetLeft - 80)), behavior: 'instant'});
  });
  function box(el){ var b = el.getBoundingClientRect(); return b.bottom > -200 && b.top < innerHeight + 200 ? b : null; }
  function pass(b){ return (innerHeight - b.top) / (innerHeight + b.height); }
  function pinned(b){ return clamp(-b.top / Math.max(1, b.height - innerHeight)); }
  function move(){
    wait = false; if(REDUCE) return;
    var b;
    stars.style.transform = 'translateY(' + (-24 * clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight))).toFixed(2) + '%)';
    if((b = box(tapes))){ var a = pass(b); tapes.children[0].firstChild.style.transform = 'translateX(' + (-a * 34) + 'vw)'; tapes.children[1].firstChild.style.transform = 'translateX(' + (a * 34 - 40) + 'vw)'; }
    if(dist && (b = box(drop))) rail.style.transform = 'translate3d(' + (-pinned(b) * dist).toFixed(1) + 'px,0,0)';
    if((b = box(zoom))){ var z = pinned(b), e = clamp(z / .62); fig.style.setProperty('--z', (e * e * (3 - 2 * e)).toFixed(4)); cap.style.setProperty('--t', clamp((z - .56) / .2).toFixed(3)); }
    if((b = box(traj))){
      var p = clamp((innerHeight * .95 - b.top) / (innerHeight * .8)), u = clamp(p / .35), d = clamp((p - .35) / .65);
      traj.style.setProperty('--u', u); traj.style.setProperty('--d', d);
      var path = traj.querySelector(d > 0 ? '.down' : '.up'), at = path.getPointAtLength(path.getTotalLength() * (d > 0 ? d : u));
      can.setAttribute('transform', 'translate(' + at.x.toFixed(1) + ' ' + (at.y - 13).toFixed(1) + ') scale(1.5)');
    }
    /* profundidad: renders y piezas a distinta velocidad */
    each('.studio .shot img', function(im){ var q = box(im.parentNode); if(q) im.style.translate = '0 ' + ((.5 - pass(q)) * 46).toFixed(1) + 'px'; });
    if(wide.matches) each('.piece', function(c, i){ var q = box(c); if(q) c.style.translate = '0 ' + ((.5 - pass(q)) * [0, 44, 14, 58][i % 4]).toFixed(1) + 'px'; });
  }
  addEventListener('scroll', function(){ if(!wait){ wait = true; requestAnimationFrame(move); } }, {passive:true});
  addEventListener('resize', layout); wide.addEventListener('change', layout);
  document.addEventListener('kaiper:lang', onLang);
  onLang(); addEventListener('load', layout);
  if(REDUCE) can.setAttribute('transform', 'translate(440 330) scale(1.5)');

  /* botones: tiran hacia el ratón y sueltan chispas al pulsar */
  if(!REDUCE){
    if(matchMedia('(hover:hover)').matches) each('.lg', function(b){
      b.addEventListener('pointermove', function(e){ var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left) / r.width - .5) * 10 + 'px ' + ((e.clientY - r.top) / r.height - .5) * 8 + 'px'; });
      b.addEventListener('pointerleave', function(){ b.style.translate = ''; });
    });
    document.addEventListener('click', function(e){
      if(!e.detail || !e.target.closest('.lg,.seg button,.dock a')) return;
      for(var i = 0; i < 7; i++){
        var h = document.createElement('div'); h.innerHTML = star; var s = h.firstChild, g = i / 7 * 6.283 + .3, far = 34 + i % 3 * 12;
        s.setAttribute('class', 'spark'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.appendChild(s);
        s.animate([{transform:'scale(1.1)', opacity:1}, {transform:'translate(' + Math.cos(g) * far + 'px,' + Math.sin(g) * far + 'px) scale(0) rotate(120deg)', opacity:.9}], {duration:560, easing:'cubic-bezier(.16,1,.3,1)'}).onfinish = function(){ this.effect.target.remove(); };
      }
    });
  }
})();
