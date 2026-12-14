/* Selvadentro · Landing VSL — lógica compartida ES/EN */
(function () {
  var C = window.SV_CONFIG || {};
  var LANG = document.documentElement.lang === 'en' ? 'en' : 'es';
  var TZ = 'America/Cancun';

  var T = {
    es: {
      dow: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
      mon: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
      today: 'Hoy', person: 'persona', people: 'personas',
      tour: 'Tu recorrido:',
      errName: 'Escribe tu nombre completo.',
      errPhone: 'Escribe tu WhatsApp con lada (ej. +52 984 123 4567).',
      errEmail: 'Revisa tu email.',
      errTime: 'Elige un horario.',
      errHotel: 'Dinos tu hotel o zona para pasar por ti.',
      sending: 'Enviando…',
      thanks: 'gracias.html',
      hotel: 'Recoger en hotel', office: 'En oficinas',
      msg: function (d) {
        return 'Hola, soy ' + d.name + '. Acabo de agendar un recorrido en Selvadentro: ' +
          d.day_label + ' a las ' + d.time + ', ' + d.people + ' personas. ' +
          (d.meet === 'hotel' ? 'Recoger en: ' + (d.hotel || '—') : 'Nos vemos en sus oficinas') + '.';
      }
    },
    en: {
      dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      mon: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      today: 'Today', person: 'person', people: 'people',
      tour: 'Your tour:',
      errName: 'Please enter your full name.',
      errPhone: 'Please enter your WhatsApp with country code (e.g. +1 555 123 4567).',
      errEmail: 'Please check your email.',
      errTime: 'Please pick a time.',
      errHotel: 'Tell us your hotel or area so we can pick you up.',
      sending: 'Sending…',
      thanks: 'thanks.html',
      hotel: 'Hotel pickup', office: 'At the office',
      msg: function (d) {
        return 'Hi, I\'m ' + d.name + '. I just booked a Selvadentro tour: ' +
          d.day_label + ' at ' + d.time + ', ' + d.people + ' people. ' +
          (d.meet === 'hotel' ? 'Pickup at: ' + (d.hotel || '—') : 'Meeting at your office') + '.';
      }
    }
  }[LANG];

  window.SV_T = T;

  /* ---------- tracking ---------- */
  function loadTracking() {
    if (C.metaPixelId) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', C.metaPixelId); fbq('track', 'PageView');
    }
    if (C.clarityId) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', C.clarityId);
      var q = new URLSearchParams(location.search);
      clarity('set', 'lang', document.documentElement.lang || 'es');
      ['utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { if (q.get(k)) clarity('set', k, q.get(k)) });
    }
    if (C.googleTagId) {
      var s = document.createElement('script'); s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.googleTagId; document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments) };
      gtag('js', new Date()); gtag('config', C.googleTagId);
    }
  }
  var STD = ['PageView', 'Lead', 'Schedule', 'Contact', 'ViewContent', 'CompleteRegistration'];
  window.SV_track = function (name, data) {
    if (window.fbq) fbq(STD.indexOf(name) > -1 ? 'track' : 'trackCustom', name, data || {});
    if (window.clarity) clarity('event', name);
    if (window.gtag) gtag('event', name === 'Lead' ? 'generate_lead' : name, data || {});
  };
  loadTracking();

  /* ---------- privacy link ---------- */
  document.querySelectorAll('[data-privacy]').forEach(function (a) { if (C.privacyUrl) a.href = C.privacyUrl; });

  /* ---------- attribution (persist across pages) ---------- */
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'wbraid', 'gbraid'];
  var qs = new URLSearchParams(location.search), attr = {};
  try { attr = JSON.parse(sessionStorage.getItem('sv_attr') || '{}') } catch (e) {}
  KEYS.forEach(function (k) { if (qs.get(k)) attr[k] = qs.get(k) });
  try { sessionStorage.setItem('sv_attr', JSON.stringify(attr)) } catch (e) {}

  /* ---------- video ---------- */
  var box = document.querySelector('.vsl');
  if (box) {
    var v = box.querySelector('video'), prog = box.querySelector('.prog i'), clock = box.querySelector('.clock');
    var src = (C.video || {})[LANG], poster = (C.poster || {})[LANG];
    var fmt = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) };
    if (poster) v.poster = poster;
    v.src = src; v.muted = true; v.playsInline = true; v.preload = 'metadata';
    v.addEventListener('error', function () { box.classList.add('novideo') });
    v.addEventListener('loadedmetadata', function () { clock.textContent = '0:00 / ' + fmt(v.duration) });
    v.addEventListener('timeupdate', function () {
      if (!v.duration) return;
      prog.style.width = (v.currentTime / v.duration * 100) + '%';
      clock.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration);
    });
    var marks = {};
    v.addEventListener('timeupdate', function () {
      if (!v.duration) return;
      [25, 50, 75, 95].forEach(function (p) {
        if (!marks[p] && v.currentTime / v.duration * 100 >= p) { marks[p] = 1; SV_track('VideoProgress_' + p) }
      });
    });
    var played = false;
    var start = function (withSound) {
      if (!played) { played = true; SV_track('VideoPlayClick') }
      if (withSound) { v.muted = false; box.querySelector('.sound').style.display = 'none' }
      v.play().catch(function () {});
      box.classList.add('playing');
    };
    box.querySelector('.play').addEventListener('click', function () { start(true) });
    box.querySelector('.sound').addEventListener('click', function () { if (v.currentTime < 1) v.currentTime = 0; start(true) });
    v.addEventListener('click', function () { if (v.paused) start(true); else v.pause() });
    v.addEventListener('pause', function () { box.classList.remove('playing') });
    v.addEventListener('play', function () { box.classList.add('playing') });
    // autoplay silenciado, como en reels
    v.play().then(function () { box.classList.add('playing') }).catch(function () {});
  }

  /* ---------- booking form ---------- */
  var form = document.getElementById('booking');
  if (!form) return;

  var nowParts = function () {
    var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value || x.value });
    return p;
  };
  var now = nowParts();
  var state = { dayIdx: 0, time: null, people: 2, meet: 'hotel' };
  var days = [];
  var base = Date.UTC(now.year, now.month - 1, now.day);
  // si ya pasó el último horario de hoy, el primer día es mañana
  var startOffset = now.hour >= 16 ? 1 : 0;
  for (var i = 0; i < 14; i++) {
    var d = new Date(base + (i + startOffset) * 864e5);
    days.push({ date: d, iso: d.toISOString().slice(0, 10), isToday: i + startOffset === 0,
      dow: T.dow[d.getUTCDay()], n: d.getUTCDate(), mon: T.mon[d.getUTCMonth()] });
  }

  var dayWrap = form.querySelector('.days');
  days.forEach(function (d, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'day';
    b.innerHTML = '<small>' + (d.isToday ? T.today : d.dow) + '</small><b>' + d.n + '</b><i>' + d.mon + '</i>';
    b.addEventListener('click', function () { state.dayIdx = i; render() });
    dayWrap.appendChild(b);
  });

  var timeBtns = form.querySelectorAll('.time');
  timeBtns.forEach(function (b) {
    b.addEventListener('click', function () { state.time = b.dataset.h; render() });
  });

  form.querySelector('[data-minus]').addEventListener('click', function () { state.people = Math.max(1, state.people - 1); render() });
  form.querySelector('[data-plus]').addEventListener('click', function () { state.people = Math.min(12, state.people + 1); render() });

  var hotelRow = form.querySelector('.hotel-row');
  form.querySelectorAll('.pill').forEach(function (p) {
    p.addEventListener('click', function () { state.meet = p.dataset.meet; render() });
  });

  function label(h) {
    var n = +h;
    if (LANG === 'es') return (n > 12 ? n - 12 : n) + ':00 ' + (n >= 12 ? 'pm' : 'am');
    return (n > 12 ? n - 12 : n) + ':00 ' + (n >= 12 ? 'PM' : 'AM');
  }
  function dayLabel(d) { return (d.isToday ? T.today + ' ' : d.dow + ' ') + d.n + ' ' + d.mon }

  function render() {
    dayWrap.querySelectorAll('.day').forEach(function (b, i) { b.classList.toggle('sel', i === state.dayIdx) });
    var d = days[state.dayIdx];
    timeBtns.forEach(function (b) {
      var past = d.isToday && +b.dataset.h <= nowParts().hour;
      b.disabled = past;
      if (past && state.time === b.dataset.h) state.time = null;
      b.classList.toggle('sel', state.time === b.dataset.h);
    });
    form.querySelector('.count output').textContent = state.people + ' ' + (state.people === 1 ? T.person : T.people);
    form.querySelectorAll('.pill').forEach(function (p) { p.classList.toggle('sel', p.dataset.meet === state.meet) });
    hotelRow.style.display = state.meet === 'hotel' ? '' : 'none';
    form.querySelector('.summary span').textContent =
      dayLabel(d) + ' · ' + (state.time ? label(state.time) : '—') + ' · ' + state.people + ' ' + (state.people === 1 ? T.person : T.people);
  }
  render();

  var err = form.querySelector('.err');
  /* ---------- embudo del formulario (Clarity + Pixel) ---------- */
  var once = {}, fire = function (n) { if (!once[n]) { once[n] = 1; SV_track(n) } };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es, o) {
      es.forEach(function (x) { if (x.isIntersecting) { fire('FormView'); o.disconnect() } });
    }, { threshold: 0.3 }).observe(form);
  }
  form.addEventListener('click', function () { fire('FormStart') }, true);
  form.addEventListener('input', function () { fire('FormStart') }, true);
  var errSeen = {};
  new MutationObserver(function () {
    var m = err.textContent.trim();
    if (m && !errSeen[m]) { errSeen[m] = 1; SV_track('FormError'); if (window.clarity) clarity('set', 'form_error', m.slice(0, 60)) }
  }).observe(err, { childList: true, characterData: true, subtree: true });
  form.addEventListener('submit', function () { SV_track('FormSubmitTry') }, true);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.textContent = '';
    if (form.elements['website'].value) return; // honeypot
    var name = form.elements['name'].value.trim(), phone = form.elements['phone'].value.trim(), email = form.elements['email'].value.trim(), hotel = form.elements['hotel'].value.trim();
    var digits = phone.replace(/\D/g, '');
    if (!state.time) { err.textContent = T.errTime; return }
    if (state.meet === 'hotel' && !hotel) { err.textContent = T.errHotel; form.elements['hotel'].focus(); return }
    if (name.split(/\s+/).length < 2) { err.textContent = T.errName; form.elements['name'].focus(); return }
    if (digits.length < 10) { err.textContent = T.errPhone; form.elements['phone'].focus(); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = T.errEmail; form.elements['email'].focus(); return }
    if (phone.charAt(0) !== '+') phone = (digits.length === 10 ? (LANG === 'es' ? '+52' : '+1') : '+') + digits;

    var d = days[state.dayIdx];
    var parts = name.split(/\s+/);
    var data = {
      name: name, first_name: parts[0], last_name: parts.slice(1).join(' '),
      phone: phone, email: email,
      tour_date: d.iso, tour_time: label(state.time), tour_datetime: d.iso + 'T' + ('0' + state.time).slice(-2) + ':00:00-05:00',
      day_label: dayLabel(d), time: label(state.time),
      people: state.people, meet: state.meet, meet_label: state.meet === 'hotel' ? T.hotel : T.office,
      hotel: state.meet === 'hotel' ? hotel : '',
      residence: form.elements['residence'].value, budget: form.elements['budget'].value,
      language: LANG, source: 'landing-vsl-tulum', page: location.href.split('?')[0]
    };
    for (var k in attr) data[k] = attr[k];

    var btn = form.querySelector('.submit'); btn.disabled = true; btn.textContent = T.sending;
    try { sessionStorage.setItem('sv_lead', JSON.stringify(data)) } catch (e) {}

    var go = function () { location.href = T.thanks };
    if (!C.webhookUrl) { go(); return }
    var done = false, finish = function () { if (!done) { done = true; go() } };
    setTimeout(finish, 4000);
    fetch(C.webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), keepalive: true })
      .then(finish)
      .catch(function () {
        // sin CORS: reenvía como formulario simple, que no requiere preflight
        fetch(C.webhookUrl, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data), keepalive: true }).then(finish, finish);
      });
  });
})();
