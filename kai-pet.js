/* kAI desktop pet: camina por la web, se deja arrastrar y abre el chat al pulsarlo. Sin dependencias. */
(function () {
  var W = 76, H = 91, G = 1500, CHUTE_V = 150, SPEED = 46;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var T = {
    es: { talk: 'Charlar', fact: 'Dato', sleep: 'Dormir', wake: 'Despierta a kAI', hi: '¡Hola! Soy kAI 👋', pick: '¡Suéltame, que tengo paracaídas!', land: '¡Aterrizaje perfecto!', zz: 'Zzz…',
      facts: ['Mi lata mide Ø66 × 115 mm y pesa unos 330 g.', 'Caigo a 8–11 m/s gracias al paracaídas de 34 cm.', 'La misión: detectar a los otros 5 CanSats como si fueran basura espacial.', 'Mi radio trabaja cerca de 433 MHz.', 'KAIPER = «Kai» (océano) + cinturón de Kuiper.', 'Somos 4 alumnos de 4.º ESO en Vedruna Tona.', 'Mi placa la fabrica PCBWay. ¡Gracias!', 'Pulsa en mí y charlamos de lo que quieras.'] },
    ca: { talk: 'Xerrar', fact: 'Dada', sleep: 'Dormir', wake: 'Desperta en kAI', hi: 'Hola! Soc kAI 👋', pick: 'Deixa’m anar, que tinc paracaigudes!', land: 'Aterratge perfecte!', zz: 'Zzz…',
      facts: ['La meva llauna fa Ø66 × 115 mm i pesa uns 330 g.', 'Caic a 8–11 m/s gràcies al paracaigudes de 34 cm.', 'La missió: detectar els altres 5 CanSats com si fossin brossa espacial.', 'La meva ràdio treballa prop dels 433 MHz.', 'KAIPER = «Kai» (oceà) + cinturó de Kuiper.', 'Som 4 alumnes de 4t ESO a Vedruna Tona.', 'La meva placa la fabrica PCBWay. Gràcies!', 'Prem-me i parlem del que vulguis.'] },
    en: { talk: 'Chat', fact: 'Fact', sleep: 'Sleep', wake: 'Wake kAI up', hi: 'Hi! I\'m kAI 👋', pick: 'Put me down, I have a parachute!', land: 'Perfect landing!', zz: 'Zzz…',
      facts: ['My can is Ø66 × 115 mm and weighs about 330 g.', 'I fall at 8–11 m/s thanks to a 34 cm parachute.', 'The mission: spot the other 5 CanSats as if they were space debris.', 'My radio works around 433 MHz.', 'KAIPER = "Kai" (ocean) + Kuiper belt.', 'We are 4 students in 4th year of ESO at Vedruna Tona.', 'My board is made by PCBWay. Thanks!', 'Click me and ask anything.'] },
    zh: { talk: '聊天', fact: '小知识', sleep: '睡觉', wake: '叫醒 kAI', hi: '你好！我是 kAI 👋', pick: '放我下来，我有降落伞！', land: '完美着陆！', zz: 'Zzz…',
      facts: ['我的罐体 Ø66 × 115 毫米，约 330 克。', '靠 34 厘米的降落伞，我以 8–11 米/秒下落。', '任务：把另外 5 颗 CanSat 当作太空垃圾找出来。', '我的无线电工作在 433 MHz 附近。', 'KAIPER = “Kai”（海洋）+ 柯伊伯带。', '我们是 Vedruna Tona 的 4 名学生。', '我的电路板由 PCBWay 制造，谢谢！', '点我，问什么都行。'] }
  };
  function tr() { return T[document.documentElement.lang] || T.es; }

  var css = document.createElement('style');
  css.textContent =
    '#kaiPet{position:fixed;left:0;top:0;z-index:92;width:' + W + 'px;height:' + H + 'px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;will-change:transform}' +
    '#kaiPet.grab{cursor:grabbing}#kaiPet img{width:100%;height:100%;display:block;pointer-events:none;transform-origin:50% 100%;-webkit-user-drag:none}' +
    '#kaiPet .sh{position:absolute;left:14%;right:14%;bottom:-3px;height:7px;border-radius:50%;background:rgba(0,0,0,.45);filter:blur(3px)}' +
    '#kaiSay{position:fixed;z-index:93;max-width:210px;background:#eef3ff;color:#06101f;font:700 13px/1.35 Manrope,system-ui,sans-serif;padding:9px 12px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.5);opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s;pointer-events:none}' +
    '#kaiSay.on{opacity:1;transform:none}#kaiSay.menu{pointer-events:auto;padding:8px}' +
    '#kaiSay:after{content:"";position:absolute;left:var(--tx,50%);bottom:-6px;width:12px;height:12px;background:#eef3ff;transform:translateX(-50%) rotate(45deg)}' +
    '#kaiSay.below:after{bottom:auto;top:-6px}' +
    '#kaiSay .m{display:flex;gap:6px}#kaiSay button{font:700 12.5px Manrope,system-ui,sans-serif;border:0;border-radius:99px;padding:7px 12px;background:#3d7bff;color:#fff;cursor:pointer}#kaiSay button.g{background:#dbe5fb;color:#06101f}' +
    '#kaiWake{position:fixed;right:14px;bottom:14px;z-index:92;display:none;align-items:center;gap:8px;border:1px solid rgba(134,172,255,.35);background:rgba(10,16,34,.9);color:#eef3ff;border-radius:99px;padding:5px 14px 5px 8px;font:700 12.5px Manrope,system-ui,sans-serif;cursor:pointer}' +
    '#kaiWake img{width:22px;height:26px}';
  document.head.appendChild(css);

  var el = document.createElement('div');
  el.id = 'kaiPet'; el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'kAI');
  el.innerHTML = '<div class="sh"></div><img src="images/kai.svg?v=2" alt="">';
  var img = el.querySelector('img'), sh = el.querySelector('.sh');
  var say = document.createElement('div'); say.id = 'kaiSay';
  var wake = document.createElement('button'); wake.id = 'kaiWake'; wake.innerHTML = '<img src="images/kai.svg?v=2" alt=""><span></span>';
  document.body.appendChild(el); document.body.appendChild(say); document.body.appendChild(wake);

  var x = Math.random() * Math.max(100, innerWidth - W), y = -H - 20, vx = 0, vy = 0, dir = 1;
  var mode = 'fall', t = 0, until = 0, mouseX = null, drag = null, lastTalk = performance.now(), sayTimer = 0, menuOpen = false, chatOpen = false, hidden = false;
  try { hidden = localStorage.kaiPetOff === '1'; } catch (e) {}

  function dock() { var d = document.querySelector('.dock'); if (!d) return null; var r = d.getBoundingClientRect(); return r.width && r.top < innerHeight - H ? r : null; }
  function ground(px) { var d = dock(), c = px + W / 2; if (d && c > d.left + 6 && c < d.right - 6) return d.top - H + 6; return innerHeight - H - 2; }
  function chatIsOpen() { var w = document.getElementById('kaiWin'); return w && w.classList.contains('on'); }

  function speak(txt, ms, menu) {
    clearTimeout(sayTimer); say.className = menu ? 'menu' : ''; say.innerHTML = '';
    if (menu) {
      var r = tr(), box = document.createElement('div'); box.className = 'm';
      [['talk', function () { closeSay(); window.kaiOpen && window.kaiOpen(); }, ''], ['fact', function () { speak(pick(r.facts), 6000); }, 'g'], ['sleep', function () { closeSay(); sleepNow(); }, 'g']].forEach(function (b) {
        var bt = document.createElement('button'); bt.textContent = r[b[0]]; bt.className = b[2]; bt.onclick = function (e) { e.stopPropagation(); b[1](); }; box.appendChild(bt);
      });
      say.appendChild(box); menuOpen = true;
    } else { say.textContent = txt; menuOpen = false; }
    place(); say.classList.add('on'); if (menu) say.classList.add('menu');
    if (ms) sayTimer = setTimeout(closeSay, ms);
  }
  function closeSay() { say.classList.remove('on'); menuOpen = false; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function place() {
    var sw = say.offsetWidth, sh2 = say.offsetHeight, cx = x + W / 2, left = Math.min(Math.max(8, cx - sw / 2), innerWidth - sw - 8);
    var below = y - sh2 - 14 < 8; say.classList.toggle('below', below);
    say.style.left = left + 'px'; say.style.top = (below ? y + H + 12 : y - sh2 - 12) + 'px';
    say.style.setProperty('--tx', Math.min(Math.max(14, cx - left), sw - 14) + 'px');
  }

  function setMode(m, ms) { mode = m; t = 0; until = ms || 0; }
  function idle() {
    var r = Math.random();
    if (r < .45) { dir = Math.random() < .5 ? -1 : 1; setMode('walk', 2000 + Math.random() * 4000); }
    else if (r < .6 && mouseX !== null) { setMode('follow', 3000); }
    else if (r < .72) setMode('wave', 1400);
    else if (r < .85) setMode('sit', 3000 + Math.random() * 3000);
    else if (r < .9) sleepNow();
    else setMode('idle', 1500 + Math.random() * 2500);
  }
  function sleepNow() { setMode('sleep', 12000 + Math.random() * 8000); speak(tr().zz, 2500); }

  function hideForever() { hidden = true; try { localStorage.kaiPetOff = '1'; } catch (e) {} }
  wake.querySelector('span').textContent = tr().wake;
  wake.onclick = function () { hidden = false; try { localStorage.kaiPetOff = '0'; } catch (e) {} wake.style.display = 'none'; x = Math.random() * (innerWidth - W); y = -H; setMode('fall'); };

  /* Pointer: arrastrar o pulsar */
  el.addEventListener('pointerdown', function (e) {
    el.setPointerCapture(e.pointerId);
    drag = { dx: e.clientX - x, dy: e.clientY - y, sx: e.clientX, sy: e.clientY, moved: false, lx: e.clientX, v: 0 };
  });
  el.addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) { drag.moved = true; el.classList.add('grab'); setMode('held'); speak(tr().pick, 2500); }
    if (drag.moved) { x = e.clientX - drag.dx; y = e.clientY - drag.dy; drag.v = e.clientX - drag.lx; drag.lx = e.clientX; place(); }
  });
  function up() {
    if (!drag) return; var d = drag; drag = null; el.classList.remove('grab');
    if (d.moved) { vx = d.v * 40; vy = 0; setMode('fall'); }
    else if (mode === 'sleep') { setMode('wave', 1400); speak(tr().hi, 2500); }
    else if (menuOpen) closeSay();
    else { setMode('idle', 6000); speak('', 0, true); }
  }
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', function (e) { e.preventDefault(); hideForever(); });
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') mouseX = e.clientX; });
  document.addEventListener('pointerdown', function (e) { if (menuOpen && !say.contains(e.target) && !el.contains(e.target)) closeSay(); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-i18n="hero_cta3"],.kaibtn'); if (b) closeSay(); });

  var last = performance.now(), landedSaid = false;
  setTimeout(function () { speak(tr().hi, 3000); }, 2500);
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt * 1000;
    var shown = !hidden && !chatIsOpen();
    el.style.display = shown ? '' : 'none';
    if (!shown) { if (!chatIsOpen()) { say.classList.remove('on'); wake.style.display = hidden ? 'flex' : 'none'; } else say.classList.remove('on'); requestAnimationFrame(frame); return; }
    wake.style.display = 'none';

    var rot = 0, sx = 1, sy = 1, bob = 0;
    var g = ground(x + vx * 0);
    if (mode === 'fall') {
      vy = Math.min(vy + G * dt, y < g ? (vy > CHUTE_V ? Math.max(CHUTE_V, vy - 2200 * dt) : CHUTE_V + 30) : 2000);
      if (vy < CHUTE_V * 0.4 && vy >= 0) vy += G * dt;
      y += vy * dt; x += vx * dt; vx *= 1 - Math.min(1, 1.5 * dt);
      rot = Math.sin(now / 260) * 9 + vx * .02;
      if (y >= g) { y = g; vy = 0; vx = 0; setMode('idle', 900); sy = .8; sx = 1.12; if (!landedSaid || Math.random() < .3) { landedSaid = true; speak(tr().land, 1800); } }
    } else if (mode === 'held') {
      rot = Math.max(-25, Math.min(25, (drag ? drag.v : 0) * 1.6)) + Math.sin(now / 120) * 4;
    } else {
      // de pie sobre el suelo o el dock; si el suelo desaparece, cae
      var gg = ground(x);
      if (y < gg - 3) { setMode('fall'); vy = 0; }
      else y = gg;
      if (mode === 'walk' || mode === 'follow') {
        if (mode === 'follow' && mouseX !== null) { dir = mouseX > x + W / 2 ? 1 : -1; if (Math.abs(mouseX - (x + W / 2)) < 40) setMode('sit', 2500); }
        x += dir * SPEED * dt; bob = -Math.abs(Math.sin(now / 130)) * 5; rot = Math.sin(now / 130) * 4;
        if (x < 4) { x = 4; dir = 1; } if (x > innerWidth - W - 4) { x = innerWidth - W - 4; dir = -1; }
      } else if (mode === 'sit') { sy = .84; sx = 1.08; bob = 0; }
      else if (mode === 'wave') { rot = Math.sin(now / 90) * 10; bob = -Math.abs(Math.sin(now / 150)) * 6; }
      else if (mode === 'sleep') { rot = 14; sy = .9; if (mouseX !== null && Math.abs(mouseX - (x + W / 2)) < 60 && Math.random() < dt * .6) { setMode('wave', 1200); } }
      else { bob = Math.sin(now / 600) * 1.5; }
      if (until && t > until) { if (mode === 'sleep') setMode('wave', 1200); else idle(); }
    }
    if (reduce) { rot = 0; bob = 0; }
    x = Math.max(-W / 2, Math.min(innerWidth - W / 2, x));
    el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    img.style.transform = 'translateY(' + bob.toFixed(1) + 'px) scale(' + (dir * sx).toFixed(2) + ',' + sy.toFixed(2) + ') rotate(' + (dir * rot).toFixed(1) + 'deg)';
    sh.style.opacity = mode === 'fall' || mode === 'held' ? .15 : .7;
    if (say.classList.contains('on')) place();
    if (!menuOpen && say.classList.contains('on') === false && now - lastTalk > 30000 && (mode === 'walk' || mode === 'idle' || mode === 'sit')) { lastTalk = now; speak(pick(tr().facts), 5000); }
    if (say.classList.contains('on')) lastTalk = Math.max(lastTalk, now - 20000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('resize', function () { x = Math.min(x, innerWidth - W); });
})();
