/* kAI desktop pet: camina por la web, se deja arrastrar y abre el chat al pulsarlo. Sin dependencias. */
(function () {
  var W = innerWidth >= 1600 ? 128 : 108, H = Math.round(W * 1.2), FEET = 224 / 240, CHUTE_V = 150, SPEED = 46;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var T = {
    es: { talk: 'Charlar', fact: 'Dato', sleep: 'Dormir', wake: 'Despierta a kAI', hi: '¡Hola! Soy kAI 👋', pick: '¡Suéltame, que tengo paracaídas!', land: '¡Aterrizaje perfecto!', zz: 'Zzz…',
      facts: ['Mi lata nueva mide Ø65,6 × 114,7 mm y tiene 14 piezas.', 'Caigo a 8–11 m/s gracias al paracaídas de 34 cm.', 'La misión: detectar a los otros 5 CanSats como si fueran basura espacial.', 'Mi radio trabaja cerca de 433 MHz.', 'KAIPER = «Kai» (océano) + cinturón de Kuiper.', 'Somos 4 alumnos de 4.º ESO en Vedruna Tona.', 'Mi placa la fabrica PCBWay. ¡Gracias!', 'Nos apoyan PCBWay, Ausatel, CASIO, REALFUDŌ, STAEDTLER, Lightstick Officiel, BricoGeek y ReciclaTecnología. ¡Gracias!', 'EL 9 NOU nos entrevistó en el aula.', 'Mi misión se llama EchoSight.', 'Pulsa en mí y charlamos de lo que quieras.'] },
    ca: { talk: 'Xerrar', fact: 'Dada', sleep: 'Dormir', wake: 'Desperta en kAI', hi: 'Hola! Soc kAI 👋', pick: 'Deixa’m anar, que tinc paracaigudes!', land: 'Aterratge perfecte!', zz: 'Zzz…',
      facts: ['La meva llauna nova fa Ø65,6 × 114,7 mm i té 14 peces.', 'Caic a 8–11 m/s gràcies al paracaigudes de 34 cm.', 'La missió: detectar els altres 5 CanSats com si fossin brossa espacial.', 'La meva ràdio treballa prop dels 433 MHz.', 'KAIPER = «Kai» (oceà) + cinturó de Kuiper.', 'Som 4 alumnes de 4t ESO a Vedruna Tona.', 'La meva placa la fabrica PCBWay. Gràcies!', 'Ens donen suport PCBWay, Ausatel, CASIO, REALFUDŌ, STAEDTLER, Lightstick Officiel, BricoGeek i ReciclaTecnología. Gràcies!', 'EL 9 NOU ens va entrevistar a l’aula.', 'La meva missió es diu EchoSight.', 'Prem-me i parlem del que vulguis.'] },
    en: { talk: 'Chat', fact: 'Fact', sleep: 'Sleep', wake: 'Wake kAI up', hi: 'Hi! I\'m kAI 👋', pick: 'Put me down, I have a parachute!', land: 'Perfect landing!', zz: 'Zzz…',
      facts: ['My new can is Ø65.6 × 114.7 mm and has 14 parts.', 'I fall at 8–11 m/s thanks to a 34 cm parachute.', 'The mission: spot the other 5 CanSats as if they were space debris.', 'My radio works around 433 MHz.', 'KAIPER = "Kai" (ocean) + Kuiper belt.', 'We are 4 students in 4th year of ESO at Vedruna Tona.', 'My board is made by PCBWay. Thanks!', 'Our sponsors: PCBWay, Ausatel, CASIO, REALFUDŌ, STAEDTLER, Lightstick Officiel, BricoGeek and ReciclaTecnología. Thank you!', 'The newspaper EL 9 NOU interviewed us in class.', 'My mission is called EchoSight.', 'Click me and ask anything.'] },
    zh: { talk: '聊天', fact: '小知识', sleep: '睡觉', wake: '叫醒 kAI', hi: '你好！我是 kAI 👋', pick: '放我下来，我有降落伞！', land: '完美着陆！', zz: 'Zzz…',
      facts: ['我的新罐体 Ø65.6 × 114.7 毫米，共 14 个零件。', '靠 34 厘米的降落伞，我以 8–11 米/秒下落。', '任务：把另外 5 颗 CanSat 当作太空垃圾找出来。', '我的无线电工作在 433 MHz 附近。', 'KAIPER = “Kai”（海洋）+ 柯伊伯带。', '我们是 Vedruna Tona 的 4 名学生。', '我的电路板由 PCBWay 制造，谢谢！', '感谢赞助商：PCBWay、Ausatel、CASIO、REALFUDŌ、STAEDTLER、Lightstick Officiel、BricoGeek、ReciclaTecnología！', '我的任务叫 EchoSight。', '点我，问什么都行。'] }
  };
  function tr() { return T[document.documentElement.lang] || T.en; }

  var css = document.createElement('style');
  css.textContent =
    '#kaiPet{position:fixed;left:0;top:0;z-index:92;width:' + W + 'px;height:' + H + 'px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;will-change:transform}' +
    '#kaiPet.grab{cursor:grabbing}#kaiPet svg{width:100%;height:100%;display:block;overflow:visible;pointer-events:none}' +
    '#kaiPet .sh{position:absolute;left:14%;right:14%;top:' + (FEET * 100 - 2) + '%;height:7px;border-radius:50%;background:rgba(150,156,255,.9);filter:blur(4px)}' +
    '#kaiSay{position:fixed;z-index:93;max-width:230px;background:rgba(14,16,42,.94);border:1px solid #8f96ff;color:#eef0ff;font:700 13px/1.35 Manrope,system-ui,sans-serif;padding:9px 12px;border-radius:14px;box-shadow:0 0 30px rgba(112,112,255,.45);opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s;pointer-events:none}' +
    '#kaiSay.on{opacity:1;transform:none}#kaiSay.menu{pointer-events:auto;padding:8px}' +
    '#kaiSay:after{content:"";position:absolute;left:var(--tx,50%);bottom:-7px;width:12px;height:12px;background:#0e102a;border:solid #8f96ff;border-width:0 1px 1px 0;transform:translateX(-50%) rotate(45deg)}' +
    '#kaiSay.below:after{bottom:auto;top:-7px;border-width:1px 0 0 1px}' +
    '#kaiSay .m{display:flex;gap:6px}#kaiSay button{font:700 12.5px Manrope,system-ui,sans-serif;border:0;border-radius:99px;padding:7px 12px;background:#7070ff;color:#05061a;cursor:pointer}#kaiSay button.g{background:rgba(143,150,255,.22);color:#eef0ff}' +
    '#kaiWake{position:fixed;right:14px;bottom:14px;z-index:92;display:none;align-items:center;gap:8px;border:1px solid rgba(134,172,255,.35);background:rgba(10,16,34,.9);color:#eef3ff;border-radius:99px;padding:5px 14px 5px 8px;font:700 12.5px Manrope,system-ui,sans-serif;cursor:pointer}' +
    '#kaiWake img{width:22px;height:26px}';
  document.head.appendChild(css);

  var el = document.createElement('div');
  el.id = 'kaiPet'; el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', 'kAI');
  // mismo dibujo que images/kai-neo.svg, en piezas para poder moverlas
  el.innerHTML = '<div class="sh"></div><svg viewBox="0 0 200 240" aria-hidden="true"><defs><linearGradient id="knB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b3f63"/><stop offset=".45" stop-color="#15172b"/><stop offset="1" stop-color="#07080f"/></linearGradient><linearGradient id="knV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9bdff"/><stop offset="1" stop-color="#5a5bf0"/></linearGradient><linearGradient id="knD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4e78"/><stop offset="1" stop-color="#0e1020"/></linearGradient><radialGradient id="knG"><stop offset="0" stop-color="#7070ff" stop-opacity=".75"/><stop offset="1" stop-color="#7070ff" stop-opacity="0"/></radialGradient></defs><g data-p="all"><g data-p="legL"><path d="M72 206H94V218L89 224H77L72 218Z" fill="url(#knB)" stroke="#aeb6ff" stroke-width="2"/><path d="M78 219H88" stroke="#7070ff" stroke-width="2.6"/></g><g data-p="legR"><path d="M106 206H128V218L123 224H111L106 218Z" fill="url(#knB)" stroke="#aeb6ff" stroke-width="2"/><path d="M112 219H122" stroke="#7070ff" stroke-width="2.6"/></g><g data-p="armL"><rect x="50" y="172" width="12" height="25" rx="4" fill="url(#knB)" stroke="#aeb6ff" stroke-width="2"/><path d="M53 191H59" stroke="#7070ff" stroke-width="2.4"/></g><g data-p="armR"><rect x="138" y="172" width="12" height="25" rx="4" fill="url(#knB)" stroke="#aeb6ff" stroke-width="2"/><path d="M141 191H147" stroke="#7070ff" stroke-width="2.4"/></g><g data-p="hat"><path d="M52 92L74 126M76 92L84 126M124 92L116 126M148 92L126 126" stroke="#aeb6ff" stroke-width="1.3"/><path d="M28 92C28 62 60.4 44 100 38C73.6 44 52 62 52 92Q40 100 28 92Z" fill="url(#knV)" stroke="#dfe2ff" stroke-width="1.3" stroke-linejoin="round"/><path d="M52 92C52 62 73.6 44 100 38C86.8 44 76 62 76 92Q64 100 52 92Z" fill="url(#knD)" stroke="#dfe2ff" stroke-width="1.3" stroke-linejoin="round"/><path d="M76 92C76 62 86.8 44 100 38C100.0 44 100 62 100 92Q88 100 76 92Z" fill="url(#knV)" stroke="#dfe2ff" stroke-width="1.3" stroke-linejoin="round"/><path d="M100 92C100 62 100.0 44 100 38C113.2 44 124 62 124 92Q112 100 100 92Z" fill="url(#knD)" stroke="#dfe2ff" stroke-width="1.3" stroke-linejoin="round"/><path d="M124 92C124 62 113.2 44 100 38C126.4 44 148 62 148 92Q136 100 124 92Z" fill="url(#knV)" stroke="#dfe2ff" stroke-width="1.3" stroke-linejoin="round"/><path d="M148 92C148 62 126.4 44 100 38C139.6 44 172 62 172 92Q160 100 148 92Z" fill="url(#knD)" stroke="#dfe2ff" stroke-width="1.3" stroke-linejoin="round"/></g><path d="M72 124H128L142 138V202L128 216H72L58 202V138Z" fill="url(#knB)" stroke="#aeb6ff" stroke-width="2" stroke-linejoin="round"/><path d="M58 150L74 180 58 206M142 150L126 180 142 206M74 180L88 216M126 180L112 216" stroke="#7f86d8" stroke-width="1" fill="none" opacity=".55"/><path d="M72 124H128L135 131H65Z" fill="url(#knV)"/><path d="M72 138H128L134 144V170L128 176H72L66 170V144Z" fill="#03040c" stroke="#7070ff" stroke-width="1.6"/><path d="M73 141H104L90 173H73L69 169V145Z" fill="#fff" opacity=".07"/><g data-p="face"><g data-p="eyes"><ellipse cx="86" cy="156" rx="13" ry="14" fill="url(#knG)"/><ellipse cx="114" cy="156" rx="13" ry="14" fill="url(#knG)"/><rect x="81.5" y="148" width="9" height="16" rx="4.5" fill="#eef0ff"/><rect x="109.5" y="148" width="9" height="16" rx="4.5" fill="#eef0ff"/></g><path d="M95 169Q100 172.500 105 169" fill="none" stroke="#b9bdff" stroke-width="2.2" stroke-linecap="round"/></g><g transform="translate(82.500 187) scale(1.12)" fill="none" stroke="#a9aeff" stroke-width="2.120"><path d="M1.060 .15V10.620M11.260 .15L3.310 5.320 10.740 10.620M14.180 10.620L20.270 .8 26.370 10.620M30.480 .15V6.380M30.480 8.900V10.620"/></g></g></svg>';
  var part = {}, sh = el.querySelector('.sh');
  el.querySelectorAll('[data-p]').forEach(function (n) { part[n.getAttribute('data-p')] = n; });
  function pose(n, v) { part[n].setAttribute('transform', v); }
  var say = document.createElement('div'); say.id = 'kaiSay';
  var wake = document.createElement('button'); wake.id = 'kaiWake'; wake.innerHTML = '<img src="images/kai-neo.svg" alt=""><span></span>';
  document.body.appendChild(el); document.body.appendChild(say); document.body.appendChild(wake);

  var x = LANE ? LANE[1] : perch(), y = -H - 20, vx = 0, vy = 0, dir = 1;
  var mode = 'fall', t = 0, until = 0, mouseX = null, drag = null, sayTimer = 0, menuOpen = false, chatOpen = false, hidden = false;
  try { hidden = localStorage.kaiPetOff === '1'; } catch (e) {}

  // Sitio libre: el margen derecho del contenido. Sin margen (móvil, tableta) solo sale en la portada.
  function lane() {
    var w = document.querySelector('.block .wrap'), pad = w ? parseFloat(getComputedStyle(w).paddingRight) : 0;
    var edge = w ? w.getBoundingClientRect().right - pad : 0, max = innerWidth - W - 6;
    return edge && max - edge >= 8 ? [edge + 6, max] : null;
  }
  function allowed() {
    if (document.querySelector('.modal.open,#lb.open,.sheetnav.open')) return false;
    if (LANE) return true;
    var r = stageBox(); return !!r && r.bottom > 170;
  }
  function stageBox() { var e = document.getElementById('stage'); return e ? e.getBoundingClientRect() : null; }
  function barBox() { var e = document.getElementById('viewSeg'); return e ? e.getBoundingClientRect() : null; }
  function K() { return LANE ? 1 : 100 / W; }
  function perch() { var r = barBox(); return r ? r.right - 12 - W : innerWidth - W - 8; }
  var LANE = lane();
  function dock() { var d = document.querySelector('.dock'); if (!d) return null; var r = d.getBoundingClientRect(); return r.width && r.top < innerHeight - 20 ? r : null; }
  function ground(px) { if (!LANE) { var b = barBox(); if (b) return b.top + 2 - H + K() * H * (1 - FEET); } else return innerHeight - H * FEET; var d = dock(), c = px + W / 2; if (d && c > d.left + 6 && c < d.right - 6) return d.top - H + 6; return innerHeight - H * FEET; }
  var jump = null;
  function hop(to) { jump = { from: y, to: to }; setMode('jump'); }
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
    var sw = say.offsetWidth, sh2 = say.offsetHeight, cx = x + W - K() * W / 2, head = y + H * (1 - K()), left = Math.min(Math.max(8, cx - sw / 2), innerWidth - sw - 8);
    var below = head - sh2 - 14 < 8; say.classList.toggle('below', below);
    say.style.left = left + 'px'; say.style.top = (below ? y + H + 12 : head - sh2 - 8) + 'px';
    say.style.setProperty('--tx', Math.min(Math.max(14, cx - left), sw - 14) + 'px');
  }

  function setMode(m, ms) { mode = m; t = 0; until = ms || 0; }
  function idle() {
    var r = Math.random();
    if (x < (LANE ? LANE[0] : innerWidth - W - 8) - 3) { dir = 1; setMode('walk', 20000); return; }
    if (r < .45) { dir = Math.random() < .5 ? -1 : 1; setMode('walk', 2000 + Math.random() * 4000); }
    else if (r < .6 && mouseX !== null && LANE && mouseX > LANE[0]) { setMode('follow', 3000); }
    else if (r < .72) setMode('wave', 1400);
    else if (r < .85) setMode('sit', 3000 + Math.random() * 3000);
    else if (r < .9) sleepNow();
    else setMode('idle', 1500 + Math.random() * 2500);
  }
  function sleepNow() { setMode('sleep', 12000 + Math.random() * 8000); speak(tr().zz, 2500); }

  function hideForever() { hidden = true; try { localStorage.kaiPetOff = '1'; } catch (e) {} }
  wake.onclick = function () { hidden = false; try { localStorage.kaiPetOff = '0'; } catch (e) {} wake.style.display = 'none'; LANE = lane(); x = LANE ? LANE[1] : innerWidth - W - 8; y = -H; setMode('fall'); };

  /* Pointer: arrastrar o pulsar */
  el.addEventListener('pointerdown', function (e) {
    if (e.button) return;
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
  el.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (menuOpen) { closeSay(); return; } setMode('idle', 6000); speak('', 0, true); say.querySelector('button').focus(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { closeSay(); el.focus(); } });
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  // en táctil, mantener pulsado también lanza contextmenu: ahí es arrastrar, no ocultar
  var touch = false; el.addEventListener('pointerdown', function (e) { touch = e.pointerType !== 'mouse'; }, true);
  el.addEventListener('contextmenu', function (e) { e.preventDefault(); if (!touch) { drag = null; el.classList.remove('grab'); hideForever(); } });
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') mouseX = e.clientX; });
  document.addEventListener('pointerdown', function (e) { if (menuOpen && !say.contains(e.target) && !el.contains(e.target)) closeSay(); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-i18n="hero_cta3"],.kaibtn'); if (b) closeSay(); });

  var last = performance.now(), landedSaid = false, blinkAt = last + 2000;
  var P = { rot: 0, sy: 1, walk: 0, wave: 0, up: 0, eye: 1, hat: 1, look: 0, sway: 1 };
  setTimeout(function () { if (!hidden && !menuOpen) speak(tr().hi, 3000); }, 2500);
  var half = false;
  function frame(now) {
    var still = LANE && (mode === 'idle' || mode === 'sit' || mode === 'sleep') && !drag && P.sy > .8;
    if (still && (half = !half)) { requestAnimationFrame(frame); return; }
    var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt * 1000;
    var ok = allowed(), shown = !hidden && !chatIsOpen() && ok;
    el.style.display = shown ? '' : 'none';
    if (!shown) { if (!ok) { say.classList.remove('on'); wake.style.display = 'none'; } else if (!chatIsOpen()) { say.classList.remove('on'); wake.style.display = hidden ? 'flex' : 'none'; wake.lastChild.textContent = tr().wake; } else say.classList.remove('on'); setTimeout(function () { last = performance.now(); requestAnimationFrame(frame); }, 200); return; }
    wake.style.display = 'none';

    // tg = postura objetivo; P se acerca a ella poco a poco para que ningún cambio sea brusco
    var tg = { rot: 0, sy: 1, walk: 0, wave: 0, up: 0, eye: 1, hat: 1, look: 0, sway: 1 }, g = ground(x);
    if (reduce && (mode === 'walk' || mode === 'follow' || mode === 'wave')) setMode('idle', 4000);
    if (mode === 'fall') {
      vy += (CHUTE_V - vy) * Math.min(1, 3 * dt);
      y += vy * dt; x += vx * dt; vx *= Math.exp(-1.5 * dt);
      if (!LANE) x = perch(); tg.hat = 1.22; tg.up = 1; tg.sway = 5; tg.rot = Math.max(-20, Math.min(20, vx * .03));
      if (y > g + 12) hop(g);
      else if (y >= g) { y = g; vy = vx = 0; setMode('idle', 900); P.sy = .74; if (!landedSaid || Math.random() < .3) { landedSaid = true; speak(tr().land, 1800); } }
    } else if (mode === 'held') {
      drag && (drag.v *= Math.exp(-8 * dt));
      tg.rot = Math.max(-25, Math.min(25, (drag ? drag.v : 0) * 1.6)); tg.up = 1; tg.walk = .6; tg.sway = 3;
    } else if (mode === 'jump') {
      var q = Math.min(1, t / 420);
      y = jump.from + (jump.to - jump.from) * q - 60 * 4 * q * (1 - q); x += dir * SPEED * dt; tg.up = .8; tg.hat = 1.1; tg.look = dir * 4;
      if (q === 1) { vy = 0; P.sy = .82; setMode('idle', 500); }
    } else {
      // de pie sobre el suelo o la barra: si desaparece, cae; si está más alta, salta
      if (!LANE) { y = g; x = perch(); if (mode === 'walk' || mode === 'follow') setMode('sit', 6000); }
      else if (y < g - 3) { setMode('fall'); vy = vx = 0; }
      else if (y > g + 3 && LANE) hop(g);
      else y = g;
      if (mode === 'walk' || mode === 'follow') {
        if (mode === 'follow' && mouseX !== null) { dir = mouseX > x + W / 2 ? 1 : -1; if (Math.abs(mouseX - (x + W / 2)) < 40) setMode('sit', 2500); }
        x += dir * SPEED * dt; tg.walk = 1; tg.look = dir * 5; tg.rot = dir * 3; tg.sway = 2;
        var lo = LANE ? LANE[0] : innerWidth - W - 8, hi = LANE ? LANE[1] : innerWidth - W - 8;
        if (x <= lo) dir = 1; else if (x >= hi) dir = -1;
        if (lo === hi && Math.abs(x - lo) < 3) { x = lo; setMode('sit', 5000); }
      } else if (mode === 'sit') tg.sy = .86;
      else if (mode === 'wave') { tg.wave = 1; tg.sway = 2; }
      else if (mode === 'sleep') { tg.rot = 12; tg.sy = .9; tg.eye = .1; tg.sway = .4; if (mouseX !== null && Math.abs(mouseX - (x + W / 2)) < 60 && Math.random() < dt * .6) setMode('wave', 1200); }
      if (until && t > until) { if (mode === 'sleep') setMode('wave', 1200); else idle(); }
    }
    if (reduce) { tg.sway = 0; tg.walk = 0; }
    x = Math.max(-W / 2, Math.min(innerWidth - W / 2, x));
    var ease = 1 - Math.exp(-11 * dt); for (var k in tg) P[k] += (tg[k] - P[k]) * ease;
    if (now > blinkAt + 130) blinkAt = now + 2200 + Math.random() * 3000;
    var ph = now / 105, step = Math.sin(ph) * P.walk, sway = Math.sin(now / 420) * P.sway, breathe = reduce ? 0 : Math.sin(now / 650) * .012;
    var eye = now > blinkAt ? .08 : P.eye;
    el.style.transformOrigin = '100% 100%'; el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' + (LANE ? '' : ' scale(' + K().toFixed(3) + ')');
    pose('all', 'translate(100 224) rotate(' + (P.rot + sway * .5).toFixed(2) + ') scale(' + (1 + (1 - P.sy) * .6).toFixed(3) + ' ' + (P.sy + breathe).toFixed(3) + ') translate(-100 ' + (-224 - Math.abs(step) * 5).toFixed(2) + ')');
    pose('legL', 'translate(' + (step * 6).toFixed(2) + ' ' + (Math.min(0, -Math.cos(ph) * 9) * P.walk).toFixed(2) + ')');
    pose('legR', 'translate(' + (-step * 6).toFixed(2) + ' ' + (Math.min(0, Math.cos(ph) * 9) * P.walk).toFixed(2) + ')');
    pose('armL', 'rotate(' + (12 + step * 24 + P.up * 105).toFixed(2) + ' 58 176)');
    pose('armR', 'rotate(' + (-12 + step * 24 - Math.max(P.up * 105, P.wave * (125 + Math.sin(now / 95) * 22))).toFixed(2) + ' 142 176)');
    pose('hat', 'translate(100 126) rotate(' + (-sway * 1.1 - P.rot * .3).toFixed(2) + ') scale(' + P.hat.toFixed(3) + ') translate(-100 -126)');
    pose('face', 'translate(' + P.look.toFixed(2) + ' 0)');
    pose('eyes', 'translate(0 156) scale(1 ' + eye.toFixed(3) + ') translate(0 -156)');
    sh.style.opacity = mode === 'fall' || mode === 'held' || mode === 'jump' ? .1 : .7;
    if (say.classList.contains('on')) place();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('resize', function () { LANE = lane(); x = Math.min(x, innerWidth - W); });
  addEventListener('load', function () { LANE = lane(); if (LANE && mode === 'fall') x = (LANE[0] + LANE[1]) / 2; });
})();
