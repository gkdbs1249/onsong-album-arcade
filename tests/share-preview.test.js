const fs=require('fs'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert.ok(html.includes('property="og:title" content="온송 아케이드에 놀러오세요!"'));
assert.ok(html.includes('property="og:description" content="온송 &lt;저 소나무&gt;를 플레이하고 나만의 점수를 기록해보세요"'));
assert.ok(html.includes('property="og:image" content="https://evergreen-onsong.surge.sh/assets/share-preview.jpg?v=2"'));
assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
assert.ok(fs.existsSync(path.join(__dirname,'..','assets','share-preview.jpg')));
console.log('share preview tests passed');
