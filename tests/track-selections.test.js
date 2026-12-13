const assert=require('assert');
const selections=require('../track-selections.js');
assert.deepEqual(selections.fade,{in:0.5,out:0.5});
assert.deepEqual(selections[1],{title:'저 소나무',start:50.5,end:82.9,duration:32.4});
assert.deepEqual(selections[2],{title:'어른이 되는 법',start:68.1,end:108.4,duration:40.3});
assert.deepEqual(selections[3],{title:'일상이 추억이 되는 게',start:113.3,end:175.7,duration:62.4,bpm:135.999,noteStart:1.871});
assert.deepEqual(selections[4],{title:'혼잣말',start:153.7,end:196,duration:42.3});
assert.deepEqual(selections[5],{title:'그냥 있자',start:141.2,end:183.2,duration:42.1,audioDuration:42,bpm:103.359,noteStart:1.835,beatPhase:.047});
console.log('track selections tests passed');
