/* ==========================================================================
   METAMORFOSIS · "LA FORJA" — script.js
   Todo es mejora progresiva: si algo falla, el contenido queda visible.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Configuración WhatsApp (único lugar donde vive el número) ---------- */
  var WHATSAPP_NUMBER = '529983017633';
  var WHATSAPP_TEXTO_BASE = 'Hola Metamorfosis, vi su página y quiero una cotización.';

  function waLink(texto) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto || WHATSAPP_TEXTO_BASE);
  }

  window.__metaOK = true; // avisa al respaldo del <head> que el script arrancó

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var MOBILE = window.matchMedia && matchMedia('(max-width: 699px)').matches;
  var vh = window.innerHeight, vw = window.innerWidth;
  var scrollY = window.scrollY || 0;
  var lenis = null;

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn('[metamorfosis] ' + (name || fn.name) + ':', e); }
  }

  /* ======================================================================
     WhatsApp: conecta todos los CTA
     ====================================================================== */
  safe(function initWA() {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(function (a) {
      a.setAttribute('href', waLink(a.getAttribute('data-wa-text') || WHATSAPP_TEXTO_BASE));
    });
    $$('[data-wa-servicio]').forEach(function (a) {
      var s = a.getAttribute('data-wa-servicio');
      a.setAttribute('href', waLink('Hola Metamorfosis, me interesa: ' + s + '. Vi su página y quiero una cotización.'));
    });
  }, 'initWA');

  /* ======================================================================
     Cargador (≤ 2.4 s) + arranque de la entrada del hero
     ====================================================================== */
  safe(function initLoader() {
    var loader = $('#loader'), counter = $('#loaderCount');
    var done = false;
    function finish() {
      if (done) return; done = true;
      if (loader) loader.classList.add('is-done');
      root.classList.add('ready');
      setTimeout(function () { if (loader) loader.style.display = 'none'; }, 700);
    }
    var dur = RM ? 300 : 1600;
    var obj = { v: 0 };
    function paint() { if (counter) counter.textContent = String(Math.round(obj.v)).padStart(3, '0'); }
    if (window.anime) {
      window.anime({ targets: obj, v: 100, duration: dur, easing: 'easeInOutQuad', update: paint, complete: function () { obj.v = 100; paint(); } });
    } else {
      var t0 = performance.now();
      (function step(t) {
        var k = clamp((t - t0) / dur);
        obj.v = 100 * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        paint();
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    setTimeout(finish, RM ? 450 : 1700);
    setTimeout(function () { root.classList.add('ready'); }, 2600); // respaldo
  }, 'initLoader');

  /* ======================================================================
     Revelados: IntersectionObserver + respaldo por geometría
     ====================================================================== */
  var pending = [];
  safe(function initReveal() {
    pending = $$('[data-reveal]');
    function show(el) { el.classList.add('is-in'); var i = pending.indexOf(el); if (i > -1) pending.splice(i, 1); }
    if (RM || !('IntersectionObserver' in window)) { pending.slice().forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    pending.forEach(function (el) { io.observe(el); });

    var ticking = false;
    function sweep() {
      ticking = false;
      for (var i = pending.length - 1; i >= 0; i--) {
        var r = pending[i].getBoundingClientRect();
        if (r.top < vh * 0.96) show(pending[i]); // dentro de la ventana o ya superado
      }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    window.addEventListener('load', function () { setTimeout(sweep, 2000); setTimeout(sweep, 4000); });
    setTimeout(sweep, 600);
  }, 'initReveal');

  /* ======================================================================
     Header, menú, anclas, Lenis
     ====================================================================== */
  var header = $('#header'), menu = $('#menu'), burger = $('#burger');

  safe(function initLenis() {
    if (!window.Lenis || !FINE || RM) return;
    lenis = new window.Lenis({ lerp: 0.09 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }, 'initLenis');

  function goTo(target) {
    if (!target) return;
    if (lenis) { lenis.scrollTo(target, { offset: -64 }); return; }
    var y = target.getBoundingClientRect().top + window.scrollY - 64;
    window.scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' });
  }
  function toggleMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    root.classList.toggle('menu-open', open);
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  safe(function initNav() {
    if (burger) burger.addEventListener('click', function () { toggleMenu(!menu.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggleMenu(false); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var hash = a.getAttribute('href');
      if (hash.length < 2) return;
      var t = $(hash);
      if (!t) return;
      e.preventDefault();
      toggleMenu(false);
      setTimeout(function () {
        if (hash === '#inicio') { lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }
        else goTo(t);
      }, menu && menu.classList.contains('is-open') ? 50 : 0);
    });
    var top = $('#toTop');
    if (top) top.addEventListener('click', function () { lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); });
  }, 'initNav');

  /* ======================================================================
     Botón flotante WhatsApp: etiqueta expandible
     ====================================================================== */
  safe(function initFloat() {
    var f = $('#waFloat');
    if (!f || !WHATSAPP_NUMBER) return;
    setTimeout(function () {
      f.classList.add('open');
      if (window.innerWidth < 700) setTimeout(function () { f.classList.remove('open'); }, 5000);
    }, 6200);
  }, 'initFloat');

  /* ======================================================================
     Texto del manifiesto: palabras que se encienden con el scroll
     ====================================================================== */
  var manifestWords = [], manifestP = $('#manifestP'), manifestLit = -1;
  safe(function initManifest() {
    if (!manifestP) return;
    var gold = (manifestP.getAttribute('data-gold') || '').split(',');
    var text = manifestP.textContent.trim();
    manifestP.textContent = '';
    text.split(/\s+/).forEach(function (w) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      if (gold.indexOf(w.toLowerCase().replace(/[.,;:]/g, '')) > -1) s.classList.add('gold');
      manifestP.appendChild(s);
      manifestP.appendChild(document.createTextNode(' '));
      manifestWords.push(s);
    });
    if (RM) manifestWords.forEach(function (w) { w.classList.add('on'); });
  }, 'initManifest');

  /* ======================================================================
     Chispas del hero (canvas 2D) + emblema 3D
     ====================================================================== */
  var heroWrap = $('#inicio'), hero = $('#hero');
  var heroState = { visible: true };
  var sparks = null;

  safe(function initHeroSparks() {
    var cv = $('#chispas');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var img = $('#emblemImg');
    var W = 0, H = 0, dpr = 1;
    var parts = [], embers = [];
    var MAX = MOBILE ? 140 : 320;
    var org = { x: 0, y: 0, fy: 0, sc: 1 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function origin() {
      var r = img.getBoundingClientRect(), c = cv.getBoundingClientRect();
      org.x = r.left - c.left + r.width * 0.49;
      org.y = r.top - c.top + r.height * 0.59;
      org.fy = org.y + r.height * 0.22;
      org.sc = clamp(r.width / 600, 0.6, 1.3);
    }
    function emit(n) {
      for (var i = 0; i < n && parts.length < MAX; i++) {
        var a = (-90 + rand(-75, 75)) * Math.PI / 180, sp = rand(2, 9) * org.sc;
        parts.push({ x: org.x + rand(-4, 4), y: org.y, px: org.x, py: org.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(60, 110), age: 0 });
      }
    }
    for (var e = 0; e < 24; e++) embers.push({ x: rand(0, 1), y: rand(0, 1), vy: rand(0.3, 0.9), r: rand(0.8, 2.2), ph: rand(0, 6.28) });

    var stops = [[0, 255, 255, 255], [0.3, 246, 219, 130], [0.65, 255, 122, 43], [1, 255, 122, 43]];
    function color(t) {
      for (var i = 1; i < stops.length; i++) {
        if (t <= stops[i][0]) {
          var a = stops[i - 1], b = stops[i], k = (t - a[0]) / (b[0] - a[0]);
          return 'rgba(' + Math.round(lerp(a[1], b[1], k)) + ',' + Math.round(lerp(a[2], b[2], k)) + ',' + Math.round(lerp(a[3], b[3], k)) + ',' + (1 - t * t).toFixed(3) + ')';
        }
      }
      return 'rgba(255,122,43,0)';
    }
    function update() {
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.px = p.x; p.py = p.y;
        p.vy += 0.18; p.x += p.vx; p.y += p.vy; p.age++;
        if (p.y > org.fy && p.vy > 0) { p.y = org.fy; p.vy *= -0.4; p.vx *= 0.7; }
        if (p.age >= p.life) parts.splice(i, 1);
      }
      for (var j = 0; j < embers.length; j++) {
        var m = embers[j];
        m.y -= m.vy / Math.max(H, 1) * 1.2; m.ph += 0.02;
        if (m.y < -0.02) { m.y = 1.02; m.x = rand(0, 1); }
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i], t = p.age / p.life;
        ctx.strokeStyle = color(t);
        ctx.lineWidth = 1.7 * (1 - t * 0.5) * org.sc;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      for (var j = 0; j < embers.length; j++) {
        var m = embers[j], a = 0.25 + 0.35 * Math.sin(m.ph * 2);
        ctx.fillStyle = 'rgba(255,140,60,' + Math.max(0.05, a).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(m.x * W + Math.sin(m.ph) * 12, m.y * H, m.r, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    function burst() {
      if (!heroState.visible || document.hidden) return;
      emit(60);
      var fl = $('#heroFlash');
      if (fl && fl.animate) fl.animate([{ opacity: 0 }, { opacity: 0.3 }, { opacity: 0 }], { duration: 450, easing: 'ease-out' });
      if (img && img.animate) img.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }], { duration: 600, easing: 'ease-out' });
    }
    function schedule() { setTimeout(function () { burst(); schedule(); }, rand(3200, 4500)); }

    resize();
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(cv);

    if (RM) {
      origin(); emit(90);
      for (var s = 0; s < 36; s++) update();
      draw();
      return;
    }
    schedule();
    sparks = {
      frame: function () {
        origin();
        emit(MOBILE ? (Math.random() < 0.5 ? 1 : 2) : 3);
        update();
        draw();
      }
    };
  }, 'initHeroSparks');

  /* Inclinación 3D del emblema */
  var tilt = { rx: 0, ry: 0, trx: 0, try_: 0 };
  safe(function initTilt() {
    if (!FINE) return;
    window.addEventListener('pointermove', function (e) {
      tilt.try_ = (e.clientX / vw - 0.5) * 20;
      tilt.trx = -(e.clientY / vh - 0.5) * 16;
    }, { passive: true });
  }, 'initTilt');
  function tiltFrame() {
    var el = $('#emblemTilt');
    if (!el) return;
    if (!FINE) {
      tilt.try_ = Math.sin(scrollY / 180) * 8;
      tilt.trx = Math.cos(scrollY / 240) * 5;
    }
    tilt.rx = lerp(tilt.rx, tilt.trx, 0.08);
    tilt.ry = lerp(tilt.ry, tilt.try_, 0.08);
    el.style.transform = 'rotateX(' + tilt.rx.toFixed(2) + 'deg) rotateY(' + tilt.ry.toFixed(2) + 'deg)';
  }

  /* ======================================================================
     Cintas cruzadas: marquesina con inercia ligada al scroll
     ====================================================================== */
  var ribbons = [], scrollVel = 0, boost = 0;
  safe(function initRibbons() {
    if (RM) return;
    ribbons = $$('.ribbon').map(function (r) {
      return { el: r, track: $('.ribbon__track', r), dir: parseFloat(r.getAttribute('data-dir')) || 1, x: 0, w: 0 };
    });
    function measure() {
      ribbons.forEach(function (r) { r.w = r.track.scrollWidth / 2; });
    }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    ribbons.forEach(function (r) { r.el.classList.add('is-js'); });
  }, 'initRibbons');
  function ribbonsFrame() {
    boost = lerp(boost, Math.min(Math.abs(scrollVel), 60), 0.08);
    for (var i = 0; i < ribbons.length; i++) {
      var r = ribbons[i];
      if (!r.w) continue;
      var base = clamp(r.w / 1680, 0.6, 2.2);
      r.x -= r.dir * (base + boost * 0.35);
      if (r.x <= -r.w) r.x += r.w;
      if (r.x > 0) r.x -= r.w;
      r.track.style.transform = 'translate3d(' + r.x.toFixed(2) + 'px,0,0)';
    }
  }

  /* ======================================================================
     La Forja: SVG del portón dibujado según el progreso del scroll
     ====================================================================== */
  var forge = $('#proceso'), forgeOn = false;
  var forgeApi = null;
  safe(function initForge() {
    if (!forge || RM) return;
    var gate = $('#gate'), steps = $$('.step', forge), rail = $$('#rail li');
    if (!gate) return;
    forgeOn = true;

    var items = [];
    $$('#gCotas .draw, #gStructure .draw').forEach(function (el) {
      items.push({ el: el, s: parseFloat(el.getAttribute('data-s')), e: parseFloat(el.getAttribute('data-e')) });
    });
    var bars = $$('#gBars .bar');
    bars.forEach(function (b, i) {
      var s = 0.3 + i * 0.02, e = s + 0.36;
      $$('.draw', b).forEach(function (el) { items.push({ el: el, s: s, e: e }); });
    });
    var joints = $$('#gJoints .joint');
    var arcPath = $('#arcPath'), arcDot = $('#arcDot'), arcLen = arcPath ? arcPath.getTotalLength() : 0;
    var sealG = $('#gSeal'), spark = $('#sparkLayer');
    var st = [0, 1, 2, 3, 4].map(function (i) { return $('#gs' + i); });
    var lastPhase = 0, lastLit = 0, lastStep = -1;

    function burst(c) {
      if (!spark) return;
      var cx = parseFloat(c.getAttribute('cx')), cy = parseFloat(c.getAttribute('cy'));
      var lines = [];
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2 + rand(-0.2, 0.2);
        var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ln.setAttribute('x1', cx); ln.setAttribute('y1', cy);
        ln.setAttribute('x2', cx + Math.cos(a) * 8); ln.setAttribute('y2', cy + Math.sin(a) * 8);
        ln._dx = Math.cos(a) * rand(18, 34); ln._dy = Math.sin(a) * rand(18, 34);
        spark.appendChild(ln); lines.push(ln);
      }
      var cleanup = function () { lines.forEach(function (l) { if (l.parentNode) l.parentNode.removeChild(l); }); };
      if (window.anime) {
        window.anime({
          targets: lines, translateX: function (el) { return el._dx; }, translateY: function (el) { return el._dy; },
          opacity: [1, 0], duration: 700, easing: 'easeOutQuad', complete: cleanup
        });
      } else if (lines[0].animate) {
        lines.forEach(function (l) { l.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + l._dx + 'px,' + l._dy + 'px)', opacity: 0 }], { duration: 700, easing: 'ease-out' }); });
        setTimeout(cleanup, 720);
      } else cleanup();
    }

    function setStops(pos) {
      var o = [0, clamp(pos - 0.1), clamp(pos), clamp(pos + 0.1), 1];
      for (var i = 1; i < 5; i++) if (o[i] < o[i - 1]) o[i] = o[i - 1];
      st.forEach(function (s, i) { if (s) s.setAttribute('offset', o[i]); });
    }

    forgeApi = function (p) {
      var phase = p < 0.25 ? 1 : p < 0.5 ? 2 : p < 0.75 ? 3 : 4;
      if (phase !== lastPhase) {
        gate.setAttribute('data-phase', phase);
        lastPhase = phase;
      }
      var stepIdx = phase - 1;
      if (stepIdx !== lastStep) {
        steps.forEach(function (s, i) { s.classList.toggle('is-active', i === stepIdx); });
        rail.forEach(function (r, i) { r.classList.toggle('on', i <= stepIdx); });
        lastStep = stepIdx;
      }
      forge.style.setProperty('--warm', (0.35 + p * 0.65).toFixed(3));

      // Fase 1: se dibujan los trazos
      var u = clamp(p / 0.25);
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        it.el.style.strokeDashoffset = (1 - clamp((u - it.s) / (it.e - it.s))).toFixed(4);
      }
      // Fase 2: las barras entran y se asientan
      var q2 = clamp((p - 0.25) / 0.25);
      for (var b = 0; b < bars.length; b++) {
        var k = ease(clamp(q2 * 1.6 - (b / 17) * 0.6));
        var off = (b % 2 ? -40 : 40) * (1 - k);
        bars[b].style.transform = 'translateY(' + off.toFixed(2) + 'px)';
      }
      // Fase 3: uniones encendidas + punto de arco
      var q3 = clamp((p - 0.5) / 0.25);
      var lit = p < 0.5 ? 0 : Math.floor(q3 * 10);
      if (p >= 0.75) lit = 10;
      if (lit !== lastLit) {
        for (var j = 0; j < joints.length; j++) {
          var on = j < lit;
          if (on && !joints[j].classList.contains('on') && lit > lastLit) burst(joints[j]);
          joints[j].classList.toggle('on', on);
        }
        lastLit = lit;
      }
      if (arcDot && arcLen) {
        if (p >= 0.5 && p < 0.75) {
          var pt = arcPath.getPointAtLength(q3 * arcLen);
          arcDot.setAttribute('cx', pt.x); arcDot.setAttribute('cy', pt.y); arcDot.setAttribute('opacity', 1);
        } else arcDot.setAttribute('opacity', 0);
      }
      // Fase 4: acabado en oro + sello
      var q4 = clamp((p - 0.75) / 0.25);
      setStops(-0.2 + 1.5 * q4);
      if (sealG) {
        var e4 = ease(q4);
        sealG.setAttribute('transform', 'translate(320 330) rotate(' + (-20 * (1 - e4)).toFixed(2) + ') scale(' + (0.6 + 0.4 * e4).toFixed(3) + ')');
        sealG.style.opacity = e4.toFixed(3);
      }
    };
    forgeApi(0);
  }, 'initForge');

  /* ======================================================================
     Servicios: spotlight + inclinación 3D (solo puntero fino)
     ====================================================================== */
  safe(function initCards() {
    if (!FINE) return;
    $$('.card__in').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
        if (!RM) {
          c.style.setProperty('--ry', ((x / r.width - 0.5) * 10).toFixed(2) + 'deg');
          c.style.setProperty('--rx', (-(y / r.height - 0.5) * 10).toFixed(2) + 'deg');
        }
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }, 'initCards');

  /* Botones magnéticos */
  safe(function initMagnet() {
    if (!FINE || RM) return;
    $$('.btn--mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * 8;
        var dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * 8;
        b.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }, 'initMagnet');

  /* ======================================================================
     El escudo: puntos calientes con ciclo automático
     ====================================================================== */
  safe(function initCrest() {
    var hots = $$('.hot'), tag = $('#crestTag'), txt = $('#crestTxt'), card = $('.crest__card');
    if (!hots.length || !tag || !txt) return;
    var data = [
      ['Yunque', 'Donde el metal se convierte en obra. Aquí empieza cada trabajo.'],
      ['Cruz', 'La luz que guía el oficio: hacerlo bien, hablar claro y cumplir.'],
      ['Chispas', 'Soldadura en general, con el mínimo de anticipación.'],
      ['Laureles', 'El trabajo bien hecho se respalda: 3 meses de garantía.'],
      ['Techo', 'Techumbres y reparación de techos.'],
      ['Portón', 'Portones y rejas a la medida.'],
      ['Puerta', 'Puertas metálicas firmes.'],
      ['Grúa', 'Estructuras y naves industriales.']
    ];
    var cur = 0, pausedUntil = 0, swapT = null;
    function set(i) {
      if (i === cur && tag.textContent === data[i][0]) return;
      cur = i;
      hots.forEach(function (h) { h.classList.toggle('is-active', parseInt(h.getAttribute('data-i'), 10) === i); });
      if (card && !RM) {
        card.classList.add('swap');
        clearTimeout(swapT);
        swapT = setTimeout(function () { tag.textContent = data[i][0]; txt.textContent = data[i][1]; card.classList.remove('swap'); }, 180);
      } else { tag.textContent = data[i][0]; txt.textContent = data[i][1]; }
    }
    hots.forEach(function (h) {
      var go = function () { pausedUntil = Date.now() + 8000; set(parseInt(h.getAttribute('data-i'), 10)); };
      h.addEventListener('click', go);
      h.addEventListener('focus', go);
      h.addEventListener('mouseenter', go);
    });
    if (RM) return;
    setInterval(function () {
      if (Date.now() < pausedUntil || document.hidden) return;
      set((cur + 1) % data.length);
    }, 3500);
  }, 'initCrest');

  /* ======================================================================
     Chat de WhatsApp en bucle (teléfono 3D)
     ====================================================================== */
  safe(function initChat() {
    var chat = $('#chat');
    if (!chat || RM) return;
    var msgs = $$('.msg', chat), typing = $('.typing', chat);
    if (!msgs.length || !typing) return;
    var gen = 0;
    chat.classList.add('is-play');
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    async function loop() {
      var my = ++gen;
      while (my === gen) {
        msgs.forEach(function (m) { m.classList.remove('show'); });
        typing.classList.remove('show');
        await wait(900);
        for (var i = 0; i < msgs.length && my === gen; i++) {
          var m = msgs[i];
          if (m.classList.contains('msg--out')) {
            chat.insertBefore(typing, m);
            typing.classList.add('show');
            await wait(1100);
            typing.classList.remove('show');
          } else {
            await wait(i === 0 ? 300 : 900);
          }
          m.classList.add('show');
          await wait(900);
        }
        await wait(3000);
      }
    }
    loop();
  }, 'initChat');

  /* ======================================================================
     FAQ: acordeón con animación de altura
     ====================================================================== */
  safe(function initFaq() {
    var all = $$('#faqList details');
    all.forEach(function (d) {
      var sum = $('summary', d), ans = $('.faq__a', d);
      if (!sum || !ans) return;
      sum.addEventListener('click', function (e) {
        if (RM || !ans.animate) return;
        e.preventDefault();
        if (d._anim) d._anim.cancel();
        if (d.open) {
          var h = ans.offsetHeight;
          ans.style.overflow = 'hidden';
          d._anim = ans.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 350, easing: 'ease' });
          d._anim.onfinish = function () { d.open = false; ans.style.overflow = ''; d._anim = null; };
        } else {
          all.forEach(function (o) { if (o !== d && o.open) o.open = false; });
          d.open = true;
          var h2 = ans.offsetHeight;
          ans.style.overflow = 'hidden';
          d._anim = ans.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 350, easing: 'ease' });
          d._anim.onfinish = function () { ans.style.overflow = ''; d._anim = null; };
        }
      });
    });
  }, 'initFaq');

  /* ======================================================================
     Formulario → WhatsApp
     ====================================================================== */
  safe(function initForm() {
    var form = $('#form');
    if (!form) return;
    var nombre = $('#f-nombre'), servicio = $('#f-servicio'), zona = $('#f-zona'), msg = $('#f-msg');
    function err(input, id, text) {
      var p = $('#' + id), f = input.closest('.field');
      if (p) p.textContent = text || '';
      if (f) f.classList.toggle('has-error', !!text);
      input.setAttribute('aria-invalid', text ? 'true' : 'false');
    }
    nombre.addEventListener('input', function () { if (nombre.value.trim()) err(nombre, 'e-nombre', ''); });
    servicio.addEventListener('change', function () { if (servicio.value) err(servicio, 'e-servicio', ''); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      var ok = true;
      if (!nombre.value.trim()) { err(nombre, 'e-nombre', 'Escribe tu nombre para saber con quién hablamos.'); ok = false; } else err(nombre, 'e-nombre', '');
      if (!servicio.value) { err(servicio, 'e-servicio', 'Elige qué necesitas.'); ok = false; } else err(servicio, 'e-servicio', '');
      if (!ok) { (nombre.value.trim() ? servicio : nombre).focus(); return; }
      var partes = ['Hola Metamorfosis, soy ' + nombre.value.trim() + '.', 'Me interesa: ' + servicio.value + '.'];
      if (zona.value.trim()) partes.push('Zona: ' + zona.value.trim() + '.');
      if (msg.value.trim()) partes.push(msg.value.trim());
      partes.push('Vi su página y quiero una cotización.');
      window.open(waLink(partes.join(' ')), '_blank', 'noopener');
    });
  }, 'initForm');

  /* ======================================================================
     Brasas del contacto (canvas ligero)
     ====================================================================== */
  var embersCtl = null;
  safe(function initEmbers() {
    var cv = $('#brasas');
    if (!cv || !cv.getContext || RM) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, list = [], N = MOBILE ? 36 : 60;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    for (var i = 0; i < N; i++) list.push({ x: rand(0, 1), y: rand(0, 1), v: rand(0.0008, 0.003), r: rand(0.8, 2.4), ph: rand(0, 6.28) });
    resize(); window.addEventListener('resize', resize);
    embersCtl = {
      el: cv,
      frame: function () {
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 0; i < list.length; i++) {
          var p = list[i];
          p.y -= p.v; p.ph += 0.03;
          if (p.y < -0.02) { p.y = 1.02; p.x = rand(0, 1); }
          var a = clamp(1 - Math.abs(p.y - 0.4) * 1.1) * (0.5 + 0.4 * Math.sin(p.ph));
          ctx.fillStyle = 'rgba(255,' + Math.round(130 + p.y * 80) + ',60,' + a.toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(p.x * W + Math.sin(p.ph) * 10, p.y * H, p.r, 0, 6.283); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
    };
  }, 'initEmbers');

  /* ======================================================================
     Scrub: progresos ligados al scroll (un solo cálculo por cuadro)
     ====================================================================== */
  var progressBar = $('#progress');
  var expand = $('#oficio'), shieldSide = $('.manifest__side'), shieldImg = $('#shieldImg');
  var card5 = $('.card--5'), els = $$('.el'), crestArt = $('#crestArt'), crestSpin = $('#crestSpin');
  var timeline = $('#timeline'), tlItems = timeline ? $$('li', timeline) : [], footMark = $('#footMark span');
  var footerEl = $('.footer');

  function scrub() {
    var y = scrollY;
    var docH = Math.max(1, document.documentElement.scrollHeight - vh);

    if (progressBar) progressBar.style.transform = 'scaleX(' + clamp(y / docH).toFixed(4) + ')';
    if (header) header.classList.toggle('is-compact', y > 80);

    // Hero
    if (heroWrap && hero && !RM) {
      var hp = clamp(y / (0.8 * vh));
      hero.style.setProperty('--hp', hp.toFixed(4));
      hero.style.setProperty('--hf', clamp(1.2 - hp * 1.35).toFixed(3));
      heroState.visible = y < heroWrap.offsetHeight;
    }

    // Manifiesto: palabras
    if (manifestP && manifestWords.length && !RM) {
      var r = manifestP.getBoundingClientRect();
      var total = vh * 0.45 + r.height;
      var p = clamp((vh * 0.85 - r.top) / total);
      var n = Math.ceil(p * manifestWords.length);
      if (p >= 0.98) n = manifestWords.length;
      if (n !== manifestLit) {
        for (var i = 0; i < manifestWords.length; i++) manifestWords[i].classList.toggle('on', i < n);
        manifestLit = n;
      }
    }
    if (shieldSide && shieldImg && !RM) {
      var rs = shieldSide.getBoundingClientRect();
      var t = clamp((vh - rs.top) / (vh + rs.height));
      shieldImg.style.setProperty('--ry', (-18 + 36 * t).toFixed(2));
    }

    // Forja
    if (forgeOn && forgeApi) {
      var rf = forge.getBoundingClientRect();
      var pf = clamp(-rf.top / Math.max(1, rf.height - vh));
      forgeApi(pf);
    }

    // Parallax tarjeta estructuras
    if (card5 && !RM) {
      var rc = card5.getBoundingClientRect();
      if (rc.bottom > 0 && rc.top < vh) card5.style.setProperty('--py', (((rc.top + rc.height / 2 - vh / 2) / vh) * -40).toFixed(1));
    }

    // El oficio: imagen que se abre
    if (expand && !RM) {
      var re = expand.getBoundingClientRect();
      var pe = clamp(-re.top / Math.max(1, re.height - vh));
      var cp = clamp(pe / 0.7);
      expand.style.setProperty('--cp', ease(cp).toFixed(4));
      expand.style.setProperty('--ep', pe.toFixed(4));
      expand.classList.toggle('is-text', pe > 0.6);
      expand.classList.toggle('is-float', pe > 0.8);
    }

    // Cancún: palabras que se llenan de oro
    if (!RM) {
      for (var k = 0; k < els.length; k++) {
        var rk = els[k].getBoundingClientRect();
        els[k].style.setProperty('--p', clamp((vh * 0.9 - rk.top) / (vh * 0.6)).toFixed(3));
      }
    }

    // Escudo: escala y giro
    if (crestArt && crestSpin && !RM) {
      var rr = crestArt.getBoundingClientRect();
      var tt = clamp((vh - rr.top) / (vh + rr.height));
      crestSpin.style.setProperty('--cs', (0.9 + 0.14 * tt).toFixed(3));
      crestSpin.style.setProperty('--cr', (-6 + 12 * tt).toFixed(2));
    }

    // Línea de tiempo
    if (timeline && !RM) {
      var rt = timeline.getBoundingClientRect();
      timeline.style.setProperty('--p', clamp((vh * 0.7 - rt.top) / Math.max(1, rt.height)).toFixed(3));
      for (var m = 0; m < tlItems.length; m++) {
        tlItems[m].classList.toggle('lit', tlItems[m].getBoundingClientRect().top < vh * 0.7);
      }
    }

    // Marca de agua del pie
    if (footMark && footerEl && !RM) {
      var rm = footerEl.getBoundingClientRect();
      footMark.style.setProperty('--p', clamp((vh - rm.top) / (vh * 0.7)).toFixed(3));
    }
  }

  /* ======================================================================
     Bucle principal
     ====================================================================== */
  var lastY = -1, dirty = true, lastFrame = 0;
  function onScroll() { dirty = true; }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; vw = window.innerWidth; dirty = true; });
  document.addEventListener('visibilitychange', function () { dirty = true; });

  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    scrollY = window.scrollY || window.pageYOffset || 0;
    scrollVel = lerp(scrollVel, scrollY - lastY, 0.2);
    if (lastY < 0) scrollVel = 0;
    if (scrollY !== lastY || dirty) { safe(scrub, 'scrub'); lastY = scrollY; dirty = false; }
    safe(ribbonsFrame, 'ribbons');
    if (heroState.visible && !RM) {
      if (sparks) sparks.frame();
      tiltFrame();
    }
    if (embersCtl) {
      var r = embersCtl.el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) embersCtl.frame();
    }
  }
  requestAnimationFrame(tick);
  safe(scrub, 'scrub');
  window.addEventListener('load', function () { vh = window.innerHeight; dirty = true; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dirty = true; });
})();
