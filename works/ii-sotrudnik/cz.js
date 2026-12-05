// Страницы «1С и Честный знак»: Метрика 114021303 только после согласия на cookie (152-ФЗ), как на elektrika/.
// Цели: клик по ссылке с data-goal → ym reachGoal, если человек согласился и счётчик загружен.
(function(){
  var K = 'gad_ck', ID = 114021303, v = null;
  try { v = localStorage.getItem(K); } catch (e) {}
  function ymLoad(){
    (function(m,e,t,r,i,k,a){
      m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
      m[i].l=1*new Date();
      for (var j = 0; j < document.scripts.length; j++) { if (document.scripts[j].src === r) { return; } }
      k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=' + ID, 'ym');
    ym(ID, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
  }
  function goal(name){
    var ok = null;
    try { ok = localStorage.getItem(K); } catch (e) {}
    if (ok === '1' && typeof window.ym === 'function') ym(ID, 'reachGoal', name);
  }
  document.addEventListener('click', function(ev){
    var a = ev.target.closest && ev.target.closest('[data-goal]');
    if (a) goal(a.getAttribute('data-goal'));
  });
  if (v === '1') { ymLoad(); return; }
  if (v === '0') return;
  function show(){
    var b = document.getElementById('gad-ck'); if (!b) return;
    b.hidden = false;
    b.addEventListener('click', function(ev){
      var a = ev.target.getAttribute && ev.target.getAttribute('data-ck'); if (a === null) return;
      try { localStorage.setItem(K, a); } catch (e) {}
      b.hidden = true; if (a === '1') ymLoad();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
})();
