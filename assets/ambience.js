(function(){
  "use strict";
  const hero=document.querySelector("#collection-view .inner-hero");
  const controls=document.createElement("div"),fx=document.createElement("div");
  controls.className="hall-tools";fx.className="hall-effect";fx.setAttribute("aria-hidden","true");
  hero.append(fx,controls);
  const names={postacie:"Szelest papieru",bestiariusz:"Leśny wiatr",frakcje:"Wiatr na murach",rasy:"Dźwięki run",gry:"Kości i karty"};
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ctx,section,enabled=false,sound,playing=false;
  function get(k){try{return localStorage.getItem("calion-"+k)==="on";}catch{return false;}}
  function save(k,on){try{localStorage.setItem("calion-"+k,on?"on":"off");}catch{}}
  function stop(){
    playing=false;
    if(ctx){ctx.close().catch(()=>{});ctx=null;}
    if(sound){sound.setAttribute("aria-pressed","false");sound.textContent="♪ "+names[section];}
  }
  async function play(){
    if(!Audio||document.hidden||!names[section])return;
    stop();
    try{
      const a=ctx=new Audio();
      await a.resume();
      if(ctx!==a)return;
      const rate=a.sampleRate,buffer=a.createBuffer(1,rate*12,rate),out=buffer.getChannelData(0);
      let low=0;
      for(let i=0;i<out.length;i++){
        const t=i/rate,n=Math.random()*2-1;
        low+=.032*(n-low);
        const wave=2*Math.PI*t;
        let v=low*(.12+.05*Math.sin(wave/6));
        if(section==="bestiariusz")v+=.016*Math.sin(240*wave+4*Math.sin(wave))*Math.exp(-((t-7)**2)*1.8);
        if(section==="rasy")v=[293,440,587,659].reduce((x,f,j)=>x+.013*Math.sin(wave*f)*Math.exp(-((t-2-j*2)**2)),0);
        if(section==="postacie")v=(n-low)*.026*Math.exp(-((t%6-1)**2)*18)*(.6+.4*Math.sin(t*46));
        if(section==="gry"){
          const u=t%6;
          v=n*.024*Math.exp(-((u-4)**2)*14);
          for(const hit of [1,1.15,1.39,1.5])if(u>hit)v+=(.035*n+.044*Math.sin(705*wave))*Math.exp(-65*(u-hit));
        }
        out[i]=v*Math.min(1,t,12-t);
      }
      const src=a.createBufferSource();src.buffer=buffer;src.loop=true;src.connect(a.destination);src.start();
      playing=true;sound.textContent="♪ Wycisz";sound.setAttribute("aria-pressed","true");
    }catch{stop();}
  }
  function toggle(){
    enabled=!playing;save("hall-sound",enabled);if(enabled)play();else stop();
  }
  function control(label,action){
    const b=document.createElement("button");b.type="button";b.className="hall-toggle";b.textContent=label;b.onclick=action;controls.append(b);return b;
  }
  function show(key){
    stop();section=key;controls.replaceChildren();fx.replaceChildren();sound=null;
    if(!names[key])return;
    const count={rasy:24,frakcje:2,bestiariusz:3}[key]||0;
    for(let i=0;i<count;i++){
      const mark=document.createElement("i");
      if(key==="frakcje")mark.textContent=i?"♜":"✦";
      if(key==="rasy")Object.assign(mark.style,{left:45+Math.random()*54+"%",top:10+Math.random()*90+"%",animationDelay:-Math.random()*7+"s"});
      fx.append(mark);
    }
    fx.hidden=get("pause-fx");
    if(count&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      const b=control("",()=>{fx.hidden=!fx.hidden;save("pause-fx",fx.hidden);label();});
      function label(){b.textContent=fx.hidden?"Włącz ruch":"Wstrzymaj ruch";}
      label();
    }
    if(Audio){
      sound=control("♪ "+names[key],toggle);sound.setAttribute("aria-pressed","false");
      enabled=get("hall-sound");if(enabled&&navigator.userActivation?.hasBeenActive)play();
    }
  }
  window.addEventListener("pagehide",stop);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
  window.CalionAmbience={show,stop};
})();
