const fs=require('fs');
const path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const runtime=fs.readFileSync(path.join(root,'games-extra.js'),'utf8');

if(!html.includes('id="voiceControl"'))throw new Error('Track 04 needs an external hold control');
if(!html.includes('<p>목소리 따라가기</p>'))throw new Error('Track 04 must use the confirmed game name');
if(html.includes('목소리 선 따라가기')||html.includes('프로토타입'))throw new Error('prototype wording must be removed');
const voiceRule=html.match(/\.voice-control\{([^}]*)\}/);
if(!voiceRule)throw new Error('external control needs a dedicated mobile gesture lock');
const css=voiceRule[1].replace(/\s+/g,'');
for(const property of ['touch-action:none','-webkit-user-select:none','user-select:none','-webkit-touch-callout:none']){
  if(!css.includes(property))throw new Error('missing '+property);
}
if(!runtime.includes("const voiceControl=$('#voiceControl')"))throw new Error('runtime must bind the external control');
if(!runtime.includes("voiceControl.addEventListener('pointerdown'"))throw new Error('external control must raise the point');
if(!runtime.includes("voiceControl.addEventListener('pointerup'"))throw new Error('external control must release the point');
if(runtime.includes("voice.canvas.addEventListener('pointerdown'"))throw new Error('the canvas must no longer be the Track 04 control');
console.log('mobile gesture lock tests passed');
