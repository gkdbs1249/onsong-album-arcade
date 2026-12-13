(() => {
  'use strict';
  const Core=window.AudioCutterCore;
  const tracks=[
    {id:1,title:'저 소나무',file:'assets/audio/track01.mp3',recommended:45},
    {id:2,title:'어른이 되는 법',file:'assets/audio/track02.mp3',recommended:50},
    {id:3,title:'일상이 추억이 되는 게',file:'assets/audio/track03.mp3',recommended:60},
    {id:4,title:'혼잣말',file:'assets/audio/track04.mp3',recommended:45},
    {id:5,title:'그냥 있자',file:'assets/audio/track05.mp3',recommended:55}
  ];
  const $=s=>document.querySelector(s);
  const tabs=$('#trackTabs'),canvas=$('#waveCanvas'),wrap=$('#waveWrap'),loading=$('#loading'),audio=$('#audio');
  const startInput=$('#startInput'),endInput=$('#endInput'),durationText=$('#durationText'),status=$('#status');
  let current=tracks[0],audioBuffer=null,total=0,range={start:0,end:45,duration:45},peaks=null,dragging=null,previewing=false,loadToken=0,audioContext=null;

  function setStatus(text){status.textContent=text;}
  function parseTime(value){const text=String(value).trim();if(text.includes(':')){const [m,s]=text.split(':');return(Math.max(0,Number(m)||0)*60)+(Number(s)||0);}return Number(text)||0;}
  function savedRanges(){try{return JSON.parse(localStorage.getItem('onsong-clip-selections')||'{}')||{};}catch(_e){return{};}}
  function storeRanges(value){try{localStorage.setItem('onsong-clip-selections',JSON.stringify(value));return true;}catch(_e){return false;}}
  function renderTabs(){tabs.innerHTML='';tracks.forEach(track=>{const button=document.createElement('button');button.className=`track${current.id===track.id?' active':''}`;button.textContent=`${track.id}번`;button.onclick=()=>loadTrack(track);tabs.appendChild(button);});}
  function applyRange(start,end){range=Core.normalizeRange(start,end,total||Math.max(end,0),.1);startInput.value=range.start.toFixed(1);endInput.value=range.end.toFixed(1);durationText.textContent=`${range.duration.toFixed(1)}초`;draw();}
  function loadSavedOrDefault(){const saved=savedRanges()[String(current.id)],end=Math.min(total,saved?Number(saved.end):current.recommended),start=Math.min(Math.max(0,saved?Number(saved.start):0),Math.max(0,end-.1));applyRange(start,end);}

  async function decodeSource(url,token){
    if(!audioContext)audioContext=new(window.AudioContext||window.webkitAudioContext)();
    const response=await fetch(url);if(!response.ok)throw new Error(`음원 응답 ${response.status}`);
    const data=await response.arrayBuffer(),decoded=await audioContext.decodeAudioData(data.slice(0));
    if(token!==loadToken)return null;return decoded;
  }
  async function loadTrack(track){current=track;renderTabs();$('#songTitle').textContent=track.title;$('#songHint').textContent=`추천 길이 ${track.recommended}초`;loading.classList.remove('hidden');setStatus(`${track.id}번 곡 파형을 읽고 있어요.`);audio.pause();previewing=false;audio.src=track.file;audio.load();const token=++loadToken;
    try{audioBuffer=await decodeSource(track.file,token);if(!audioBuffer)return;total=audioBuffer.duration;$('#songLength').textContent=Core.formatTime(total);computePeaks();loadSavedOrDefault();loading.classList.add('hidden');setStatus('파형을 터치하거나 시작·끝 시간을 직접 입력하세요.');}
    catch(error){if(token!==loadToken)return;loading.textContent='파형을 불러오지 못했어요';setStatus(`다시 트랙 버튼을 눌러주세요. ${error.message}`);}
  }
  async function loadCustom(file){const url=URL.createObjectURL(file),track={id:`custom-${file.name}`,title:file.name.replace(/\.[^.]+$/,''),file:url,recommended:60,custom:true};current=track;renderTabs();$('#songTitle').textContent=track.title;$('#songHint').textContent='직접 불러온 음원';loading.textContent='파형을 읽는 중...';loading.classList.remove('hidden');audio.pause();audio.src=url;audio.load();const token=++loadToken;
    try{audioBuffer=await decodeSource(url,token);if(!audioBuffer)return;total=audioBuffer.duration;$('#songLength').textContent=Core.formatTime(total);computePeaks();applyRange(0,Math.min(60,total));loading.classList.add('hidden');setStatus('직접 불러온 음원이에요.');}
    catch(error){loading.textContent='이 음원은 읽을 수 없어요';setStatus(error.message);}
  }

  function canvasSize(){const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);return{ctx,w:rect.width,h:rect.height};}
  function computePeaks(){if(!audioBuffer)return;const width=Math.max(1,Math.round(canvas.getBoundingClientRect().width)),channel=audioBuffer.getChannelData(0),step=Math.max(1,Math.floor(channel.length/width));peaks=new Array(width);for(let x=0;x<width;x++){let min=1,max=-1;const from=x*step,to=Math.min(channel.length,from+step);for(let i=from;i<to;i++){const value=channel[i];if(value<min)min=value;if(value>max)max=value;}peaks[x]=[min,max];}}
  function draw(){const{ctx,w,h}=canvasSize();ctx.fillStyle='#b9c9d4';ctx.fillRect(0,0,w,h);if(!total||!peaks){ctx.fillStyle='#3b2414';ctx.font="700 17px 'Gaegu'";ctx.textAlign='center';ctx.fillText('음원을 불러오면 파형이 보여요',w/2,h/2);return;}const sx=range.start/total*w,ex=range.end/total*w;ctx.fillStyle='#4f5f5538';ctx.fillRect(0,0,sx,h);ctx.fillRect(ex,0,w-ex,h);ctx.fillStyle='#f0e3bf66';ctx.fillRect(sx,0,ex-sx,h);ctx.strokeStyle='#4a5e50';ctx.lineWidth=1.2;ctx.beginPath();const mid=h/2,amp=h*.39;for(let x=0;x<peaks.length;x++){const p=peaks[x],px=x/peaks.length*w;ctx.moveTo(px,mid+p[0]*amp);ctx.lineTo(px,mid+p[1]*amp);}ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle='#3b2414';for(const x of [sx,ex]){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();ctx.fillStyle='#d4ad69';ctx.strokeStyle='#3b2414';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,h*.15,10,0,Math.PI*2);ctx.fill();ctx.stroke();}ctx.font="700 13px 'Gaegu'";ctx.fillStyle='#3b2414';ctx.textAlign='left';ctx.fillText(Core.formatTime(range.start),Math.min(w-50,sx+7),h-8);ctx.textAlign='right';ctx.fillText(Core.formatTime(range.end),Math.max(50,ex-7),h-8);}

  function pointerTime(event){const rect=canvas.getBoundingClientRect(),ratio=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));return ratio*total;}
  function moveHandle(kind,time){if(kind==='start')applyRange(Math.min(time,range.end-.1),range.end);else applyRange(range.start,Math.max(time,range.start+.1));}
  canvas.addEventListener('pointerdown',event=>{if(!total)return;event.preventDefault();const time=pointerTime(event);dragging=Math.abs(time-range.start)<=Math.abs(time-range.end)?'start':'end';canvas.setPointerCapture(event.pointerId);moveHandle(dragging,time);});
  canvas.addEventListener('pointermove',event=>{if(!dragging)return;event.preventDefault();moveHandle(dragging,pointerTime(event));});
  canvas.addEventListener('pointerup',()=>{dragging=null;});canvas.addEventListener('pointercancel',()=>{dragging=null;});

  function applyInputs(){applyRange(parseTime(startInput.value),parseTime(endInput.value));}
  startInput.addEventListener('change',applyInputs);endInput.addEventListener('change',applyInputs);
  document.querySelectorAll('.nudge').forEach(button=>button.onclick=()=>{const target=button.dataset.target,delta=Number(button.dataset.delta);if(target==='start')applyRange(range.start+delta,range.end);else applyRange(range.start,range.end+delta);});
  $('#markStart').onclick=()=>moveHandle('start',audio.currentTime);$('#markEnd').onclick=()=>moveHandle('end',audio.currentTime);
  $('#playSelection').onclick=async()=>{if(!audio.src)return;audio.currentTime=range.start;previewing=true;try{await audio.play();setStatus('선택한 구간을 재생하고 있어요.');}catch(_e){setStatus('재생 버튼을 한 번 더 눌러주세요.');}};
  audio.addEventListener('timeupdate',()=>{if(previewing&&audio.currentTime>=range.end){audio.pause();audio.currentTime=range.start;previewing=false;setStatus('선택 구간 재생이 끝났어요.');}});audio.addEventListener('pause',()=>{if(audio.currentTime<range.end-.05)previewing=false;});

  function writeString(view,offset,text){for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));}
  function makeWav(buffer,start,end){const frames=Core.frameRange(start,end,buffer.sampleRate,buffer.length),channels=buffer.numberOfChannels,bytes=frames.frameCount*channels*2,array=new ArrayBuffer(44+bytes),view=new DataView(array);writeString(view,0,'RIFF');view.setUint32(4,36+bytes,true);writeString(view,8,'WAVE');writeString(view,12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);view.setUint32(24,buffer.sampleRate,true);view.setUint32(28,buffer.sampleRate*channels*2,true);view.setUint16(32,channels*2,true);view.setUint16(34,16,true);writeString(view,36,'data');view.setUint32(40,bytes,true);const data=Array.from({length:channels},(_,i)=>buffer.getChannelData(i));let offset=44;for(let frame=frames.startFrame;frame<frames.endFrame;frame++){for(let channel=0;channel<channels;channel++){const sample=Math.max(-1,Math.min(1,data[channel][frame]))*Core.fadeGain((frame-frames.startFrame)/buffer.sampleRate,frames.frameCount/buffer.sampleRate,.5);view.setInt16(offset,sample<0?sample*32768:sample*32767,true);offset+=2;}}return new Blob([array],{type:'audio/wav'});}
  $('#exportWav').onclick=async()=>{if(!audioBuffer)return;const button=$('#exportWav'),before=button.textContent;button.disabled=true;button.textContent='자르는 중...';setStatus('WAV 파일을 만드는 중이에요.');await new Promise(resolve=>setTimeout(resolve,30));try{const blob=makeWav(audioBuffer,range.start,range.end),link=document.createElement('a'),start=Core.formatTime(range.start).replace(/[:.]/g,'-'),end=Core.formatTime(range.end).replace(/[:.]/g,'-');link.href=URL.createObjectURL(blob);link.download=`${Core.safeFilename(current.title)}_${start}_${end}.wav`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);setStatus('잘린 WAV 파일을 저장했어요.');}catch(error){setStatus(`파일 생성 실패: ${error.message}`);}finally{button.disabled=false;button.textContent=before;}};
  $('#saveSelection').onclick=()=>{const all=savedRanges();all[String(current.id)]={track:current.id,title:current.title,start:range.start,end:range.end,duration:range.duration};const saved=storeRanges(all);renderSaved();setStatus(saved?'이 구간을 확정했어요.':'브라우저 저장이 막혀 있어 화면을 닫으면 사라질 수 있어요.');};
  function renderSaved(){const container=$('#savedList'),all=savedRanges(),rows=Object.entries(all);container.innerHTML='';if(!rows.length){const empty=document.createElement('div');empty.className='saved-row';empty.textContent='아직 확정한 구간이 없어요.';container.appendChild(empty);return;}rows.sort((a,b)=>String(a[0]).localeCompare(String(b[0]))).forEach(([key,item])=>{const row=document.createElement('div');row.className='saved-row';const text=document.createElement('div'),title=document.createElement('b'),detail=document.createElement('small'),remove=document.createElement('button');title.textContent=item.title;detail.textContent=`${Core.formatTime(item.start)} ~ ${Core.formatTime(item.end)} · ${Number(item.duration).toFixed(1)}초`;text.append(title,detail);remove.textContent='삭제';remove.onclick=()=>{const next=savedRanges();delete next[key];storeRanges(next);renderSaved();};row.append(text,remove);container.appendChild(row);});}
  $('#fileInput').addEventListener('change',event=>{const file=event.target.files&&event.target.files[0];if(file)loadCustom(file);});
  $('#copySelections').onclick=async()=>{const text=Core.formatSelections(savedRanges());if(!text){setStatus('먼저 곡별 구간을 확정해주세요.');return;}try{if(navigator.share){await navigator.share({title:'온송 저 소나무 게임 구간',text});setStatus('확정 구간을 공유했어요.');return;}if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);}else{const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();document.execCommand('copy');area.remove();}setStatus('5곡 구간을 복사했어요. 텔레그램에 붙여넣어 주세요.');}catch(error){if(error.name!=='AbortError')setStatus('공유하지 못했어요. 다시 눌러주세요.');}};
  $('#helpBtn').onclick=()=>$('#helpModal').classList.remove('hidden');$('#closeHelp').onclick=()=>$('#helpModal').classList.add('hidden');
  window.addEventListener('resize',()=>{if(audioBuffer)computePeaks();draw();});

  renderTabs();renderSaved();loadTrack(tracks[0]);
})();
