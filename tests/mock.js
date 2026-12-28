// Stand-in for https://www.youtube.com/iframe_api. Config comes from window.__M:
// offset (added to every seekTo), vol (start volume), block (autoplay blocked), readyDelay.
(function(){
 const w=document.createElement('script');w.src='https://www.youtube.com/s/player/test/www-widgetapi.vflset/www-widgetapi.js';document.head.append(w);
 const M=window.__M||{};
 window.YT={Player:class{
  constructor(el,o){this.o=o;this.t=0;this.r=1;this.vol=M.vol!=null?M.vol:100;this.state=-1;this.vid=o.videoId;window.__yt=this;
   console.log('LOG player '+o.videoId);
   const f=document.createElement('iframe');f.src='https://www.youtube.com/embed/'+o.videoId+'?enablejsapi=1';f.id=el;document.getElementById(el).replaceWith(f);
   setTimeout(()=>o.events.onReady({target:this}),M.readyDelay||50)}
  set(st){this.state=st;setTimeout(()=>this.o.events.onStateChange({data:st}),5)}
  getCurrentTime(){return this.state===1?this.t+(performance.now()-this.start)/1000*this.r:this.t}
  seekTo(s){this.t=s+(M.offset||0);this.start=performance.now();console.log('LOG seek '+s)}
  playVideo(){if(M.block){console.log('LOG blocked');return}this.set(3);setTimeout(()=>{this.start=performance.now();this.set(1)},30)}
  userTap(){this.start=performance.now();this.set(1)}
  pauseVideo(){this.t=this.getCurrentTime();this.set(2)}
  setVolume(v){this.vol=v;console.log('LOG vol '+v+' @video '+this.getCurrentTime().toFixed(2))}
  getVolume(){return this.vol}
  setPlaybackRate(r){this.r=r} unMute(){}
  cueVideoById(id){this.vid=id;console.log('LOG cue '+id)}
 }};
 setTimeout(()=>window.onYouTubeIframeAPIReady&&onYouTubeIframeAPIReady(),10);
})();
