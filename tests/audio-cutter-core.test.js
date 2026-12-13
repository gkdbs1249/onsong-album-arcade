const assert=require('assert');
const Core=require('../audio-cutter-core.js');

assert.equal(Core.formatTime(0),'0:00.0');
assert.equal(Core.formatTime(65.27),'1:05.3');
assert.deepEqual(Core.normalizeRange(50,20,100),{start:20,end:50,duration:30});
assert.deepEqual(Core.normalizeRange(-4,120,100),{start:0,end:100,duration:100});
assert.deepEqual(Core.normalizeRange(10,10.01,100,.1),{start:10,end:10.1,duration:.1});
assert.deepEqual(Core.frameRange(1.5,3.25,48000,200000),{startFrame:72000,endFrame:156000,frameCount:84000});
assert.equal(Core.safeFilename('3. 일상이 추억이 되는 게'),'3_일상이_추억이_되는_게');
assert.equal(Core.fadeGain(0,10,.5),0);
assert.equal(Core.fadeGain(.25,10,.5),.5);
assert.equal(Core.fadeGain(9.75,10,.5),.5);
assert.equal(Core.fadeGain(10,10,.5),0);
assert.equal(Core.formatSelections({2:{track:2,title:'어른이 되는 법',start:10,end:60,duration:50},1:{track:1,title:'저 소나무',start:5,end:50,duration:45}}),'1번 저 소나무: 0:05.0 ~ 0:50.0 (45.0초)\n2번 어른이 되는 법: 0:10.0 ~ 1:00.0 (50.0초)');
console.log('audio cutter core tests passed');
