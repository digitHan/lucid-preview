/* 기능 칸 장면 전환 (2026-12-12 외주 방). 화면에 보일 때만 다음 장면으로 넘긴다. 영상 파일 없음.
   data-hold="2600,4200" 처럼 장면마다 머무는 시간(ms)을 줄 수 있다. 없으면 2600. */
(function(){
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-dz]').forEach(function(box, n){
    var imgs = box.querySelectorAll('img'), i = 0, t = null, on = false;
    if (imgs.length < 2) return;
    var hold = (box.getAttribute('data-hold') || '').split(',').map(Number).filter(Boolean);
    function ms(k){ return hold[k] || hold[0] || 2600; }
    function step(){ imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); t = setTimeout(step, ms(i)); }
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting){ if (!on){ on = true; t = setTimeout(step, 900 + n * 700); } }
        else { on = false; clearTimeout(t); t = null; }
      });
    }, { threshold: 0.4 }).observe(box);
  });
})();
