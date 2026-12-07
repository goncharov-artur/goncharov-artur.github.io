// 06.12: код источника в текст Telegram без cookie. ?go / ?src или метки Директа (utm_campaign+utm_content → d-ostatki-rep).
// Код кладётся в ?src адреса — блоки ниже несут его по сайту и в письма; svodka.py ищет его в тексте входящих.
(() => {
  const q = new URLSearchParams(location.search), ok = s => !!s && /^[A-Za-z0-9_-]{1,59}$/.test(s);
  let kod = q.get('go') || q.get('src');
  if (!ok(kod) && q.get('utm_source') === 'yandex' && ok(q.get('utm_campaign')))
    kod = ['d', q.get('utm_campaign'), q.get('utm_content')].filter(ok).join('-');
  if (!ok(kod)) kod = (document.querySelector('meta[name="gad-kod"]') || {}).content;   // постоянный код страницы (база знаний zn-baza-…)
  if (!ok(kod)) return;
  if (q.get('src') !== kod) { q.set('src', kod); history.replaceState(null, '', location.pathname + '?' + q + location.hash); }
  document.querySelectorAll('a[href^="https://t.me/gonartur"]').forEach(a => {
    const u = new URL(a.href), t = u.searchParams.get('text') || '';
    if (!/\(код [^)]*\)|^Код /.test(t)) a.href = u.origin + u.pathname + '?text=' + encodeURIComponent('Пишу с сайта (код ' + kod + '). ' + t);  // %20, не «+»; 06.12: «Код X.» в начале люди принимали за мусор и стирали
  });
})();

// Метка письма ?src= → старт демо-бота site_<src> (start ≤ 64 знаков) и та же метка на переходах внутри ii-sotrudnik.
// Метрика видит только согласившихся с cookie, старты бота видны всегда.
(() => {
  const s = new URLSearchParams(location.search).get('src');
  if (!s || !/^[A-Za-z0-9_-]{1,59}$/.test(s)) return;
  document.querySelectorAll('a[href^="https://t.me/romashka_zapchasti_bot"]').forEach(a => {
    a.href = 'https://t.me/romashka_zapchasti_bot?start=site_' + s;
  });
  document.querySelectorAll('a[href]').forEach(a => {   // 06.12: все свои ссылки (и «/ostatki/», и «kod-…/»), не только «../»
    const h = a.getAttribute('href');
    if (/^(#|mailto:|tel:|javascript:)/.test(h)) return;
    const u = new URL(h, location.href);
    if (u.origin !== location.origin || /\.(pdf|png|jpe?g|webp|mp4|html)$/.test(u.pathname)) return;
    u.searchParams.set('src', s);
    a.href = u.href;
  });
})();

// pereezd 03.11: на github.io — строка сверху «страница переехала» на тот же путь домена, с той же меткой ?src=
(() => {
  if (!/github\.io$/.test(location.hostname)) return;
  const put = location.pathname.replace(/^\/works\/ii-sotrudnik\//, '/');
  const d = document.createElement('div');
  d.style.cssText = 'background:#15171A;color:#fff;font:14px/1.3 system-ui,sans-serif;padding:6px 12px;text-align:center';
  const a = document.createElement('a');
  a.href = 'https://gad-production.ru' + put + location.search + location.hash;
  a.textContent = 'gad-production.ru';
  a.style.cssText = 'color:#FFD43B;font-weight:700';
  const w = document.querySelector('.intro .what');  // в надзаголовок — без сдвига первого экрана (кнопка над плашкой cookie)
  if (w) { a.style.color = 'inherit'; w.textContent = ''; w.append('Страница переехала на ', a); return; }
  d.append('Страница переехала на ', a);
  document.body.prepend(d);
})();

// 04.11: письмо со страницы несёт адрес страницы и метку — видно, откуда пришёл человек (Метрика видит только согласившихся с cookie)
(() => {
  const s = new URLSearchParams(location.search).get('src');
  const otkuda = 'Со страницы: ' + location.host + location.pathname + (s && /^[A-Za-z0-9_-]{1,59}$/.test(s) ? '?src=' + s : '');
  document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
    if (a.id === 'r-mail') return;  // письмо калькулятора собирает свой текст
    const h = a.getAttribute('href');
    const kon = encodeURIComponent('\r\n\r\n' + otkuda);
    a.href = h.includes('body=') ? h + kon : h + (h.includes('?') ? '&' : '?') + 'body=' + encodeURIComponent(otkuda);
  });
})();
