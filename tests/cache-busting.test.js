const assert=require('assert');
const fs=require('fs');
const path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+\.js(?:\?[^"#]*)?)"><\/script>/g)].map(match=>match[1]);
assert.ok(scripts.length>=6,'expected local game scripts');
for(const script of scripts)assert.match(script,/\?v=20261214-07$/,'script must use the current cache version: '+script);
console.log('cache busting tests passed');
