(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AlbumGameEngine=api;})(typeof self!=='undefined'?self:this,function(){
  function judgeTiming(delta){const d=Math.abs(delta);if(d<=.055)return'PERFECT';if(d<=.11)return'GOOD';if(d<=.18)return'OK';return'MISS';}
  function scoreForJudge(judge,combo){if(judge==='MISS')return 0;const base={PERFECT:1000,GOOD:700,OK:400}[judge]||0;return base+Math.min(combo,50)*10;}
  function findHittableNote(notes,lane,now,windowSeconds){let best=null,bestDelta=Infinity;for(const note of notes){if(note.hit||note.judged||note.lane!==lane)continue;const d=Math.abs(note.time-now);if(d<=windowSeconds&&d<bestDelta){best=note;bestDelta=d;}}return best;}
  function buildRhythmNotes(duration=30,bpm=106,startOffset=1.35){const beat=60/bpm;const pattern=[0,1,2,0,3,1,2,3,0,2,1,3,2,0,3,1];const notes=[];let idx=0;for(let t=startOffset;t<duration-.4;t+=beat/2){if(idx%7!==5)notes.push({lane:pattern[idx%pattern.length],time:t,hit:false,judged:false});if(idx%12===8)notes.push({lane:(pattern[idx%pattern.length]+2)%4,time:t,hit:false,judged:false});idx++;}notes.sort((a,b)=>a.time-b.time);return notes;}
  function buildWaltzObjects(duration=30,bpm=126,startOffset=1.6){const beat=60/bpm,items=[];for(let i=0,t=startOffset;t<duration-.4;i++,t+=beat){items.push({time:t,ring:(i*7+Math.floor(i/3))%2,type:(i%5===3||i%8===6)?'hazard':'note',done:false});}return items;}
  function orbitOutcome(type,objectRing,playerRing){const same=objectRing===playerRing;if(type==='note')return same?{score:100,life:0,label:'음표 +100'}:{score:0,life:0,label:'놓침'};return same?{score:0,life:-1,label:'부딪힘'}:{score:80,life:0,label:'회피 +80'};}
  function normalizeScore(score,max){if(max<=0)return 0;return Math.max(0,Math.min(100000,Math.round(score/max*100000)));}
  function maxWaltzScore(objects){return(objects||[]).reduce((sum,o)=>sum+(o.type==='hazard'?80:100),0);}
  function accuracyPercent(hits,misses){const total=Math.max(0,Number(hits)||0)+Math.max(0,Number(misses)||0);return total?Math.round(Math.max(0,Number(hits)||0)/total*100):0;}
  function maxRhythmScore(noteCount){let total=0;for(let combo=1;combo<=Math.max(0,Number(noteCount)||0);combo++)total+=scoreForJudge('PERFECT',combo);return total;}
  function fadeGain(elapsed,duration,fadeSeconds=.5){const t=Math.max(0,Number(elapsed)||0),length=Math.max(0,Number(duration)||0),fade=Math.max(.001,Number(fadeSeconds)||.5);if(t>=length)return 0;return Math.max(0,Math.min(1,t/fade,(length-t)/fade));}
  function mergeBestScore(scores,track,score){const next={...(scores||{})},key=String(track);next[key]=Math.max(Number(next[key]||0),Math.max(0,Math.min(100000,Math.round(score||0))));return next;}
  return{judgeTiming,scoreForJudge,findHittableNote,buildRhythmNotes,buildWaltzObjects,orbitOutcome,normalizeScore,maxWaltzScore,accuracyPercent,maxRhythmScore,fadeGain,mergeBestScore};
});
