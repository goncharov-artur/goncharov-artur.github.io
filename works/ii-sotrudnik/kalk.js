// Калькулятор «соберите свою коробку». Модули, цены и связи живут в разметке страницы, здесь только счёт:
// data-price — цена ₽ (нет — «цена после разбора»); data-days + data-grp — срок: в группе берётся наибольший, группы складываются;
// data-req — без чего модуль не ставится (включается сам, а пока нужен — не снимается; включённый сам снимается сам,
// когда его больше никто не требует, если человек не отмечал его руками); data-in — в цене какого модуля этот уже есть;
// data-why — подпись «почему включили»;
// data-vhod — как назвать модуль в строке «в цене …». Без JS страница показывает тот же список с ценами.
(() => {
  const box = document.querySelector('.kalk'); if (!box) return;
  const rows = [...box.querySelectorAll('[data-id]')];
  const by = Object.fromEntries(rows.map(r => [r.dataset.id, r]));
  const cb = r => r.querySelector('input');
  const ids = s => (s || '').split(/\s+/).filter(id => by[id]);
  const name = r => r.querySelector('.kalk-t').textContent.trim();
  const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' ₽';
  const dni = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'рабочий день'
    : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'рабочих дня' : 'рабочих дней');
  const $ = s => box.querySelector(s);
  const go = $('.kalk-go'), mail = $('.kalk-mail'), sum = $('.kalk-sum');
  const src = new URLSearchParams(location.search).get('src');
  const page = location.host + location.pathname + (src && /^[A-Za-z0-9_-]{1,59}$/.test(src) ? '?src=' + src : '');
  rows.forEach(r => { const p = r.querySelector('.kalk-p'); p.dataset.html = p.innerHTML; p.dataset.cls = p.className; });
  let state = {nabor: '', summa: 0};
  const auto = new Set();   // включены сами, не руками

  function say(r, head, text) {
    const p = document.createElement('p'); p.className = 'kalk-why';
    const b = document.createElement('b'); b.textContent = head;
    p.append(b, ' ' + text); r.append(p);
  }

  // включить всё, без чего модуль не ставится, по цепочке; подпись «почему» — у включённого
  const need = (x, tell) => ids(x.dataset.req).forEach(id => {
    const y = by[id]; if (cb(y).checked) return;
    cb(y).checked = true; auto.add(id); if (tell) say(y, 'Включили сами:', x.dataset.why); need(y, tell);
  });
  const needed = id => rows.some(y => cb(y).checked && ids(y.dataset.req).includes(id));
  // снять включённые сами, которые больше никому не нужны, по цепочке (Возвраты → 1С → сборка → принтер)
  const release = () => {
    const off = [];
    for (let id = [...auto].find(i => !needed(i)); id; id = [...auto].find(i => !needed(i))) {
      auto.delete(id); if (cb(by[id]).checked) { cb(by[id]).checked = false; off.push('«' + name(by[id]) + '»'); }
    }
    return off;
  };
  // пояснение под строкой не должно прятаться под липким итогом или ниже него за краем экрана (телефон): докрутить, чтобы стояло над ним
  const reveal = () => {
    const s = sum.getBoundingClientRect();
    const d = Math.max(0, ...[...box.querySelectorAll('.kalk-why')].map(p => p.getBoundingClientRect())
      .filter(p => p.left < s.right && p.right > s.left && p.bottom > s.top - 8).map(p => p.bottom - s.top + 16));
    if (d) window.scrollBy(0, d);   // плавно, как задано на странице (без плавности при reduced-motion)
  };

  box.addEventListener('change', e => {
    const r = e.target.closest('[data-id]'); if (!r) return;
    box.querySelectorAll('.kalk-why').forEach(x => x.remove());
    if (cb(r).checked) { auto.delete(r.dataset.id); need(r, true); }
    else {
      // модуль нужен другому отмеченному — не снимается, как в самой программе
      const kto = rows.filter(y => cb(y).checked && ids(y.dataset.req).includes(r.dataset.id)).map(name);
      if (kto.length) { cb(r).checked = true; say(r, 'Не снимается:', 'нужен для «' + kto.join('», «') + '». Сначала снимите там.'); }
      else {
        auto.delete(r.dataset.id);
        const off = release();
        if (off.length) say(r, 'Сняли сами:', off.join(', ') + ' — включали только для него.');
      }
    }
    update(); reveal();
  });

  function update() {
    const sel = rows.filter(r => cb(r).checked);
    let summa = 0; const posle = [], grp = {}, lines = [];
    rows.forEach(r => {
      const p = r.querySelector('.kalk-p');
      const host = ids(r.dataset.in).map(id => by[id]).find(y => cb(y).checked);
      if (host) { p.textContent = 'в цене ' + (host.dataset.vhod || name(host)); p.className = 'kalk-p r'; }
      else { p.innerHTML = p.dataset.html; p.className = p.dataset.cls; }
      if (!cb(r).checked) return;
      let cena;
      if (host) cena = p.textContent;
      else if (r.dataset.price) { summa += +r.dataset.price; cena = rub(+r.dataset.price); }
      else { posle.push(name(r)); cena = 'цена после разбора'; }
      if (r.dataset.days || r.dataset.grp) { const g = r.dataset.grp || r.dataset.id; grp[g] = Math.max(grp[g] || 0, +(r.dataset.days || 0)); }
      lines.push('— ' + name(r) + ': ' + cena);
    });
    const days = Object.values(grp).reduce((a, b) => a + b, 0);
    const cena = (posle.length ? 'от ' : '') + rub(summa);   // «от» — только если в наборе есть цена после разбора
    const [t1, t2] = !sel.length ? ['Ничего не выбрано', 'Отметьте модули — цена и срок посчитаются здесь']
      : [summa ? cena : 'Цена после разбора', days ? 'срок ' + dni(days) : 'срок назовём после разбора'];
    $('.kalk-rub').textContent = t1; $('.kalk-srok').textContent = t2;
    const note = $('.kalk-note');
    note.hidden = !(summa && posle.length);
    note.textContent = 'Плюс после разбора: ' + posle.join(', ') + '.';
    const itog = summa ? cena + ', срок ' + dni(days) + (posle.length ? '; после разбора: ' + posle.join(', ') : '') : 'цена после разбора' + (days ? ', срок ' + dni(days) : '');
    const msg = sel.length ? ['Хочу такой набор:', ...lines, '', 'Итого: ' + itog + '.', '', 'Со страницы: ' + page]
      : ['Хочу собрать набор, подскажите, с чего начать.', '', 'Со страницы: ' + page];
    if (src && /^[A-Za-z0-9_-]{1,59}$/.test(src)) msg.unshift('Пишу с сайта (код ' + src + ').');   // код источника (metka.js кладёт его в ?src) — svodka.py
    go.href = 'https://t.me/gonartur?text=' + encodeURIComponent(msg.join('\n'));
    mail.href = 'mailto:artur@gad-production.ru?subject=' + encodeURIComponent('Набор: ' + (summa ? cena : 'после разбора'))
      + '&body=' + encodeURIComponent(msg.join('\r\n'));
    state = {nabor: sel.map(r => r.dataset.id).join(','), summa};
  }

  // цели Метрики: ym есть только у тех, кто согласился на cookie
  const goal = g => () => { if (typeof window.ym === 'function') window.ym(114021303, 'reachGoal', g, state); };
  go.addEventListener('click', goal('kalk_tg'));
  mail.addEventListener('click', goal('kalk_mail'));

  // итог липнет к низу блока; пока видна плашка cookie — над ней, а не под ней
  const ck = document.getElementById('gad-ck');
  const lift = () => box.style.setProperty('--kalk-b', ck && !ck.hidden ? ck.offsetHeight + 16 + 'px' : '8px');
  if (ck) new MutationObserver(lift).observe(ck, {attributes: true, attributeFilter: ['hidden']});
  addEventListener('resize', lift);
  lift();

  box.classList.add('on'); sum.hidden = false;
  rows.filter(r => cb(r).checked).forEach(r => need(r, false));
  update();
})();
