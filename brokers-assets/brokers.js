/* Selvadentro · Programa para brokers (ES / EN) */
(function () {
  var C = window.SV_CONFIG || {};
  var body = document.body, VARIANT = body.dataset.variant || '', OFFER = body.dataset.offer || 'brokers';
  var ES = (document.documentElement.lang || 'en').slice(0, 2) === 'es';

  /* ---------- tracking ---------- */
  if (C.metaPixelId) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.metaPixelId); fbq('track', 'PageView');
  }
  if (C.googleTagId) {
    var gs = document.createElement('script'); gs.async = true;
    gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.googleTagId; document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments) };
    gtag('js', new Date()); gtag('config', C.googleTagId);
  }
  if (C.clarityId) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', C.clarityId);
    clarity('set', 'landing', 'brokers-' + VARIANT);
    var cq = new URLSearchParams(location.search);
    ['utm_campaign', 'utm_content'].forEach(function (k) { if (cq.get(k)) clarity('set', k, cq.get(k)) });
  }
  function track(name, data) {
    data = data || {}; data.variant = VARIANT;
    if (window.clarity) clarity('event', name);
    if (window.fbq) fbq(/^(Lead|ViewContent|Contact)$/.test(name) ? 'track' : 'trackCustom', name, data);
    if (window.gtag) gtag('event', name === 'Lead' ? 'generate_lead' : name, data);
  }

  /* ---------- attribution ---------- */
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'wbraid', 'gbraid'];
  var qs = new URLSearchParams(location.search), attr = {};
  try { attr = JSON.parse(sessionStorage.getItem('sv_attr') || '{}') } catch (e) {}
  KEYS.forEach(function (k) { if (qs.get(k)) attr[k] = qs.get(k) });
  try { sessionStorage.setItem('sv_attr', JSON.stringify(attr)) } catch (e) {}

  /* ---------- thanks page ---------- */
  if (body.dataset.page === 'thanks') {
    var lead = {};
    try { lead = JSON.parse(sessionStorage.getItem('sv_brokers_lead') || '{}') } catch (e) {}
    var wa = document.getElementById('wa');
    if (C.brokersWhatsapp) {
      var nm = lead.first_name || '';
      var txt = ES
        ? 'Hola Fernando' + (nm ? ', soy ' + nm : '') + '. Acabo de registrarme en el programa de brokers de Selvadentro.'
        : 'Hi Fernando' + (nm ? ', I\'m ' + nm : '') + '. I just signed up for the Selvadentro broker program.';
      wa.href = 'https://wa.me/' + C.brokersWhatsapp + '?text=' + encodeURIComponent(txt);
    } else wa.style.display = 'none';
    if (lead.email && !sessionStorage.getItem('sv_brokers_converted')) {
      sessionStorage.setItem('sv_brokers_converted', '1');
      track('Lead', { content_name: 'Broker program', work_type: lead.work_type, interest: lead.interest });
      if (window.gtag && C.googleAdsConversion) gtag('event', 'conversion', { send_to: C.googleAdsConversion });
    }
    return;
  }

  /* ---------- video ---------- */
  document.querySelectorAll('.vsl').forEach(function (box) {
    var v = box.querySelector('video'), prog = box.querySelector('.prog i');
    v.src = box.dataset.src; v.poster = box.dataset.poster || '';
    v.muted = true; v.playsInline = true; v.preload = 'metadata';
    var start = function () { v.muted = false; box.classList.remove('muted'); v.play().catch(function () {}) };
    box.querySelector('.play').addEventListener('click', function () { v.currentTime = 0; start() });
    box.querySelector('.sound').addEventListener('click', function () { v.currentTime = 0; start() });
    v.addEventListener('click', function () { if (v.paused || v.muted) start(); else v.pause() });
    v.addEventListener('play', function () { box.classList.add('playing'); if (v.muted) box.classList.add('muted') });
    v.addEventListener('pause', function () { box.classList.remove('playing') });
    var marks = {}, started = false;
    v.addEventListener('timeupdate', function () {
      if (!v.duration) return;
      var p = v.currentTime / v.duration * 100; prog.style.width = p + '%';
      if (!v.muted && !started) { started = true; track('VideoPlay') }
      if (!v.muted) [25, 50, 75, 95].forEach(function (m) { if (!marks[m] && p >= m) { marks[m] = 1; track('VideoProgress_' + m) } });
    });
    if (window.SV_vslFullscreen) SV_vslFullscreen(box, v, track);
    // autoplay silenciado; el visitante lo pone con sonido
    v.play().catch(function () {});
  });

  /* ---------- CTAs → form ---------- */
  document.querySelectorAll('a[href="#form"]').forEach(function (a) {
    a.addEventListener('click', function () { track('CTA_click', { cta: a.textContent.trim() }) });
  });

  /* ---------- form ---------- */
  var form = document.getElementById('lead-form');
  if (!form) return;
  var err = form.querySelector('.err'), E = form.elements;
  var fStarted = false, fstart = function () { if (!fStarted) { fStarted = true; track('FormStart') } };
  form.addEventListener('focusin', fstart); form.addEventListener('input', fstart);
  var sending = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault(); err.textContent = '';
    if (E['website'].value) return;
    var name = E['name'].value.trim(), email = E['email'].value.trim(), phone = E['phone'].value.trim();
    var digits = phone.replace(/\D/g, '');
    if (name.split(/\s+/).length < 2) { err.textContent = ES ? 'Escribe tu nombre completo.' : 'Please enter your full name.'; E['name'].focus(); return }
    if (digits.length < 10) { err.textContent = ES ? 'Escribe tu WhatsApp con lada.' : 'Please enter your WhatsApp with country code.'; E['phone'].focus(); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = ES ? 'Revisa tu correo.' : 'Please check your email.'; E['email'].focus(); return }
    if (phone.charAt(0) === '+') phone = '+' + digits;
    else {
      if (!ES && digits.length === 10) { err.textContent = 'Please add your country code, e.g. +52 or +1.'; E['phone'].focus(); return }
      phone = (digits.length === 10 ? '+52' : '+') + digits;
    }
    if (sending) return;
    var parts = name.split(/\s+/), workType = E['work_type'].value;
    var data = {
      name: name, first_name: parts[0], last_name: parts.slice(1).join(' '), email: email, phone: phone,
      work_type: workType,
      brokerage: /independ/i.test(workType) ? '' : E['brokerage'].value.trim(),
      interest: E['interest'].value,
      language: ES ? 'es' : 'en', source: body.dataset.source,
      utm_source: attr.utm_source || '', utm_medium: attr.utm_medium || '', utm_campaign: attr.utm_campaign || '',
      utm_content: attr.utm_content || '', utm_term: attr.utm_term || '', fbclid: attr.fbclid || '',
      page: location.href.split('?')[0]
    };
    var btn = form.querySelector('button'), label = btn.textContent;
    var fail = function () {
      sending = false; btn.disabled = false; btn.textContent = label;
      err.textContent = ES ? 'No pudimos enviar tus datos. Revisa tu conexión e inténtalo de nuevo.' : 'We couldn’t send your details. Check your connection and try again.';
    };
    if (!C.brokersWebhookUrl) { fail(); return }
    sending = true; btn.disabled = true; btn.textContent = ES ? 'Enviando…' : 'Sending…';
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort() }, 15000);
    fetch(C.brokersWebhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        clearTimeout(timer);
        if (r.status !== 200) return fail();
        try { sessionStorage.setItem('sv_brokers_lead', JSON.stringify(data)); sessionStorage.removeItem('sv_brokers_converted') } catch (e) {}
        location.href = ES ? 'gracias.html' : 'thanks.html';
      })
      .catch(function () { clearTimeout(timer); fail() });
  });
})();
