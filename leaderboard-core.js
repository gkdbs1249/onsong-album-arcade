((root,factory)=>{const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.AlbumLeaderboardCore=value;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
function scoreArray(scores){const values=[];for(let i=1;i<=5;i++){if(scores==null||scores[String(i)]===undefined)return null;const value=Math.max(0,Math.min(100000,Math.round(Number(scores[String(i)]))));if(!Number.isFinite(value))return null;values.push(value)}return values}
function total(scores){const values=scoreArray(scores);return values?values.reduce((sum,value)=>sum+value,0):0}
function canUpdate(scores,registeredTotal){const values=scoreArray(scores);return !!values&&values.reduce((sum,value)=>sum+value,0)>Number(registeredTotal||0)}
function nickname(value){return String(value||'').trim().slice(0,12)}
function visibleRows(rows,expanded){const list=Array.isArray(rows)?rows:[];return expanded?list:list.slice(0,3)}
function rowScores(row){const values=[];for(let i=1;i<=5;i++){if(row==null||row[`track${i}`]===undefined)return null;const value=Math.max(0,Math.min(100000,Math.round(Number(row[`track${i}`]))));if(!Number.isFinite(value))return null;values.push(value)}return values}
function playerKey(){return globalThis.crypto&&crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`}
return{scoreArray,total,canUpdate,nickname,visibleRows,rowScores,playerKey};
});
