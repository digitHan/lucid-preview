// 공사 전후 360 비교 부품 (Photo Sphere Viewer 5.15.1, MIT)
// 쓰는 법: import { mountCompare360 } from './compare360.js'; mountCompare360(요소, { before: '...jpg', after: '...jpg' });
import { Viewer } from '@photo-sphere-viewer/core';

export function mountCompare360(host, opt) {
  const o = Object.assign({ labels: ['공사 전', '공사 후'], start: 50, zoom: 30, pitchLimit: 35, small: null, smallWidth: 768, hint: '끌어서 둘러보기 · 가운데 선을 좌우로 끌면 공사 전후가 바뀝니다' }, opt);
  host.classList.add('c360');
  host.tabIndex = 0;
  host.setAttribute('aria-label', '공사 전후 360 비교. 방향키로 둘러보고, 가운데 선에서 방향키로 비교선을 움직입니다.');
  host.innerHTML = '<div class="c360-layer c360-after"></div><div class="c360-layer c360-before"></div>' +
    '<div class="c360-handle" tabindex="0" role="slider" aria-label="공사 전후 비교선" aria-valuemin="0" aria-valuemax="100"><div class="c360-knob">&#8596;</div></div>' +
    '<div class="c360-tag c360-tag-before"></div><div class="c360-tag c360-tag-after"></div>' +
    '<div class="c360-hint"></div><div class="c360-err"></div>';
  const q = s => host.querySelector(s);
  q('.c360-tag-before').textContent = o.labels[0];
  q('.c360-tag-after').textContent = o.labels[1];
  q('.c360-hint').textContent = o.hint;
  // 폭이 좁으면 작은 사진(기본: 이름_2048.jpg)을 씁니다.
  const narrow = window.matchMedia('(max-width: ' + (o.smallWidth - 1) + 'px)').matches;
  const pick = src => narrow ? ((o.small && o.small[src]) || src.replace(/\.jpg$/i, '_2048.jpg')) : src;
  o.before = pick(o.before); o.after = pick(o.after);
  const cfg = src => ({ panorama: src, defaultYaw: 0, defaultPitch: 0, defaultZoomLvl: o.zoom, navbar: false, keyboard: false, mousewheelCtrlKey: false });
  let after, before;
  try {
    after = new Viewer({ container: q('.c360-after'), ...cfg(o.after) });
    before = new Viewer({ container: q('.c360-before'), ...cfg(o.before) });
  } catch (e) { const d = q('.c360-err'); d.style.display = 'block'; d.textContent = '뷰어를 열지 못했습니다: ' + e.message; return null; }

  let lock = false;
  const lim = o.pitchLimit * Math.PI / 180;   // 위아래 각도 제한(0 이면 제한 없음), 좌우는 360도
  const sync = (a, b) => a.addEventListener('position-updated', e => {
    if (lock) return; lock = true;
    let pitch = e.position.pitch;
    if (lim && Math.abs(pitch) > lim) { pitch = Math.sign(pitch) * lim; a.rotate({ yaw: e.position.yaw, pitch }); }
    b.rotate({ yaw: e.position.yaw, pitch }); lock = false;
  });
  const zsync = (a, b) => a.addEventListener('zoom-updated', e => b.zoom(e.zoomLevel));
  sync(after, before); sync(before, after); zsync(after, before); zsync(before, after);

  const handle = q('.c360-handle');
  let cut = 50, dragging = false;
  let introOn = false;
  const used = () => { if (introOn) { introOn = false; setCut(o.start); } host.classList.add('c360-used'); };
  const setCut = v => { cut = Math.max(0, Math.min(100, v)); host.style.setProperty('--c360-cut', cut + '%'); handle.setAttribute('aria-valuenow', Math.round(cut)); };
  const motionOk = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  setCut(o.intro && motionOk ? 100 : o.start);

  // 처음 한 번: 공사 전 전체 화면 > 비교선이 왼쪽 끝까지 쓸며 공사 후로 바뀜 > 가운데로 돌아와 멈춤. 손대면 바로 멈춘다.
  if (o.intro && motionOk && 'IntersectionObserver' in window) {
    const ready = v => new Promise(r => (v.state && v.state.ready) ? r() : v.addEventListener('ready', r, { once: true }));
    const seen = new Promise(r => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); r(); } }, { threshold: 0.55 }); io.observe(host); });
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const tween = (a, b, ms) => new Promise(r => { const t0 = performance.now(); const f = now => { if (!introOn) return r(); const k = Math.min(1, (now - t0) / ms); setCut(a + (b - a) * ease(k)); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
    const wait = ms => new Promise(r => setTimeout(r, ms));
    introOn = true;
    Promise.all([ready(before), ready(after), seen]).then(async () => {
      if (!introOn) return;
      await wait(700); if (!introOn) return;
      await tween(100, 0, 1600); if (!introOn) return;
      await wait(500); if (!introOn) return;
      await tween(0, o.start, 1100);
      introOn = false;
    });
  }

  const near = e => { const r = host.getBoundingClientRect(); return Math.abs(e.clientX - (r.left + r.width * cut / 100)) < 24; };
  host.addEventListener('pointerdown', e => { used(); if (near(e)) { dragging = true; e.stopPropagation(); e.preventDefault(); host.setPointerCapture(e.pointerId); handle.focus({ preventScroll: true }); } }, true);
  host.addEventListener('pointermove', e => { if (dragging) { e.stopPropagation(); const r = host.getBoundingClientRect(); setCut((e.clientX - r.left) / r.width * 100); } }, true);
  const end = e => { if (dragging) { dragging = false; e.stopPropagation(); } };
  host.addEventListener('pointerup', end, true); host.addEventListener('pointercancel', end, true);

  // 키보드: 가운데 선에 초점이 있으면 비교선 이동, 그 밖에서는 화면 회전과 확대
  host.addEventListener('keydown', e => {
    const k = e.key; used();
    if (document.activeElement === handle) {
      const step = e.shiftKey ? 10 : 2;
      if (k === 'ArrowLeft') { setCut(cut - step); e.preventDefault(); }
      else if (k === 'ArrowRight') { setCut(cut + step); e.preventDefault(); }
      else if (k === 'Home') { setCut(0); e.preventDefault(); }
      else if (k === 'End') { setCut(100); e.preventDefault(); }
      return;
    }
    const p = after.getPosition(), d = 0.12;
    if (k === 'ArrowLeft') after.rotate({ yaw: p.yaw - d, pitch: p.pitch });
    else if (k === 'ArrowRight') after.rotate({ yaw: p.yaw + d, pitch: p.pitch });
    else if (k === 'ArrowUp') after.rotate({ yaw: p.yaw, pitch: p.pitch + d });
    else if (k === 'ArrowDown') after.rotate({ yaw: p.yaw, pitch: p.pitch - d });
    else if (k === '+' || k === '=') after.zoomIn();
    else if (k === '-') after.zoomOut();
    else return;
    e.preventDefault();
  });
  return { setCut, getCut: () => cut, viewers: { before, after }, destroy() { before.destroy(); after.destroy(); host.innerHTML = ''; } };
}
