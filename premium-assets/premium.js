/* Selvadentro · Premium lots landings (Variant A / B) */
(function () {
  var C = window.SV_CONFIG || {};
  var body = document.body, VARIANT = body.dataset.variant || '', OFFER = body.dataset.offer || 'premium-lots';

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
    clarity('set', 'landing', 'premium-' + VARIANT);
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
    try { lead = JSON.parse(sessionStorage.getItem('sv_premium_lead') || '{}') } catch (e) {}
    var wa = document.getElementById('wa');
    if (C.whatsapp) {
      var txt = 'Hi' + (lead.first_name ? ', I\'m ' + lead.first_name : '') + (OFFER === 'call-15min'
        ? '. I just booked a 15-minute call about Selvadentro' + (lead.call_time ? ' (' + lead.call_time.toLowerCase() + ' works best)' : '') + '.'
        : '. I just asked for the Selvadentro premium lots and I\'d like to see what\'s available.');
      wa.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(txt);
    } else wa.style.display = 'none';
    if (lead.email && !sessionStorage.getItem('sv_premium_converted')) {
      sessionStorage.setItem('sv_premium_converted', '1');
      track('Lead', { content_name: OFFER === 'call-15min' ? '15-min call' : 'Premium lots', residence: lead.residence });
      if (OFFER === 'call-15min') track('Schedule', { content_name: '15-min call' });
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
  document.querySelectorAll('a[href="#lots"]').forEach(function (a) {
    a.addEventListener('click', function () { track('CTA_click', { cta: a.textContent.trim() }) });
  });

  /* ---------- form ---------- */
  var form = document.getElementById('lead-form');
  if (!form) return;
  var err = form.querySelector('.err'), E = form.elements;
  var fStarted = false, fstart = function () { if (!fStarted) { fStarted = true; track('FormStart') } };
  form.addEventListener('focusin', fstart); form.addEventListener('input', fstart);
  form.addEventListener('submit', function (e) {
    e.preventDefault(); err.textContent = '';
    if (E['website'].value) return;
    var name = E['name'].value.trim(), email = E['email'].value.trim(), phone = E['phone'].value.trim();
    var digits = phone.replace(/\D/g, '');
    if (name.split(/\s+/).length < 2) { err.textContent = 'Please enter your full name.'; E['name'].focus(); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Please check your email.'; E['email'].focus(); return }
    if (digits.length < 10) { err.textContent = 'Please enter your phone / WhatsApp with country code.'; E['phone'].focus(); return }
    if (phone.charAt(0) !== '+') phone = (digits.length === 10 ? '+1' : '+') + digits;
    var parts = name.split(/\s+/);
    var data = {
      name: name, first_name: parts[0], last_name: parts.slice(1).join(' '), email: email, phone: phone,
      offer: OFFER, variant: VARIANT, language: 'en',
      source: body.dataset.source || ('landing-premium-' + VARIANT.toLowerCase()), page: location.href.split('?')[0]
    };
    form.querySelectorAll('select').forEach(function (sel) { data[sel.name] = sel.value });
    for (var k in attr) data[k] = attr[k];
    try { sessionStorage.setItem('sv_premium_lead', JSON.stringify(data)) } catch (e) {}
    var btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Sending…';
    var go = function () { location.href = 'thanks.html' };
    if (!C.webhookUrl) { go(); return }
    var done = false, finish = function () { if (!done) { done = true; go() } };
    setTimeout(finish, 4000);
    fetch(C.webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), keepalive: true })
      .then(finish)
      .catch(function () {
        fetch(C.webhookUrl, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data), keepalive: true }).then(finish, finish);
      });
  });
})();
