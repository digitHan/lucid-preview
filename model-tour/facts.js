// 모든 쪽이 같이 쓰는 표시. 값은 config.js 한 곳에서만 고칩니다.
(function () {
  var C = window.MT, all = function (q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); }, real = C.live.indexOf(location.hostname) >= 0;
  C.onSale = function () { return Date.now() < Date.parse(C.saleEnds); }; C.sale = C.onSale();   // 할인은 이 시각에 저절로 끝남
  var won = C.money = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ',') + '원'; }, put = function (q, t) { all(q, function (e) { e.textContent = t; }); };
  C.sizes.forEach(function (s) { s.now = C.sale ? s.open : s.after; s.won = s.now ? won(s.now) : ''; });
  C.list = C.sizes.filter(function (s) { return s.now; });   // 지금 살 수 있는 크기. 2월 금액을 안 정한 크기는 2월 1일부터 빠짐
  var big = C.sizes[C.sizes.length - 1]; C.most = big.m2;
  C.sizes.forEach(function (s) { all('[data-row="' + s.id + '"]', function (e) { e.hidden = !s.now; }); put('[data-won="' + s.id + '"]', s.won); put('[data-won-open="' + s.id + '"]', won(s.open)); put('[data-won-after="' + s.id + '"]', s.after ? won(s.after) : ''); put('[data-size="' + s.id + '"]', s.m2 + '㎡'); });   // 가격과 넓이는 config.js 에서만
  all('[data-row]', function (e) { var id = e.getAttribute('data-row'); if (!C.sizes.some(function (s) { return s.id === id; })) e.hidden = true; });   // config.js 에서 지운 것은 모든 쪽에서 빠짐
  put('[data-low]', C.list[0].won); put('[data-from]', C.list[0].name + ' ' + C.list[0].won + (C.list.length > 1 ? '부터' : '')); put('[data-slack]', C.slack + '㎡');
  all('[data-steps]', function (e) { e.hidden = e.hidden || C.list.length < 2; });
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
