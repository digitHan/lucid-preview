/* 루시드스페이스 유입 기록과 전환 표시 (2026-12-12 외주 방)
   1) 광고 주소의 utm 값, fbclid 유무, 처음 들어온 쪽, 이전 사이트를 이 탭 안(sessionStorage)에만 적어 두고 문의 폼이 같이 보낸다.
   2) PIXEL_ID, GA_ID 가 비어 있으면 아무 외부 코드도 불러오지 않는다.
      12-12 디지트 지시로 켬. 개인정보 처리방침 09_개인정보처리방침.html 과 같이 배포. */
(function(){
  var PIXEL_ID = "1636847474217078";   /* 메타 데이터 세트 lucidspace-pixel (12-12 켬, 광고 계정 510519855684356 연결) */
  var GA_ID = "G-Q0EVKYQQN9";      /* GA4 속성 lucidspace.xyz, 스트림 lucidspace web (12-12 켬) */
  var KEY = "lucid_src";
  var KEYS = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term"];

  function read(){ try { return JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch(e){ return null; } }
  function save(o){ try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch(e){} }

  /* 처음 들어온 값만 남긴다. 단, 새 광고 주소(utm)로 다시 들어오면 그 값으로 바꾼다. */
  var q = new URLSearchParams(location.search), now = {}, has = false;
  KEYS.forEach(function(k){ var v = q.get(k); if (v){ now[k] = v.slice(0,100); has = true; } });
  if (q.get("fbclid")){ now.fbclid = "있음"; has = true; }
  var cur = read();
  if (!cur || has){
    now.landing = location.pathname.slice(0,120);
    var r = document.referrer;
    now.ref = (r && r.indexOf(location.host) < 0) ? r.split("?")[0].slice(0,150) : "";
    save(now);
  }

  if (PIXEL_ID){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID); fbq('track', 'PageView');
  }
  if (GA_ID){
    var g = document.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID; document.head.appendChild(g);
    window.dataLayer = window.dataLayer || []; window.gtag = function(){ dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("config", GA_ID);
  }

  /* 문의 폼에 붙일 [라벨, 값] 목록 */
  function fields(){
    var o = read() || {}, out = [];
    var src = [o.utm_source, o.utm_medium].filter(Boolean).join(" / ");
    if (src) out.push(["유입 매체", src]);
    if (o.utm_campaign) out.push(["유입 캠페인", o.utm_campaign]);
    if (o.utm_content) out.push(["유입 소재", o.utm_content]);
    if (o.utm_term) out.push(["유입 검색어", o.utm_term]);
    if (o.fbclid) out.push(["메타 광고 클릭", o.fbclid]);
    if (o.ref) out.push(["이전 사이트", o.ref]);
    if (o.landing) out.push(["처음 본 쪽", decodeURIComponent(o.landing)]);
    return out;
  }
  /* 문의 완료 때 한 번 */
  function lead(){
    var o = read() || {};
    if (window.fbq) fbq("track", "Lead", { content_name: "lucid_inquiry" });
    if (window.gtag) gtag("event", "generate_lead", { campaign: o.utm_campaign || "" });
  }
  /* 회사소개서 받기 버튼 (data-brochure = 놓인 자리) */
  document.addEventListener("click", function(e){
    var a = e.target.closest ? e.target.closest("a[data-brochure]") : null;
    if (!a) return;
    var o = read() || {};
    if (window.gtag) gtag("event", "brochure_download", { placement: a.getAttribute("data-brochure"), file_name: "lucidspace_brochure.pdf", campaign: o.utm_campaign || "" });
    if (window.fbq) fbq("trackCustom", "BrochureDownload", { placement: a.getAttribute("data-brochure") });
  });
  window.LucidTrack = { fields: fields, lead: lead };
})();
