// 문 열 때 여기만 고칩니다
window.MT = {
  tour: 'court',          // 견본 투어. 고친 파일이 오면 court-* 만 바꿔 넣으면 됨
  // 무료 빠른투어가 열리는 곳. 비어 있으면 무료 입구와 방법 안내가 통째로 숨고 유료 주문만 보임
  quick: 'quick/',
  // 건축노트에 올린 빠른투어 방법 글의 주소. 비어 있으면 링크가 보이지 않음. 예: 'https://digitart.kr/notes/...'
  howto: '',
  // 리틀리 상품 주소. 결제 버튼이 이리로 열림
  littly: 'https://litt.ly/digit/sale/ItCCMSb',
  // 2월 1일부터 쓸 정상 가격 상품의 주소. 할인 상품은 그때 닫힘. 비어 있으면 2월 1일부터는 결제 없이 문의만 받고, 이미 결제한 분은 그대로 파일을 보낼 수 있음
  littlyAfter: '',
  // 가격은 하나. 한 층, 실내 m2 ㎡까지 같은 금액이고 더 넓으면 문의. open 은 saleEnds 까지, after 는 그 뒤. 숫자를 고치면 모든 쪽의 글이 같이 바뀜(리틀리 상품의 금액과 꼭 같게). 광고에는 평을 쓰지 않고 ㎡로만 적음
  price: { open: 89000, after: 149000, m2: 165 },
  // 나중에 카드 결제를 켤 때만: 결제 서버 주소. 넣으면 리틀리 대신 이 페이지에서 바로 결제
  api: '',
  easy: [],               // 토스 심사 뒤 실제로 열린 간편결제만 적음. 예: ['카카오페이', '네이버페이']
  // 모든 쪽 맨 아래와 약관에 나오는 것. 여기만 채우면 모든 쪽에 같이 들어감. 비어 있으면 점선 빈칸으로 보임
  // address 는 사업자등록증 주소 그대로, tel 은 고객이 걸 수 있는 번호, from 은 문 여는 날
  biz: { address: '경기도 안양시 동안구 시민대로 252', tel: '010-9497-3290', from: '2027년 1월 1일' },
  // 오픈 할인 이벤트가 끝나는 때(한국 시간 1월 31일 밤 12시). 지나면 페이지가 저절로 정상 가격으로 바뀌고, 결제 버튼은 littlyAfter 로 열림
  saleEnds: '2027-02-01T00:00:00+09:00',
  // 계좌이체 칸. 꺼 둠(세금계산서를 손으로 끊어야 해서). 세금계산서가 필요한 사무소는 문의로 받아 견적서로 답함
  bank: { on: false },
  // 고객에게 보이는 메일(파일 받는 곳). 읽을 수 있는 업무 Gmail. 문의가 들어가는 아래 장치는 그대로 둠
  mail: 'dbxkrvk2@gmail.com',
  // 신청이 들어가는 곳: lucidspace.xyz 문의 양식과 같은 메일 장치. 실제 주소에서 열렸을 때만 보냄
  send: 'https://script.google.com/macros/s/AKfycbwClJo_qOFHx9ssLWh988nbTIzNIQZxhBsq0tsT95tQ4f_yzPVESOOyfFPIx5rp8g33yw/exec',
  live: ['lucidspace.xyz', 'www.lucidspace.xyz']
};
