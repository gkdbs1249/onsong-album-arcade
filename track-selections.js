((root,factory)=>{
  const selections=factory();
  if(typeof module==='object'&&module.exports)module.exports=selections;
  else root.AlbumTrackSelections=selections;
})(typeof globalThis!=='undefined'?globalThis:this,()=>({
  fade:{in:0.5,out:0.5},
  1:{title:'저 소나무',start:50.5,end:82.9,duration:32.4},
  2:{title:'어른이 되는 법',start:68.1,end:108.4,duration:40.3},
  3:{title:'일상이 추억이 되는 게',start:113.3,end:175.7,duration:62.4,bpm:135.999,noteStart:1.871},
  4:{title:'혼잣말',start:153.7,end:196.0,duration:42.3},
  5:{title:'그냥 있자',start:141.2,end:183.2,duration:42.1,audioDuration:42.0,bpm:103.359,noteStart:1.835,beatPhase:0.047}
}));
