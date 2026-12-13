const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
assert.ok(html.includes('<p>리듬게임</p>'));
assert.ok(html.includes('<p>원버튼 오르빗 게임</p>'));
for(const fake of ['소나무그늘','그냥있자','온송이','추억수집가'])assert.ok(!html.includes(fake));
assert.ok(html.includes('id="leaderboardRows"'));
assert.ok(html.includes('id="registerScore"'));
assert.ok(html.includes('id="nicknameInput"'));
console.log('leaderboard UI tests passed');
