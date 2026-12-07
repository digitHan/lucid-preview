/* 루시드스페이스 문의 폼 전송 (2-8 디지트 사이트 send.js 방식을 따름, 2026-12-07)
   보내는 곳: 2-8 디지트 사이트와 같은 Apps Script 메일 장치(12-08 본부 지시, 디지트 승인 "디지트 사이트와 같게").
   주소는 D:/00_총괄/기획/02_디지트사이트_리뉴얼/19_배포본/js/send.js 6번째 줄에서 그대로 복사함. 첨부는 받지 않는다.
   ENDPOINT 를 비우면 시험 모드: 실제로 보내지 않고 {ok, test} 를 돌려준다(문의 쪽이 '보내지 않았다'고 안내). */
(function(){
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbwClJo_qOFHx9ssLWh988nbTIzNIQZxhBsq0tsT95tQ4f_yzPVESOOyfFPIx5rp8g33yw/exec";
  const t0 = Date.now();
  const MSG = {
    too_fast: "조금 천천히 다시 눌러 주세요.",
    email: "이메일 주소를 다시 확인해 주세요.",
    limit: "오늘 보낼 수 있는 횟수를 넘었습니다. 메일로 직접 연락 주세요."
  };
  /* opts = { form, subject, email, name, fields:[[라벨, 값], ...], hp:"(숨은 칸 값)" } */
  async function send(opts){
    const body = {
      form: opts.form, subject: opts.subject, email: opts.email || "", name: opts.name || "",
      fields: (opts.fields || []).filter(([k, v]) => v !== undefined && v !== null && String(v).trim() !== ""),
      files: [], hp: opts.hp || "", elapsed: Date.now() - t0, page: location.href
    };
    if (!ENDPOINT){
      console.info("[시험 모드] 실제로 보내지 않음", body);
      await new Promise(r => setTimeout(r, 900));
      return { ok: true, test: true };
    }
    const res = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify(body) });
    let j = {};
    try { j = await res.json(); } catch(e) {}
    if (!j.ok) throw new Error(MSG[j.err] || "보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
    return j;
  }
  window.LucidSend = { send, isTest: !ENDPOINT };
})();
