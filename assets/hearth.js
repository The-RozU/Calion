// Coordinates follow the original 1672 × 941 painting, including the mobile crop.
function paintHearth(p,t){
  const sin=Math.sin,cos=Math.cos;
  p.fill(0);
  function light(x,y,w,h,r,g,b,a){
    const L=Math.max(0,Math.floor(x-w)),R=Math.min(1000,Math.ceil(x+w));
    for(let j=Math.max(0,Math.floor(y-h));j<Math.min(563,y+h);j++){
      const v=1-((j-y)/h)**2;
      for(let i=L,k=4*(1000*j+L);i<R;i++,k+=4){
        const q=v-((i-x)/w)**2;
        if(q<=0)continue;
        const alpha=q*q*a,under=p[k+3]*(1-alpha),sum=under+255*alpha;
        if(!sum)continue;
        const f=255*alpha/sum;
        p[k]+=(r-p[k])*f;p[k+1]+=(g-p[k+1])*f;p[k+2]+=(b-p[k+2])*f;p[k+3]=sum;
      }
    }
  }
  const pulse=.5+.24*sin(t*7)+.15*sin(t*12.7)+.11*sin(t*19);
  light(908,294,190,186,255,109,14,.04+.18*pulse);
  light(908,281,55,50,123,32,1,.48);
  light(771,463,131,36,255,171,54,.05+.14*pulse);
  // Overlapping tongues rise from behind the grate. Leave a gap for the kettle.
  for(let n=0;n<11;n++){
    const x=875+n*7.6,phase=n*3.7;
    const h=(x>925?17:28+41*Math.exp(-((x-908)**2)/220))*(.88+.24*sin(6*t+phase)+.16*cos(11*t+n));
    for(let j=0;j<h;j+=1.6){
      const u=j/h,w=(1-u)*7+1.6;
      const dx=u*(5*sin(t*6-j*.13+phase)+3*cos(t*4-j*.19));
      light(x+dx,313-j,w,4,255,245-135*u,127-115*u,.92-.58*u);
    }
  }
  for(let i=0;i<19;i++){
    const u=(t*(.45+.12*cos(i))+i*.618)%1;
    const x=899+18*sin(i*42)+9*sin(i+u*5)+u*9;
    light(x,308-u*(67+37*cos(i)),1.6,2.7,255,213,94,.95*sin(Math.PI*u));
  }
  const candles=[[768,397,31],[568,309,14],[698,304,10],[480,290,8],[566,58,14],[598,47,15],[697,51,14],[732,65,13],[825,151,14],[982,96,12]];
  for(const [x,y,h] of candles){
    const k=sin(7*t+x)*.54+cos(12*t-y)*.31+.15*sin(t*18+x);
    const len=h*(1+.15*k);
    light(x,y-h*.38,h*2,h*2.2,255,143,24,.24+.12*k);
    for(let j=0;j<len;j++){
      const u=j/len,w=h*(.06+.18*sin(Math.PI*Math.pow(u,.7)));
      light(x+u*u*h*.2*k,y-j,w,2.1,255,236-62*u,135-103*u,.96);
    }
    light(x,y-h*.23,h*.12,h*.33,255,255,212,1);
  }
  for(let i=0;i<68;i++){
    const x=310+(i*137.58+t*(4+2*sin(i)))%690+9*sin(i+t*.48);
    const y=30+(i*91.37+1300-t*(3+2*cos(i))%430)%430+5*cos(t+i);
    light(x,y,1.3+i%3*.55,1.3+i%3*.55,255,217,140,.22+.21*sin(t*1.6+i));
  }
}

(function(){
  const art=document.querySelector('.tavern-hero-art');
  const canvas=art.querySelector('canvas'),ctx=canvas.getContext('2d');
  const motion=document.querySelector('#hearth-motion'),sound=document.querySelector('#hearth-sound');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let moving=!reduced.matches,visible=false,timer,frame,audio,source;
  function preference(key,value){
    try{
      if(value!==undefined)localStorage.setItem("calion-hearth-"+key,String(value));
      return localStorage.getItem("calion-hearth-"+key);
    }catch{return null;}
  }
  if(preference("motion")==="false")moving=false;
  const pixels=ctx?.createImageData(1000,563);
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)sound.hidden=true;
  if(!ctx)motion.hidden=true;

  function fit(){
    const w=art.clientWidth,h=art.clientHeight,s=Math.max(w/1672,h/941);
    const x=parseFloat(getComputedStyle(art).backgroundPositionX)/100;
    Object.assign(canvas.style,{width:1672*s+'px',height:941*s+'px',left:(w-1672*s)*x+'px',top:(h-941*s)/2+'px'});
  }
  new ResizeObserver(fit).observe(art);
  window.addEventListener('resize',fit);
  function tick(){
    paintHearth(pixels.data,performance.now()/1000);
    ctx.putImageData(pixels,0,0);
    timer=setTimeout(()=>{frame=requestAnimationFrame(tick)},34);
  }
  // All visitors see the same conditions in each three-hour Warsaw window.
  const townTime=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Warsaw",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  function weather(now){
    const t=Object.fromEntries(townTime.formatToParts(now).map(p=>[p.type,+p.value]));
    const day=Date.UTC(t.year,t.month-1,t.day)/86400000,slot=day*8+Math.floor(t.hour/3);
    const seed=Math.imul(slot^(slot>>>3),0x9e3779b1)>>>0;
    const wet=t.month<=2||t.month===12?"snow":"rain";
    return {hour:t.hour,period:Math.floor(t.hour/6),bell:t.hour%6===0&&t.minute===0?day*24+t.hour:null,
      sky:["clear","fog",wet,"clear",wet,"storm","clear"][seed%7]};
  }
  let lastBell;
  function ring(){
    for(const strike of [0,2.4,4.8]){
      const at=audio.currentTime+strike;
      for(const [ratio,volume,length] of [[.5,.04,4],[1,.068,5],[1.19,.024,3],[2.01,.018,2],[2.73,.014,1]]){
        const osc=audio.createOscillator(),gain=audio.createGain();
        osc.frequency.value=294*ratio;
        gain.gain.setValueAtTime(.0001,at);
        gain.gain.exponentialRampToValueAtTime(volume,at+.018);
        gain.gain.exponentialRampToValueAtTime(.0001,at+length);
        osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+length+.1);
      }
    }
  }
  function atmosphere(){
    const {hour,period,sky,bell}=weather(new Date());
    const next=["06:00","12:00","18:00","00:00"][period];
    const clock=document.querySelector("#bell-time");
    if(clock)clock.textContent=(bell!==null?"Biją dzwony":"Następny dzwon o "+next)+" · "+["noc","poranek","popołudnie","wieczór"][Math.floor(hour/6)];
    art.dataset.time=["night","morning","day","dusk"][period];
    art.dataset.sky=sky;
    art.dataset.wind=String(moving&&visible&&!document.hidden);
    const phase=["Noc","Poranek","Południe","Wieczór"][period];
    const label={clear:"pogodnie",fog:"mgła",rain:"deszcz",snow:"śnieg",storm:"burza"}[sky];
    document.querySelector("#town-sky").textContent=phase+" · "+label;
    if(bell!==null&&lastBell!==bell&&visible&&!document.hidden&&source&&audio?.state==="running"){
      lastBell=bell;ring();
    }
  }
  setInterval(atmosphere,10000);
  function sync(){
    clearTimeout(timer);cancelAnimationFrame(frame);
    const active=visible&&!document.hidden;
    atmosphere();
    canvas.hidden=!moving;
    motion.setAttribute('aria-pressed',String(moving));
    motion.textContent=moving?'Ⅱ  Wstrzymaj':'▷  Ożyw';
    if(active){

      fit();
      if(moving&&ctx)tick();
      if(Audio&&!source&&preference("audio")==="true"&&navigator.userActivation?.hasBeenActive)sound.onclick();
    }
    if(!active&&source)stopSound();
  }
  // Procedural low fire hiss and small, irregular wood pops. No audio download.
  function stopSound(){
    source?.stop();source?.disconnect();source=null;
    audio?.close();audio=null;
    sound.textContent='♪  Włącz dźwięk';sound.setAttribute('aria-pressed','false');
  }
  sound.onclick=async()=>{
    if(source){preference("audio",false);stopSound();return;}
    try{
      audio=new Audio();
      const rate=audio.sampleRate,buffer=audio.createBuffer(1,rate*12,rate),out=buffer.getChannelData(0);
      let rumble=0,pop=0;
      for(let i=0;i<out.length;i++){
        const noise=2*Math.random()-1;
        if(Math.random()<4/rate)pop=.04+.13*Math.random();
        pop*=Math.exp(-115/rate);
        rumble=.982*rumble+.018*noise;
        out[i]=(rumble*.27+noise*(.003+pop))*Math.min(1,i/700,(out.length-i)/700);
      }
      source=audio.createBufferSource();source.buffer=buffer;source.loop=true;
      source.connect(audio.destination);source.start();
      sound.textContent='♪  Wycisz';sound.setAttribute('aria-pressed','true');
      await audio.resume();preference("audio",true);
    }catch{stopSound();sound.textContent='Dźwięk niedostępny';}
  };
  motion.onclick=()=>{moving=!moving;preference("motion",moving);sync()};
  reduced.addEventListener('change',event=>{moving=!event.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',stopSound);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(art);
  sync();
})();
