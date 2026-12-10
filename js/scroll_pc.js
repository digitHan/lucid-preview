/* 12-10 v10 점구름 판(scroll3d.js 에서 갈라 나옴). 스크롤 재생 첫 화면. 휠, 터치 스크롤 위치에 따라 실제 스캔 프레임을 캔버스에 그림.
   프레임은 띄엄띄엄 먼저 받고(16, 8, 4, 2, 1 간격) 아직 없는 장은 가장 가까운 받은 장으로 그림. 움직임 줄이기면 아무것도 안 함 */
(function(){
var sx=document.querySelector('.sx');if(!sx)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var cv=sx.querySelector('canvas'),ctx=cv.getContext('2d');if(!ctx){sx.classList.add('nojs3d');return}
var N=+sx.dataset.n,base=sx.dataset.src,small=(innerWidth*Math.min(devicePixelRatio||1,2))<1100||(navigator.connection&&navigator.connection.saveData);
var dir=base+(small?'m/':'d/'),imgs=new Array(N),ok=new Array(N);
var sa=sx.querySelector('.sa'),sd=sx.querySelector('.sd'),lis=sd.querySelectorAll('li'),nums=sx.querySelectorAll('.gauge b[data-to]'),gb=sx.querySelector('.gb b'),gp=sx.querySelector('.gp'),gl=sx.querySelector('.gl'),lastPct=-1,lastDone=-1;
var SPAN=0.7; /* 스크롤 0~70% 에서 모델이 만들어지고, 그 뒤 3단계 */
function nm(i){return dir+('00'+i).slice(-3)+'.webp'}
function load(i){if(imgs[i])return Promise.resolve();var im=new Image();imgs[i]=im;im.decoding='async';im.src=nm(i);
  return (im.decode?im.decode():new Promise(function(r,j){im.onload=r;im.onerror=j})).then(function(){ok[i]=1;dirty=1},function(){})}
var order=[];[16,8,4,2,1].forEach(function(s){for(var i=0;i<N;i+=s)if(order.indexOf(i)<0)order.push(i)});if(order.indexOf(N-1)<0)order.splice(1,0,N-1);
var q=order.slice(1);function pump(){var k=q.shift();if(k===undefined)return;load(k).then(pump)}
load(0).then(function(){size();draw(0);sx.classList.add('go');for(var c=0;c<4;c++)pump()});
setTimeout(function(){if(!ok[0])sx.classList.add('nojs3d')},6000);
var W=0,H=0,dpr=1;
function size(){dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);dirty=1}
addEventListener('resize',size);
function near(f){var i=Math.round(f);if(ok[i])return i;for(var d=1;d<N;d++){if(ok[i-d])return i-d;if(ok[i+d])return i+d}return -1}
var cur=0,tgt=0,p=0,qq=0,dirty=1;
function prog(){var r=sx.getBoundingClientRect(),h=r.height-innerHeight;return h>0?Math.min(1,Math.max(0,-r.top/h)):0}
function draw(f){var i=near(f);if(i<0)return;var im=imgs[i],iw=im.naturalWidth,ih=im.naturalHeight;
  var port=W/H<1,s,cx,cy;
  if(port){s=(W*1.95)/iw;cx=W*.5;cy=H*.43}else{s=Math.max(H/ih*0.9,W/iw*0.8)*.84;s*=.85+.15*Math.min(1,qq*2.5);cx=W*(.80-.10*Math.min(1,qq*2));cy=H*.55}
  s*=1+0.02*qq;
  var dw=iw*s,dh=ih*s;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0b0b0b';ctx.fillRect(0,0,W,H);
  ctx.imageSmoothingQuality='high';ctx.drawImage(im,cx-dw/2,cy-dh/2,dw,dh)}
function fmt(v){return Math.round(v).toLocaleString('en-US')}
function tick(){p=prog();qq=Math.min(1,p/SPAN);tgt=qq*(N-1);cur+=(tgt-cur)*0.2;if(Math.abs(tgt-cur)<0.02)cur=tgt;
  if(dirty||Math.abs(tgt-cur)>0.001){draw(cur);dirty=0}
  sa.classList.toggle('off',p>0.14);
  var pct=Math.round(qq*100);
  if(pct!==lastPct){lastPct=pct;gp.textContent=pct+'%';gb.style.transform='scaleX('+qq.toFixed(4)+')';
    var e=Math.min(1,qq/0.85);e=1-Math.pow(1-e,3);for(var k=0;k<nums.length;k++)nums[k].textContent=fmt(+nums[k].dataset.to*e);
  }
  var done=qq>=0.995;if((done?1:0)!==lastDone){lastDone=done?1:0;gl.textContent=done?'3D 모델 완성':'3D 모델 만드는 중';sx.classList.toggle('done',done)}
  sd.classList.toggle('on',p>=SPAN+0.02);
  for(var m=0;m<lis.length;m++)lis[m].classList.toggle('on',p>=SPAN+0.04+m*0.075);
  if(vis)requestAnimationFrame(tick);else run=0}
var vis=1,run=0;function go(){if(!run){run=1;requestAnimationFrame(tick)}}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;sx.classList.toggle('off',!vis);if(vis)go()}).observe(sx);
go();
})();
