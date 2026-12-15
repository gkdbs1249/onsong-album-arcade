(()=>{
'use strict';
const Core=window.AlbumScoreShareCore;
const TRACKS=['저 소나무','어른이 되는 법','일상이 추억이 되는 게','혼잣말','그냥 있자'];
const COLORS=['#dce1c7','#ecd7bd','#cedce1','#e5ced0','#d7c4b4'];
const INK='#3b2414',PAPER='#f4ebd8';
function notify(message){if(typeof window.pop==='function')window.pop(message)}
function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function box(ctx,x,y,w,h,r,fill,stroke=INK,width=6,shadow=true){if(shadow){rounded(ctx,x+10,y+12,w,h,r);ctx.fillStyle='#30201655';ctx.fill()}rounded(ctx,x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function loadImage(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src})}
function fit(ctx,image,x,y,w,h){const scale=Math.min(w/image.width,h/image.height),dw=image.width*scale,dh=image.height*scale;ctx.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
function text(ctx,value,x,y,size,weight='700',align='left',color=INK,family='Gaegu'){ctx.font=`${weight} ${size}px '${family}'`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(value,x,y)}
async function createImage(state){
 if(!state||!state.ready||!state.scores)throw new Error('share state not ready');
 if(document.fonts&&document.fonts.ready)await document.fonts.ready;
 const [logo,cover,...icons]=await Promise.all(['assets/onsong-logo-transparent.png','assets/album-cover.webp',...Array.from({length:5},(_,i)=>`assets/track-art-${i+1}.webp`)].map(loadImage));
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#9bb2cc';ctx.fillRect(0,0,1080,1920);
 ctx.fillStyle='#e9edf0cc';[[0,110,175,65],[790,160,240,74],[0,760,125,48],[920,690,125,48]].forEach(([x,y,w,h])=>{ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);ctx.fill()});
 ctx.fillStyle='#60745b';ctx.beginPath();ctx.ellipse(220,1900,1000,600,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#405748';ctx.beginPath();ctx.ellipse(900,1850,950,680,0,0,Math.PI*2);ctx.fill();
 fit(ctx,logo,235,45,610,145);
 text(ctx,'〈저 소나무〉 5 TRACK ARCADE',540,235,30,'700','center',INK,'Gaegu');
 box(ctx,198,300,684,684,28,PAPER,INK,7,true);ctx.drawImage(cover,230,332,620,620);
 ctx.fillStyle='#d8c89c';ctx.beginPath();ctx.moveTo(425,278);ctx.lineTo(655,286);ctx.lineTo(650,318);ctx.lineTo(420,311);ctx.closePath();ctx.fill();
 box(ctx,92,1018,880,270,28,PAPER,INK,7,true);
 text(ctx,state.nickname||'PLAYER',145,1091,46);text(ctx,state.personal===false?'앨범 기록':'나의 앨범 기록',145,1143,25,'400','left','#6d5847','Gowun Dodum');
 ctx.beginPath();ctx.arc(850,1115,70,0,Math.PI*2);ctx.fillStyle='#d4ad69';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=6;ctx.stroke();text(ctx,Core.rankLabel(state.rank),850,1115,state.rank?43:27,'700','center');
 text(ctx,Number(state.total).toLocaleString(),145,1203,96);text(ctx,'TOTAL SCORE',850,1225,19,'700','center','#6d5847','Gowun Dodum');
 const positions=[[92,1325],[554,1325],[92,1457],[554,1457],[323,1589]];
 state.scores.forEach((score,index)=>{const [x,y]=positions[index];box(ctx,x,y,434,110,18,COLORS[index],INK,5,true);fit(ctx,icons[index],x+13,y+16,78,78);text(ctx,`TRACK 0${index+1}`,x+102,y+28,18,'700','left','#6d5847');text(ctx,TRACKS[index],x+102,y+62,TRACKS[index].length>9?24:28);text(ctx,Number(score).toLocaleString(),x+410,y+62,32,'700','right')});
 text(ctx,'온송 〈저 소나무〉 5 TRACK ARCADE',540,1780,31,'700','center','#f4ebd8');text(ctx,'evergreen-onsong.surge.sh',540,1835,25,'400','center','#f4ebd8','Gowun Dodum');
 return canvas
}
function blobFrom(canvas){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('image export failed')),'image/png'))}
async function shareState(state,button=null){if(!state||!state.ready){notify('공유할 기록을 불러오지 못했어요.');return}const ownButton=button&&button.id==='shareRecord',previous=button&&button.textContent;if(button){button.disabled=true;button.setAttribute('aria-busy','true')}if(ownButton)button.textContent='이미지 만드는 중…';try{const canvas=await createImage(state),blob=await blobFrom(canvas),file=new File([blob],'onsong-evergreen-record.png',{type:'image/png'}),title=state.personal===false?'온송 〈저 소나무〉 앨범 기록':'온송 〈저 소나무〉 나의 기록';if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title});notify('공유 이미지를 만들었어요!')}else{const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=file.name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);notify('공유 이미지를 저장했어요!')}}catch(error){if(error&&error.name!=='AbortError')notify('공유 이미지를 만들지 못했어요. 다시 시도해주세요.')}finally{if(button){button.disabled=false;button.removeAttribute('aria-busy');if(previous!==null)button.textContent=previous}refresh()}}
async function share(){const button=document.querySelector('#shareRecord'),state=window.AlbumLeaderboard&&window.AlbumLeaderboard.getShareState();if(!state||!state.ready){notify('기록을 먼저 등록해주세요.');return}return shareState(state,button)}
function refresh(){const button=document.querySelector('#shareRecord');if(!button)return;const state=window.AlbumLeaderboard&&window.AlbumLeaderboard.getShareState();button.disabled=!(state&&state.ready);button.textContent=state&&state.ready?'기록 공유하기':'기록 등록 후 공유'}
function init(){const button=document.querySelector('#shareRecord');if(!button)return;button.addEventListener('click',share);refresh()}
window.AlbumScoreShare={createImage,share,shareState,refresh,init};init();
})();
