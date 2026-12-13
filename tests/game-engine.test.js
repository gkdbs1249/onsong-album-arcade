const assert=require('node:assert/strict');
const Engine=require('../game-engine.js');

assert.equal(Engine.judgeTiming(0.03),'PERFECT');
assert.equal(Engine.judgeTiming(0.09),'GOOD');
assert.equal(Engine.judgeTiming(0.15),'OK');
assert.equal(Engine.judgeTiming(0.19),'MISS');

const rhythm=Engine.buildRhythmNotes(30,106);
assert.ok(rhythm.length>45,'rhythm demo should contain enough notes');
assert.ok(rhythm.every(n=>n.lane>=0&&n.lane<4));
assert.ok(rhythm.every((n,i)=>i===0||n.time>=rhythm[i-1].time));
const syncedRhythm=Engine.buildRhythmNotes(10,136,1.821);
assert.equal(Number(syncedRhythm[0].time.toFixed(3)),1.821);

const found=Engine.findHittableNote([{lane:2,time:1,hit:false},{lane:2,time:1.3,hit:false}],2,1.06,.18);
assert.equal(found.time,1);
assert.equal(Engine.scoreForJudge('PERFECT',10),1100);

const waltz=Engine.buildWaltzObjects(30,126);
assert.ok(waltz.length>50,'waltz demo should contain enough events');
assert.ok(waltz.some(o=>o.type==='note'));
assert.ok(waltz.some(o=>o.type==='hazard'));
const syncedWaltz=Engine.buildWaltzObjects(10,103.359,1.576);
assert.equal(Number(syncedWaltz[0].time.toFixed(3)),1.576);
assert.equal(Engine.maxWaltzScore(waltz),waltz.filter(o=>o.type==='note').length*100+waltz.filter(o=>o.type==='hazard').length*80);
assert.deepEqual(Engine.orbitOutcome('note',1,1),{score:100,life:0,label:'음표 +100'});
assert.deepEqual(Engine.orbitOutcome('hazard',0,1),{score:80,life:0,label:'회피 +80'});
assert.equal(Engine.normalizeScore(6200,7000),88571);
assert.equal(Engine.accuracyPercent(10,0),100);
assert.equal(Engine.accuracyPercent(10,5),67);
assert.equal(Engine.accuracyPercent(0,0),0);
assert.equal(Engine.maxRhythmScore(3),3060);
assert.equal(Engine.maxRhythmScore(0),0);
assert.equal(Engine.fadeGain(0,10,.5),0);
assert.equal(Engine.fadeGain(.25,10,.5),.5);
assert.equal(Engine.fadeGain(.5,10,.5),1);
assert.equal(Engine.fadeGain(9.75,10,.5),.5);
assert.equal(Engine.fadeGain(10,10,.5),0);
assert.deepEqual(Engine.mergeBestScore({3:12000},3,10000),{3:12000});
assert.deepEqual(Engine.mergeBestScore({3:12000},3,18000),{3:18000});
assert.deepEqual(Engine.mergeBestScore({3:12000},5,9000),{3:12000,5:9000});
console.log('game engine tests passed');
