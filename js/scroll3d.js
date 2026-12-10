/* 12-10 스크롤 재생 첫 화면. 휠, 터치 스크롤 위치에 따라 실제 스캔 프레임을 캔버스에 그림.
   프레임은 띄엄띄엄 먼저 받고(16, 8, 4, 2, 1 간격) 아직 없는 장은 가장 가까운 받은 장으로 그림. 움직임 줄이기면 아무것도 안 함 */
(function(){
var sx=document.querySelector('.sx');if(!sx)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var cv=sx.querySelector('canvas'),ctx=cv.getContext('2d');if(!ctx){sx.classList.add('nojs3d');return}
var N=+sx.dataset.n,base=sx.dataset.src,small=(innerWidth*Math.min(devicePixelRatio||1,2))<1100||(navigator.connection&&navigator.connection.saveData);
var dir=base+(small?'m/':'d/'),imgs=new Array(N),ok=new Array(N);
var sa=sx.querySelector('.sa'),sb=sx.querySelector('.sb'),sc=sx.querySelector('.sc'),hint=sx.querySelector('.hint'),bar=sx.querySelector('.bar');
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
var cur=0,tgt=0,p=0,dirty=1;
function prog(){var r=sx.getBoundingClientRect(),h=r.height-innerHeight;return h>0?Math.min(1,Math.max(0,-r.top/h)):0}
function draw(f){var i=near(f);if(i<0)return;var im=imgs[i],iw=im.naturalWidth,ih=im.naturalHeight;
  var port=W/H<1,s,cx,cy;
  if(port){s=(W*1.95)/iw;cx=W*.5;cy=H*.36}else{s=Math.max(H/ih*0.9,W/iw*0.8);s*=.85+.15*Math.min(1,p*2.5);cx=W*(.78-.14*Math.min(1,p*2));cy=H*.5}
  s*=1+0.02*p;
  var dw=iw*s,dh=ih*s;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0b0b0b';ctx.fillRect(0,0,W,H);
  ctx.imageSmoothingQuality='high';ctx.drawImage(im,cx-dw/2,cy-dh/2,dw,dh)}
function stage(el,a,b){var on=p>=a&&p<b;el.classList.toggle('on',on)}
function tick(){p=prog();tgt=p*(N-1);cur+=(tgt-cur)*0.2;if(Math.abs(tgt-cur)<0.02)cur=tgt;
  if(dirty||Math.abs(tgt-cur)>0.001){draw(cur);dirty=0}
  sa.classList.toggle('off',p>0.16);stage(sb,0.34,0.62);stage(sc,0.74,1.01);
  if(hint)hint.classList.toggle('off',p>0.03);if(bar)bar.style.transform='scaleX('+p.toFixed(4)+')';
  if(vis)requestAnimationFrame(tick);else run=0}
var vis=1,run=0;function go(){if(!run){run=1;requestAnimationFrame(tick)}}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;sx.classList.toggle('off',!vis);if(vis)go()}).observe(sx);
go();
})();
