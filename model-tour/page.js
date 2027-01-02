import { begin, prepare, warm, failed, stop } from './loader.js';
const C = window.MT, $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)], live = C.live.includes(location.hostname), T0 = Date.now(), phone = document.querySelector('meta[name=viewport]'), base = phone.content, NAMES = { court: '견본 중정 집' };

// the size shown on the page follows the tour files themselves, so new files need no other change
fetch(`./${C.tour}-splat-lite.json`).then(r => r.ok ? r.json() : null).then(j => { if (j?.parts) $('mb').textContent = Math.round(j.parts.reduce((a, b) => a + b) / 1e6 + 2.6); }).catch(() => {});
// ---- the tour opens over the page; its 3D part is fetched only when asked for
let app = null, isOpen = false, back = 0, quiet = null;
async function show(n) {
  if (!isOpen) { isOpen = true; back = scrollY; document.body.classList.add('open'); $('viewer').hidden = false; begin(n, NAMES[n]); phone.content = base + ',maximum-scale=1,user-scalable=no'; $('c').focus({ preventScroll: true }); }
  if (location.hash !== '#' + n) { quiet = '#' + n; location.hash = n; }
  try { const a = await (app ||= import('./app.js')); a.on.close = shut; a.on.go = show; if (isOpen) await a.openTour(n); } catch (e) { app = null; console.error(e); failed('투어를 받지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'); $('again').onclick = $('back2').onclick = shut; }
}
function shut() { if (!isOpen) return; isOpen = false; stop(); app?.then(a => a.closeTour()).catch(() => {}); $('viewer').hidden = true; document.body.classList.remove('open'); phone.content = base; if (NAMES[location.hash.slice(1)]) { quiet = ''; history.replaceState(null, '', location.pathname + location.search); } scrollTo({ top: back, behavior: 'instant' }); }
addEventListener('hashchange', () => { const h = location.hash; if (h === quiet) { quiet = null; return; } quiet = null; if (NAMES[h.slice(1)]) show(h.slice(1)); else if (isOpen) { shut(); if (h) document.querySelector(h)?.scrollIntoView(); } });
all('[data-tour]').forEach(b => { b.onclick = () => show(C.tour); for (const n of ['pointerenter', 'focus', 'touchstart']) b.addEventListener(n, () => warm(C.tour), { once: true, passive: true }); });
document.querySelector('.tosend').onclick = e => { e.preventDefault(); shut(); $('order').scrollIntoView(); };
if (NAMES[location.hash.slice(1)]) show(location.hash.slice(1));
(globalThis.requestIdleCallback || (f => setTimeout(f, 900)))(() => prepare());
// ---- the picture with a bar in the middle
const hero = $('hero'), bar = hero.querySelector('.bar'), [tl, tr] = hero.querySelectorAll('.tag'); let x = 46, held = false, touched = false;
const put = v => { x = Math.max(0, Math.min(100, v)); hero.style.setProperty('--x', x + '%'); bar.setAttribute('aria-valuenow', Math.round(x)); tl.classList.toggle('off', x < 28); tr.classList.toggle('off', x > 72); }, at = e => { const r = hero.getBoundingClientRect(); put((e.clientX - r.left) / r.width * 100); };
hero.addEventListener('pointerdown', e => { if (e.button) return; held = touched = true; hero.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') at(e); }); hero.addEventListener('pointermove', e => held && at(e)); for (const n of ['pointerup', 'pointercancel']) hero.addEventListener(n, () => held = false);
bar.addEventListener('keydown', e => { const d = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[e.key]; if (d) { e.preventDefault(); touched = true; put(x + d); } });
put(46); if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !location.hash) { const t0 = performance.now() + 600; put(94); const go = t => { if (touched) return; const k = Math.max(0, Math.min(1, (t - t0) / 1400)); put(94 - 48 * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
const solid = () => $('top').classList.toggle('solid', scrollY > hero.offsetHeight - 70); addEventListener('scroll', solid, { passive: true }); solid();
// ---- price: a room or a whole storey, kept in config.js. The customer picks one; the two lists (price part, order part) move together
const F = $('form'), el = F.elements, G = $('fform'), fl = G.elements, BANK = C.bank || {}, pay = $('pay');
// ?m2=84 comes from the free walk: it goes into the order mail as information and never changes the price
const walked = (q => /^\d{1,3}$/.test(q || '') ? +q : 0)(new URLSearchParams(location.search).get('m2'));
let size = null;
const fits = m => m <= C.most + C.slack ? C.list.find(s => s.m2 === C.most) : null, setSize = id => { size = C.list.find(s => s.id === id) || null; all('.sizes').forEach(b => b.classList.remove('bad')); all('.sizes input').forEach(r => r.checked = !!size && r.value === size.id); pay.textContent = size ? `${size.name} ${size.won} 주문하기` : '공간을 선택해 주십시오'; total(); };
const mode = () => el.mode.value, pick = v => { all('#modes input').find(r => r.value === v).checked = true; };
const asking = () => mode() === '결제 전 확인', total = () => { const shop = mode() === '리틀리 결제', big = asking() && (walked > C.most + C.slack || C.list.length > 1), WON = size ? size.won : ''; $('refundbox').hidden = asking(); $('sizebox').hidden = big; $('total').textContent = big ? '파일 확인 후 안내해 드립니다' : WON || '공간을 선택해 주십시오'; $('taxbox').hidden = mode() !== '계좌이체'; $('contact').hidden = shop; $('gonote').hidden = !shop; $('gonote').textContent = (size && C.list.length > 1 ? `리틀리에서도 ‘${size.option}’를 선택해 주십시오. ` : '') + '결제하신 뒤 이 페이지로 돌아와 파일을 보내 주십시오.' + (C.shop ? '' : ' 시험 화면이라 결제 페이지는 아직 열리지 않습니다.'); $('go').textContent = shop ? `리틀리에서 ${WON ? WON + ' ' : ''}결제하기` : mode() === '카드 결제' ? `${WON ? WON + ' ' : ''}결제하기` : '다음: 파일 보내기'; };
const needSize = where => { where.classList.add('bad'); where.scrollIntoView({ block: 'center' }); };
pay.onclick = () => { if (size) $('order').scrollIntoView(); else needSize(document.querySelector('#price .sizes')); };
all('.sizes input').forEach(r => r.onchange = () => setSize(r.value));
// ---- which ways to pay are really open (C.pay is worked out in facts.js)
const open = { littly: C.pay === 'littly', card: C.pay === 'toss', bank: !!BANK.on, ask: true }; all('#modes [data-mode]').forEach(l => l.hidden = !open[l.dataset.mode]); all('#modes label:not([hidden]) input')[0].checked = true;
$('ways').textContent = [...(open.littly ? ['카드, 카카오페이, 네이버페이(리틀리)'] : open.card ? ['카드', ...(C.easy || [])] : []), ...(open.bank ? ['계좌이체'] : [])].join(', ') || '파일 확인 후 안내해 드립니다'; $('intro').textContent = open.littly ? '결제는 리틀리에서 진행하고, 파일은 이 페이지에서 보내 주십시오.' : open.card ? '결제가 끝나면 파일을 보내는 화면이 열립니다.' : '파일을 보내 주시면 견적서를 보내 드립니다.'; $('already').hidden = !C.files && !open.card;
$('taxfaq').textContent = BANK.on ? '주문할 때 ‘계좌이체, 세금계산서’를 선택하고 사업자등록번호를 입력해 주십시오.' : '‘결제 전에 문의하기’를 선택해 먼저 문의해 주십시오. 견적서를 보내 드립니다.';
all('[name=mode]').forEach(r => r.onchange = total); $('askfirst').onclick = () => { pick('결제 전 확인'); total(); $('order').scrollIntoView(); }; $('askmail').href = 'mailto:' + C.mail; all('[name=tax]').forEach(r => r.onchange = () => $('taxrow').hidden = el.tax.value !== '발행'); if (walked) { const s = fits(walked); if (!s) pick('결제 전 확인'); $('fromwalk').textContent = `빠른투어에서 계산한 한 층 실내 면적은 약 ${walked}㎡입니다. ` + (s ? `전체를 제작하시려면 ‘${s.name}’${C.list.length > 1 ? ', 방 하나만 제작하시려면 ‘방 하나’' : ''}를 선택해 주십시오.` : `${C.most}㎡를 초과해 결제하시기 전에 먼저 문의해 주십시오.`); $('fromwalk').hidden = false; setSize(s && C.list.length === 1 ? s.id : null); } else setSize(C.list.length === 1 ? C.list[0].id : null);
// ---- small helpers
const way = () => { const h = fl.how.value, mail = h === '메일로 보내기', other = h === '다른 링크'; $('linkrow').hidden = mail; $('mailrow').hidden = !mail; $('driverow').hidden = mail || other; $('othernote').hidden = $('codeword').hidden = !other; $('linkname').textContent = other ? '파일 링크' : '구글 드라이브에서 복사한 파일 링크'; }; all('[name=how]').forEach(r => r.onchange = way); way();
all('[data-copy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(C.mail); b.textContent = '복사했습니다'; } catch { b.textContent = '길게 눌러 복사'; } setTimeout(() => b.textContent = '주소 복사', 1800); });
const say = (id, t, bad) => { $(id).textContent = t; $(id).className = bad ? 'warn' : 'dim'; }, isMail = s => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
const check = (form, id, list) => { form.querySelectorAll('.bad').forEach(n => n.classList.remove('bad')); const m = list.find(r => r[0]); if (!m) return true; const n = form.elements[m[1]]; n.closest('label').classList.add('bad'); n.focus(); say(id, m[2], true); return false; };
const KEY = 'mt-order', keep = o => { try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch { /* the order number is in the address as well */ } }, kept = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
const short = id => id.split('-').slice(0, 3).join('-');
// ---- step 1: the order
let order = null;
// an order that went to the shop is remembered on this phone for two weeks (amount only), so that a closed page loses nothing
const SHOP = 'mt-shop', later = o => { try { o ? localStorage.setItem(SHOP, JSON.stringify({ mode: o.mode, size: o.size, sum: o.sum, sale: o.sale, at: Date.now() })) : localStorage.removeItem(SHOP); } catch { /* private window: the link in the shop's message still opens the file step */ } };
const earlier = () => { try { const o = JSON.parse(localStorage.getItem(SHOP)); return o && Date.now() - o.at < 14 * 864e5 ? { mode: o.mode, size: o.size, sum: o.sum, sale: o.sale } : null; } catch { return null; } };
const showOrder = () => { try { sessionStorage.removeItem(KEY); } catch { /* nothing kept */ } $('send').hidden = true; $('order').hidden = false; $('order').scrollIntoView(); };
const go = o => { try { if (history.state?.mt !== 'file') history.pushState({ mt: 'file' }, ''); } catch { /* the page works without it */ } openFile(o); };   // the phone's back button returns to the order
addEventListener('popstate', () => { if (!$('send').hidden) showOrder(); else if (history.state?.mt === 'file' && order) openFile(order); });
const PAID = ['카드 결제', '리틀리 결제'];
// what was typed in the file step stays, also when the phone reloads this page
const DRAFT = 'mt-file', TYPED = ['order', 'name2', 'contact2', 'floor', 'note', 'link'];
const refill = () => { try { const d = JSON.parse(sessionStorage.getItem(DRAFT)) || {}; TYPED.forEach(n => { if (d[n] && !fl[n].value) fl[n].value = d[n]; }); } catch { /* nothing kept */ } };
G.addEventListener('input', () => { try { sessionStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(TYPED.map(n => [n, fl[n].value])))); } catch { /* the page itself still holds it */ } });
const isShop = () => order?.mode === '리틀리 결제', noNumber = () => isShop() && fl.noorder.checked, digits = s => s.replace(/\D/g, '');
const who2 = () => { const n = noNumber(); if (isShop()) { fl.order.closest('label').hidden = $('orderhint').hidden = n; } $('contactname').textContent = n ? '결제할 때 입력한 휴대폰 번호' : '투어 링크를 받을 휴대폰이나 메일'; };
fl.noorder.onchange = who2;
const openFile = o => {
  order = o; const shop = o.mode === '리틀리 결제', who = shop || (o.mode === '카드 결제' && !(o.name && o.no)); $('order').hidden = true; $('send').hidden = G.hidden = $('orderinfo').hidden = false; $('done').hidden = true; $('whobox').hidden = !who; fl.order.value = o.no || ''; fl.order.closest('label').hidden = !!o.no; fl.noorder.checked = false; $('norow').hidden = $('orderhint').hidden = !shop; $('ordername').textContent = shop ? '리틀리 주문번호 (숫자 16자리)' : '주문번호 (영수증에서 확인)'; fl.order.inputMode = shop ? 'numeric' : 'text'; refill(); who2(); $('back').hidden = !!o.no; $('agree2row').hidden = !!o.agreed; $('norefund2row').hidden = !!o.norefund || o.mode === '결제 전 확인'; $('shopagain').hidden = !shop || !C.shop; if (shop && C.shop) $('shoplink').href = C.shop;
  $('orderinfo').textContent = shop ? (o.sum ? `리틀리에서 ${o.size ? o.size + ' ' : ''}${o.sum} 결제를 마치셨으면 아래 내용을 입력하고 파일을 보내 주십시오.` : '결제할 때 입력한 이름과 파일을 보내 주십시오.') : o.mode === '카드 결제' ? (o.no ? `결제가 끝났습니다. 주문번호 ${short(o.no)}${o.sum ? `, ${o.sum}` : ''}` : '결제하신 주문번호와 파일을 보내 주십시오.') : o.mode === '계좌이체' ? '파일을 보내시면 주문이 접수됩니다. 견적서와 입금하실 계좌는 메일로 보내 드립니다.' : '파일을 확인한 뒤 제작 가능 여부와 날짜를 안내해 드립니다.'; $('send').scrollIntoView();
};
$('paidbefore').onclick = $('resume').firstElementChild.onclick = () => go(C.pay === 'toss' ? { mode: '카드 결제' } : earlier() || { mode: '리틀리 결제' });
{ const o = C.files && earlier(); $('resume').hidden = !o; if (o) $('resume').firstElementChild.textContent = `${o.sum} 결제하셨으면 파일 보내기`; }
$('back').onclick = () => { if (history.state?.mt === 'file') history.back(); else showOrder(); };
let toss, box;
const lib = () => toss ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://js.tosspayments.com/v2/standard'; s.onload = ok; s.onerror = () => { toss = null; no(new Error('sdk')); }; document.head.append(s); });
F.onsubmit = async e => {
  e.preventDefault(); if (C.onSale() !== C.sale) return location.reload(); // the sale ended while this page was open
  if (!size && !$('sizebox').hidden) { needSize($('sizebox').querySelector('.sizes')); return say('msg1', '제작할 공간을 선택해 주십시오.', true); }
  const shop = mode() === '리틀리 결제', v = k => el[k].value.trim(), tax = mode() === '계좌이체' && el.tax.value === '발행';
  if (!check(F, 'msg1', [[!shop && !v('name'), 'name', '이름을 입력해 주십시오.'], [!shop && !isMail(v('email')), 'email', '메일 주소를 확인해 주십시오.'], [!shop && v('tel').replace(/\D/g, '').length < 9, 'tel', '휴대폰 번호를 확인해 주십시오.'], [tax && v('biz').replace(/\D/g, '').length !== 10, 'biz', '사업자등록번호 열 자리를 확인해 주십시오.'], [tax && v('taxmail') && !isMail(v('taxmail')), 'taxmail', '계산서 받을 메일을 확인해 주십시오.'], [!el.agree.checked, 'agree', '약관과 개인정보 안내를 확인하고 동의해 주십시오.'], [!asking() && !el.norefund.checked, 'norefund', '취소와 환불 내용을 읽고 확인란을 선택해 주십시오.']])) return;
  if (shop) { const o = { mode: mode(), agreed: true, norefund: true, size: size.name, upto: size.m2, sum: size.won, sale: C.sale, walked }; keep(o); later(o); if (C.shop) { const t = window.open(C.shop, '_blank'); if (t) t.opener = null; } return go(o); }
  const o = { mode: mode(), agreed: true, norefund: !asking(), size: $('sizebox').hidden ? '' : size.name, upto: $('sizebox').hidden ? 0 : size.m2, sum: $('total').textContent, sale: C.sale, walked, name: v('name'), office: v('office'), email: v('email'), tel: v('tel'), ...(tax ? { biz: v('biz'), taxmail: v('taxmail') || v('email') } : {}) }; say('msg1', '');
  if (o.mode !== '카드 결제') return go(o);
  const b = $('go'); b.disabled = true; b.textContent = '결제창을 여는 중';
  try {
    const r = await fetch(C.api + '/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ size: size.id }) }), j = await r.json(); if (!r.ok) throw new Error(j.error || 'order');
    if (live && j.mode !== 'live') throw new Error('test key on the real site'); if (j.amount !== size.now) throw new Error('amount');
    await lib(); keep({ ...o, no: j.orderId }); await box?.destroy?.().catch(() => {});
    const w = TossPayments(j.clientKey).widgets({ customerKey: TossPayments.ANONYMOUS }); await w.setAmount({ currency: 'KRW', value: j.amount }); box = await w.renderPaymentWindow({ variantKey: { paymentMethod: C.variant || 'DEFAULT', agreement: 'AGREEMENT' } });
    box.on('paymentRequest', async () => { try { const at = new URL('.', location.href.split(/[?#]/)[0]).href; await w.requestPayment({ orderId: j.orderId, orderName: j.orderName, successUrl: at + 'paid.html', failUrl: at + 'unpaid.html', customerName: o.name, customerEmail: o.email, customerMobilePhone: o.tel.replace(/\D/g, '') }); } catch (x) { console.error(x); say('msg1', '결제를 마치지 못했습니다. 결제된 금액은 없습니다. 다시 눌러 주십시오.', true); } await box?.destroy?.().catch(() => {}); box = null; });
  } catch (x) { console.error(x); say('msg1', '결제창을 열지 못했습니다. 결제된 금액은 없습니다. 잠시 뒤 다시 누르시거나 ‘결제 전에 문의하기’로 보내 주십시오.', true); }
  b.disabled = false; total();
};
// ---- step 2: the file, through the same mail form that lucidspace.xyz uses
G.onsubmit = async e => {
  e.preventDefault(); const v = k => fl[k].value.trim(), how = fl.how.value, mail = how === '메일로 보내기', drive = how === '구글 드라이브로 공유', isDrive = /^https:\/\/(drive|docs)\.google\.com\/\S+/.test(v('link')), ask = !$('whobox').hidden, o = order || { mode: '결제 전 확인' }, shop = isShop(), none = noNumber();
  if (!check(G, 'msg2', [[ask && o.mode === '카드 결제' && !o.no && !v('order'), 'order', '영수증에 있는 주문번호를 입력해 주십시오.'], [shop && !none && digits(v('order')).length !== 16, 'order', '주문번호는 숫자 16자리입니다. 찾지 못하셨으면 아래 항목을 선택해 주십시오.'], [ask && !v('name2'), 'name2', '이름을 입력해 주십시오.'], [none && digits(v('contact2')).length < 9, 'contact2', '결제할 때 사용한 휴대폰 번호를 입력해 주십시오.'], [ask && !isMail(v('contact2')) && digits(v('contact2')).length < 9, 'contact2', '휴대폰 번호나 메일 주소를 확인해 주십시오.'], [ask && !o.agreed && !fl.agree2.checked, 'agree2', '개인정보 안내를 확인하고 동의해 주십시오.'], [!$('norefund2row').hidden && !fl.norefund2.checked, 'norefund2', '환불 내용을 읽고 확인란을 선택해 주십시오.'], [!v('floor') && o.size === '방 하나', 'floor', '제작할 방을 적어 주십시오. 예: 1층 거실'], [!mail && !/^https?:\/\/\S+\.\S+/.test(v('link')), 'link', '파일 링크를 붙여 넣어 주십시오. https:// 로 시작합니다.'], [drive && !isDrive, 'link', '구글 드라이브 링크가 아닙니다. 25MB 이하면 메일로 보내셔도 됩니다.']])) return;
  const d = new Date(), no = o.no || (shop && !none && digits(v('order'))) || (o.mode === '카드 결제' && v('order')) || 'MT' + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(1000 + crypto.getRandomValues(new Uint16Array(1))[0] % 9000), name = o.name || v('name2'), mailTo = o.email || (isMail(v('contact2')) ? v('contact2') : C.mail), b = $('osend'); b.disabled = true; b.textContent = '보내는 중';
  const subject = `[모델투어 ${PAID.includes(o.mode) ? '결제한 분 파일' : o.mode}] ${none ? '주문번호 없음 ' : ''}${short(no)} ${o.office || name}`;
  const fields = [[shop && !none ? '리틀리 주문번호' : '접수 번호', no], ['결제', o.mode + (o.mode === '카드 결제' ? ' (토스 상점관리자에서 주문번호와 금액 확인)' : shop ? (none ? ' (주문번호 없음. 리틀리 관리자에서 이름과 휴대폰으로 주문을 찾은 뒤 시작)' : ' (리틀리 관리자에서 주문번호와 금액을 확인한 뒤 시작)') : '')], ['이름', name], ['사무소', o.office], ['이메일', o.email], ['휴대폰', o.tel], [none ? '결제할 때 적은 휴대폰' : '연락처', ask ? v('contact2') : ''], ['사업자등록번호', o.biz], ['계산서 메일', o.taxmail], ['금액', !o.sum ? '' : /원$/.test(o.sum) ? `${o.sum} (${o.size ? o.size + (o.upto ? ` ${o.upto}㎡까지` : '') : '공간 확인 필요'}${o.sale ? ', 오픈 할인' : ''})` : '파일을 보고 알려 드림'], ['빠른투어에서 잰 면적', o.walked ? `약 ${o.walked}㎡ (한 층 전체)${o.upto && o.walked > o.upto + C.slack ? `. 주문한 크기 ${o.upto}㎡보다 큼. 만들 공간을 확인할 것` : !o.upto && o.walked > C.most + C.slack ? `. ${C.most}㎡가 넘음. 시작하기 전에 금액을 알려 드릴 것` : ''}` : ''], ['파일 종류', fl.kind.value], ['만들 공간', v('floor')], ['파일 보내는 방법', drive ? '구글 드라이브로 공유 (업무 Gmail에 공유됐는지 확인)' : mail ? '메일로 보내기 (업무 Gmail 받은편지함에서 확인, 25MB까지)' : isDrive ? '다른 링크 (구글 드라이브)' : '다른 링크 (사무실 PC에서 내려받아야 함, 7일 안에)'], ['파일 링크', mail ? '' : v('link')], ['링크 비밀번호', drive || mail ? '' : v('linkcode')], ['요청', v('note')], ['개인정보 동의', '동의함'], ['환불 조건', o.mode === '결제 전 확인' ? '결제 전이라 아직 묻지 않음' : '제작을 시작하면 환불되지 않는다는 점을 확인함']];
  const full = l => l.filter(f => String(f[1] || '').trim()); $('mailout').hidden = true;
  try {
    if (live) {
      const r = await fetch(C.send, { method: 'POST', signal: AbortSignal.timeout?.(40000), body: JSON.stringify({ form: 'lucid', subject, email: mailTo, name, fields: full([...fields, ...(window.LucidTrack?.fields?.() || [])]), files: [], hp: v('site'), elapsed: Date.now() - T0, page: location.href.split(/[?#]/)[0] }) }), j = await r.json().catch(() => ({})); if (!j.ok) throw new Error(j.err || 'send');
      window.fbq?.('track', 'Lead', { content_name: 'model_tour' }); window.gtag?.('event', 'generate_lead', { form: 'model_tour' });
    } else await new Promise(r => setTimeout(r, 500));
    $('no').textContent = short(no); $('dmail').hidden = !mail; $('next').textContent = (live ? '' : '시험 화면이라서 실제로 보내지는 않았습니다. ') + (mail ? `이제 아래 주소로 파일을 보내 주십시오. 메일 제목에 ${short(no)}를 적어 주십시오. ` : '') + (PAID.includes(o.mode) ? '파일을 확인한 뒤 렌더링 시안을 메일로 보내 드립니다. 진행해도 좋다고 답해 주시면 제작을 시작하고, 시작한 날부터 3일 후에 투어 링크를 보내 드립니다.' : '파일을 확인한 뒤 제작 가능 여부와 금액을 ' + (ask ? '입력하신 연락처로' : '메일로') + ' 안내해 드립니다.');
    if (o.mode === '계좌이체') { $('dbank').hidden = false; $('dsum').textContent = o.sum; }
    try { sessionStorage.removeItem(KEY); sessionStorage.removeItem(DRAFT); } catch { /* nothing kept */ } later(null); $('resume').hidden = true; $('orderinfo').hidden = $('shopagain').hidden = $('back').hidden = true; G.hidden = true; $('done').hidden = false; $('done').focus({ preventScroll: true }); $('done').scrollIntoView({ block: 'center' });
  } catch (x) { console.error(x); $('mailoutlink').href = `mailto:${C.mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(full(fields).map(f => f.join(': ')).join('\n'))}`; $('mailout').hidden = false; say('msg2', `보내지 못했습니다. 입력하신 내용은 그대로 남아 있습니다. 다시 눌러 주시거나 ${C.mail}으로 보내 주십시오.`, true); }
  b.disabled = false; b.textContent = '파일 보내기';
};
// back from paid.html with an order that the server has approved
const pq = new URLSearchParams(location.search).get('order') || ''; if (/^MT\d{6}-\d{3}-[a-z0-9]{8}-[a-z0-9]{16}$/.test(pq)) { const k = kept(), same = k && k.no === pq; openFile({ ...(same ? k : {}), mode: '카드 결제', no: pq }); }
// the phone may have reloaded this page while the shop was open
else if (kept()?.mode === '리틀리 결제') openFile(kept());
// the address to put in the shop's message after paying: model-tour/?file=1 opens the file step at once
else if (new URLSearchParams(location.search).get('file') && C.files) openFile(earlier() || { mode: '리틀리 결제' });
