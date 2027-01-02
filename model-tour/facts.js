// 모든 쪽이 같이 쓰는 표시. 값은 config.js 한 곳에서만 고칩니다.
(function () {
  var C = window.MT, all = function (q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); }, real = C.live.indexOf(location.hostname) >= 0;
  C.onSale = function () { return Date.now() < Date.parse(C.saleEnds); }; C.sale = C.onSale();   // 할인은 이 시각에 저절로 끝남
  var P = C.price, won = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ',') + '원'; }; C.now = C.sale ? P.open : P.after; C.won = won(C.now);
  [['won', C.won], ['won-open', won(P.open)], ['won-after', won(P.after)], ['size', P.m2 + '㎡']].forEach(function (r) { all('[data-' + r[0] + ']', function (e) { e.textContent = r[1]; }); });   // 가격과 넓이는 config.js 에서만
  C.shop = C.sale ? C.littly : C.littlyAfter;   // 지금 열려 있는 리틀리 상품
  C.pay = C.api ? 'toss' : C.shop || !real ? 'littly' : 'none';   // 실제 사이트에서 주소가 비어 있으면 결제 칸은 나오지 않음
  C.files = !C.api && !!(C.shop || C.littly || C.littlyAfter || !real);   // 리틀리에서 결제한 분의 파일은 상품이 닫힌 뒤에도 받음
  all('.addr', function (e) { e.textContent = C.mail; });
  all('[data-open]', function (e) { e.hidden = !C.sale; }); all('[data-regular]', function (e) { e.hidden = C.sale; });
  all('[data-quick]', function (e) { e.hidden = !C.quick; }); all('[data-quicklink]', function (e) { if (C.quick) e.href = C.quick; });
  var note = C.quick && /^https:\/\//.test(C.howto || '') ? C.howto : ''; all('[data-howto]', function (e) { e.hidden = !note; if (note) e.href = note; });
  all('[data-pay]', function (e) { e.hidden = e.getAttribute('data-pay').split(' ').indexOf(C.pay) < 0; });
  all('[data-biz]', function (e) { var v = (C.biz || {})[e.getAttribute('data-biz')]; if (v) { e.textContent = v; e.classList.remove('todo'); } });
})();
