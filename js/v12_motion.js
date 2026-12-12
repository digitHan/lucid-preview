/* 기능 칸 장면 디졸브 (2026-12-12 외주 방). 화면에 보일 때만 2.6초마다 다음 장면으로 넘긴다. 영상 파일 없음. */
(function(){
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-dz]').forEach(function(box, n){
    var imgs = box.querySelectorAll('img'), i = 0, t = null, w = null;
    if (imgs.length < 2) return;
    function step(){ imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); }
    function go(){ if (!t) t = setInterval(step, 2600); }
    function stop(){ clearTimeout(w); w = null; clearInterval(t); t = null; }
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting){ if (!t && !w) w = setTimeout(function(){ w = null; step(); go(); }, 900 + n * 700); }
        else stop();
      });
    }, { threshold: 0.4 }).observe(box);
  });
})();
