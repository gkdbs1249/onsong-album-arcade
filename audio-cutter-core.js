((root,factory)=>{
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.AudioCutterCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,()=>{
  'use strict';
  const round=value=>Math.round(value*1000)/1000;
  function formatTime(seconds){
    const safe=Math.max(0,Number(seconds)||0),minutes=Math.floor(safe/60),remain=safe-minutes*60;
    return `${minutes}:${remain.toFixed(1).padStart(4,'0')}`;
  }
  function normalizeRange(start,end,total,minDuration=0.1){
    const limit=Math.max(0,Number(total)||0);
    let a=Math.max(0,Math.min(limit,Number(start)||0)),b=Math.max(0,Math.min(limit,Number(end)||0));
    if(a>b)[a,b]=[b,a];
    if(b-a<minDuration){b=Math.min(limit,a+minDuration);if(b-a<minDuration)a=Math.max(0,b-minDuration);}
    return{start:round(a),end:round(b),duration:round(b-a)};
  }
  function frameRange(start,end,sampleRate,totalFrames){
    const rate=Math.max(1,Math.round(Number(sampleRate)||1)),max=Math.max(0,Math.round(Number(totalFrames)||0));
    const startFrame=Math.max(0,Math.min(max,Math.round((Number(start)||0)*rate)));
    const endFrame=Math.max(startFrame,Math.min(max,Math.round((Number(end)||0)*rate)));
    return{startFrame,endFrame,frameCount:endFrame-startFrame};
  }
  function safeFilename(value){return String(value||'clip').trim().replace(/[^0-9A-Za-z가-힣]+/g,'_').replace(/^_+|_+$/g,'')||'clip';}
  function fadeGain(elapsed,duration,fadeSeconds=.5){const t=Math.max(0,Number(elapsed)||0),length=Math.max(0,Number(duration)||0),fade=Math.max(.001,Number(fadeSeconds)||.5);if(t>=length)return 0;return Math.max(0,Math.min(1,t/fade,(length-t)/fade));}
  function formatSelections(selections){return Object.values(selections||{}).sort((a,b)=>Number(a.track)-Number(b.track)).map(item=>`${item.track}번 ${item.title}: ${formatTime(item.start)} ~ ${formatTime(item.end)} (${Number(item.duration).toFixed(1)}초)`).join('\n');}
  return{formatTime,normalizeRange,frameRange,safeFilename,fadeGain,formatSelections};
});
