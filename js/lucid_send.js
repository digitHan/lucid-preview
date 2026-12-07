/* 루시드스페이스 문의 폼 전송 (2-8 디지트 사이트 send.js 방식을 따름, 2026-12-07)
   ENDPOINT 가 비어 있으면 시험 모드: 실제로 보내지 않고 1초 뒤 성공으로 처리한다.
   받는 메일과 Apps Script 주소는 본부가 정한 뒤 채운다(임시표시_목록.md). 첨부는 받지 않는다. */
(function(){
  const ENDPOINT = "";
  const t0 = Date.now();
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
    if (!j.ok) throw new Error("보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
    return j;
  }
  window.LucidSend = { send, isTest: !ENDPOINT };
})();
