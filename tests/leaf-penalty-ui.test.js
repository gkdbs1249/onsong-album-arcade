const fs=require('fs'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const runtime=fs.readFileSync(path.join(root,'games-extra.js'),'utf8');
assert.ok(html.includes('맞으면 점수가 깎여요'));
assert.ok(runtime.includes('맞으면 점수가 깎여요'));
assert.ok(runtime.includes('leaf.score+=out.score'));
console.log('leaf penalty UI tests passed');
