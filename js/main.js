/* Yuhang Li homepage: small vanilla JS, no dependencies */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(key, val) { try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; } }
  function currentLang() { return root.getAttribute('data-lang') === 'zh' ? 'zh' : 'en'; }

  /* ---------- Language: EN / 中文 ---------- */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var TITLES = { en: 'Yuhang Li (李宇航) | Homepage', zh: '李宇航 Yuhang Li | 个人主页' };

  function fmtOne(s, lang) {
    if (s === 'now') return lang === 'zh' ? '至今' : 'Present';
    var p = s.split('-');
    if (p.length < 2) return p[0];
    var m = parseInt(p[1], 10);
    return lang === 'zh' ? p[0] + '.' + (m < 10 ? '0' : '') + m : MONTHS[m - 1] + ' ' + p[0];
  }
  function fmtDate(v, lang) { return v.split('/').map(function (x) { return fmtOne(x, lang); }).join(' – '); }

  function syncToggleLabel(btn) {
    var open = btn.getAttribute('aria-expanded') === 'true';
    var label = btn.getAttribute('data-' + currentLang() + '-' + (open ? 'open' : 'closed'));
    var span = btn.querySelector('.btn-label');
    if (span && label) span.textContent = label;
  }

  function applyLang(lang, remember) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
    document.querySelectorAll('[data-date]').forEach(function (el) {
      el.textContent = fmtDate(el.getAttribute('data-date'), lang);
    });
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === lang ? 'true' : 'false');
    });
    document.querySelectorAll('[data-toggle]').forEach(syncToggleLabel);
    document.title = TITLES[lang];
    if (remember) {
      store('lang', lang);
      // shareable URL: ?lang=zh for Chinese, clean URL for English
      if (window.history && history.replaceState) {
        var url = new URL(window.location.href);
        if (lang === 'zh') url.searchParams.set('lang', 'zh'); else url.searchParams.delete('lang');
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    }
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-set-lang'), true); });
  });
  applyLang(currentLang(), false);

  /* ---------- Dark mode ---------- */
  var themeListeners = [];
  function setTheme(t, remember) {
    root.setAttribute('data-theme', t);
    if (remember) store('theme', t);
    document.querySelectorAll('.theme-toggle').forEach(function (b) { b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false'); });
    themeListeners.forEach(function (fn) { fn(t); });
  }
  document.querySelectorAll('.theme-toggle').forEach(function (b) {
    b.addEventListener('click', function () { setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); });
  });
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function (e) { if (!store('theme')) setTheme(e.matches ? 'dark' : 'light', false); };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
  }
  setTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

  /* ---------- Navigation: solid bar, active section, mobile menu ---------- */
  var nav = document.getElementById('site-nav');
  var menuBtn = document.querySelector('.menu-toggle');
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);

  function closeMenu() {
    nav.classList.remove('menu-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = !nav.classList.contains('menu-open');
      nav.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  links.forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  function updateActive() {
    var y = window.scrollY + window.innerHeight * 0.3;
    var current = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    if (current && window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1].id;
    links.forEach(function (a) {
      var on = current && a.getAttribute('href') === '#' + current;
      a.classList.toggle('active', !!on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  var toTop = document.getElementById('to-top');
  if (toTop) {
    toTop.addEventListener('click', function () {
      toTop.classList.add('launch');
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      setTimeout(function () { toTop.classList.remove('launch'); }, 900);
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      nav.classList.toggle('scrolled', window.scrollY > 8);
      updateActive();
      if (toTop) toTop.classList.toggle('show', window.scrollY > 700);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Collapsible lists (older news, all publications) ---------- */
  document.querySelectorAll('[data-toggle]').forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute('data-toggle'));
    if (!target) return;
    btn.addEventListener('click', function () {
      var open = target.hasAttribute('hidden');
      if (open) target.removeAttribute('hidden'); else target.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      syncToggleLabel(btn);
      if (open && !reduceMotion && target.animate) {
        target.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
      }
      if (!open) {
        // keep the button in view after collapsing a long list
        var r = btn.getBoundingClientRect();
        if (r.top < 0 || r.top > window.innerHeight) btn.scrollIntoView({ block: 'center' });
      }
    });
  });

  // a link to an item inside a collapsed list opens the list first
  function openForHash() {
    var id = location.hash.slice(1);
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    var box = el.closest('[hidden]');
    if (box) {
      var btn = document.querySelector('[data-toggle="' + box.id + '"]');
      if (btn) btn.click();
      el.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', openForHash);
  openForHash();

  /* ---------- BibTeX toggle + copy ---------- */
  document.querySelectorAll('.bib-btn').forEach(function (btn) {
    var box = btn.closest('.pub-body').querySelector('.bibtex');
    if (!box) return;
    btn.addEventListener('click', function () {
      var open = box.hasAttribute('hidden');
      if (open) box.removeAttribute('hidden'); else box.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () {});
      return;
    }
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }
  document.querySelectorAll('.bibtex .copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.parentNode.querySelector('pre').textContent, function () {
        btn.setAttribute('title', currentLang() === 'zh' ? '已复制' : 'Copied!');
        btn.style.color = 'var(--accent)';
        setTimeout(function () { btn.setAttribute('title', 'Copy BibTeX'); btn.style.color = ''; }, 1500);
      });
    });
  });
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-copy'), function () {
        btn.classList.add('copied');
        btn.setAttribute('title', currentLang() === 'zh' ? '已复制邮箱' : 'Copied!');
        setTimeout(function () { btn.classList.remove('copied'); btn.setAttribute('title', 'Copy email address'); }, 1600);
      });
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  function settle(el) {
    // hand the element back to its own hover transitions once it has arrived
    setTimeout(function () { el.classList.remove('reveal', 'in'); }, 900);
  }
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('reveal'); });
        var i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 60 + 'ms';
        el.classList.add('in');
        settle(el);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.remove('reveal'); });
  }

  /* ---------- Lightbox for publication figures ---------- */
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.lb-caption');
    var group = [], index = 0, lastFocus = null;
    var show = function (i) {
      index = (i + group.length) % group.length;
      var a = group[index];
      lbImg.src = a.getAttribute('href');
      lbImg.alt = a.getAttribute('data-caption') || '';
      lbCap.textContent = a.getAttribute('data-caption') || '';
    };
    var open = function (a) {
      group = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + a.getAttribute('data-lightbox') + '"]'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (group.indexOf(a) < 0) group.push(a);
      lastFocus = document.activeElement;
      show(group.indexOf(a));
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    };
    var close = function () {
      lb.classList.remove('open');
      document.body.style.overflow = '';
      lbImg.removeAttribute('src');
      if (lastFocus) lastFocus.focus();
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-lightbox]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      open(a);
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(index - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(index + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
    });
  }

  /* ---------- Hero: starfield, shooting stars and parallax ---------- */
  var hero = document.querySelector('.hero');
  var canvas = document.querySelector('.starfield');
  var astro = document.querySelector('.astro-parallax');
  if (hero && canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, stars = [], meteors = [], running = false, visible = true, rafId = 0;
    var starRGB = '36, 30, 64';
    var mx = 0, my = 0, tx = 0, ty = 0, nextMeteor = 0;

    var heroText = hero.querySelector('.hero-text');
    var quiet = null; // area behind the text, where stars stay faint
    var readColor = function () {
      starRGB = getComputedStyle(root).getPropertyValue('--star-rgb').trim() || starRGB;
    };
    var build = function () {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      if (heroText) {
        var t = heroText.getBoundingClientRect();
        quiet = { x0: t.left - r.left - 24, y0: t.top - r.top - 16, x1: t.right - r.left + 24, y1: t.bottom - r.top + 16 };
      }
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(170, Math.round(W * H / 7800));
      stars = [];
      for (var i = 0; i < n; i++) {
        var plus = Math.random() < 0.09;
        stars.push({
          x: Math.random(), y: Math.random(),
          r: plus ? 2.2 + Math.random() * 1.8 : 0.5 + Math.random() * 1.3,
          z: 0.2 + Math.random() * 0.8,
          a: plus ? 0.55 + Math.random() * 0.3 : 0.18 + Math.random() * 0.5,
          ph: Math.random() * Math.PI * 2,
          sp: 0.4 + Math.random() * 1.4,
          plus: plus
        });
      }
    };
    var spawnMeteor = function (now) {
      var fromX = W * (0.35 + Math.random() * 0.6), fromY = H * Math.random() * 0.35;
      var ang = Math.PI * (0.78 + Math.random() * 0.1);
      meteors.push({ x: fromX, y: fromY, vx: Math.cos(ang), vy: Math.sin(ang), born: now, life: 900 + Math.random() * 500, len: 90 + Math.random() * 80 });
    };
    var draw = function (now) {
      ctx.clearRect(0, 0, W, H);
      tx += (mx - tx) * 0.06; ty += (my - ty) * 0.06;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = reduceMotion ? 1 : 0.6 + 0.4 * Math.sin(now / 1000 * s.sp + s.ph);
        var x = s.x * W - tx * 14 * s.z, y = s.y * H - ty * 10 * s.z;
        var behindText = quiet && x > quiet.x0 && x < quiet.x1 && y > quiet.y0 && y < quiet.y1;
        ctx.globalAlpha = s.a * tw * (behindText ? 0.28 : 1);
        if (s.plus && !behindText) {
          ctx.strokeStyle = 'rgb(' + starRGB + ')';
          ctx.lineWidth = 1.6; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x - s.r, y); ctx.lineTo(x + s.r, y);
          ctx.moveTo(x, y - s.r); ctx.lineTo(x, y + s.r);
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgb(' + starRGB + ')';
          ctx.beginPath(); ctx.arc(x, y, s.plus ? 0.9 : s.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      // shooting stars
      if (!reduceMotion) {
        if (now > nextMeteor) { spawnMeteor(now); nextMeteor = now + 4200 + Math.random() * 5200; }
        for (var j = meteors.length - 1; j >= 0; j--) {
          var m = meteors[j], t = (now - m.born) / m.life;
          if (t >= 1) { meteors.splice(j, 1); continue; }
          if (t < 0) continue; // scheduled for a moment later
          var dist = t * 520, hx = m.x + m.vx * dist, hy = m.y + m.vy * dist;
          var g = ctx.createLinearGradient(hx, hy, hx - m.vx * m.len, hy - m.vy * m.len);
          var alpha = Math.sin(t * Math.PI) * 0.85;
          g.addColorStop(0, 'rgba(' + starRGB + ',' + alpha + ')');
          g.addColorStop(1, 'rgba(' + starRGB + ',0)');
          ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - m.vx * m.len, hy - m.vy * m.len); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (astro) astro.style.transform = 'translate3d(' + (tx * -16).toFixed(2) + 'px,' + (ty * -12).toFixed(2) + 'px,0)';
    };
    var loop = function (now) {
      if (!running) return;
      draw(now);
      rafId = requestAnimationFrame(loop);
    };
    var start = function () {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true; nextMeteor = performance.now() + 1800;
      rafId = requestAnimationFrame(loop);
    };
    var stop = function () { running = false; cancelAnimationFrame(rafId); };

    readColor(); build(); draw(performance.now());
    themeListeners.push(function () { readColor(); if (!running) draw(performance.now()); });

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { build(); if (!running) draw(performance.now()); }, 150);
    });
    if (!reduceMotion) {
      window.addEventListener('pointermove', function (e) {
        if (!visible || e.pointerType === 'touch') return;
        mx = (e.clientX / window.innerWidth) * 2 - 1;
        my = (e.clientY / window.innerHeight) * 2 - 1;
      }, { passive: true });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();

    // click / tap the astronaut: a little low-gravity hop and a burst of shooting stars
    var astroEl = hero.querySelector('.astro');
    var astroBody = hero.querySelector('.astro-body');
    if (astroEl && astroBody && !reduceMotion) {
      astroBody.addEventListener('animationend', function () { astroBody.classList.remove('hop'); });
      astroEl.addEventListener('click', function () {
        astroBody.classList.remove('hop');
        void astroBody.offsetWidth; // restart the animation
        astroBody.classList.add('hop');
        var now = performance.now();
        for (var k = 0; k < 3; k++) { spawnMeteor(now + k * 220); }
        nextMeteor = now + 6000;
      });
    }
  }

  /* ---------- Footer year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
