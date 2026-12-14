((root,factory)=>{const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.AlbumScoreShareCore=value;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
function shareValues(scores){const values=[];for(let i=1;i<=5;i++){if(!scores||scores[String(i)]===undefined)return null;const value=Math.max(0,Math.min(100000,Math.round(Number(scores[String(i)]))));if(!Number.isFinite(value))return null;values.push(value)}return values}
function shareTotal(scores){const values=shareValues(scores);return values?values.reduce((sum,value)=>sum+value,0):0}
function rankForPlayer(rows,nickname,total){const clean=String(nickname||'').trim(),score=Number(total);const index=(rows||[]).findIndex(row=>String(row.nickname||'').trim()===clean&&Number(row.total)===score);return index<0?null:index+1}
function rankLabel(rank){return Number.isInteger(rank)&&rank>0?`${rank}위`:'100위 밖'}
return{shareValues,shareTotal,rankForPlayer,rankLabel};
});
