const fs=require('fs'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert.match(html,/\.track-card\{[^}]*padding:8px 84px 17px 16px/,'track text group should move 5px upward while preserving card height');
console.log('track card layout tests passed');
