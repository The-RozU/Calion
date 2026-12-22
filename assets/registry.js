(function(){
 "use strict";
 function make(tag,text,cls){
   const el=document.createElement(tag);
   if(text)el.textContent=text;
   if(cls)el.className=cls;
   return el;
 }
 function anchor(e,text){
   const a=make("a",text);
   a.href="#/"+e.cat+"/"+encodeURIComponent(e.id);
   return a;
 }
 function stamp(e){
   const seal=make("span",({noktus:"☾","puste-maski":"◈","bialy-kiel":"♢","the-boss":"♜",kosciol:"✧","zakon-blasku":"✠","straz-miejska":"♖",impostorzy:"♞",siewcy:"☽","srebrne-skrzydla":"♛"})[e.id]||"⚜","wax");
   seal.setAttribute("aria-hidden","true");return seal;
 }
 const bookmark="calion-czytelnia-v1";
 function saved(){try{return JSON.parse(localStorage.getItem(bookmark))||{};}catch{return {};}}
 function shelves(grid,entries,cat,card){
   const groups=new Map();
   if(cat==="biblioteka"){
     const last=entries.find(x=>x.id===saved().id);
     if(last){const a=anchor(last,"Wróć do lektury · "+last.title+" →");a.className="reg-band";grid.append(a);}
   }
   for(const e of entries){
     const key=e.category||e.tag;
     if(!groups.has(key))groups.set(key,[]);
     groups.get(key).push(e);
   }
   for(const [name,items] of groups){
     grid.append(make("h2",name,"reg-band"));
     for(const e of items){
       const node=card(e);node.classList.add("reg-volume");
       if(cat==="frakcje")node.querySelector(".archive-mark")?.replaceWith(stamp(e));
       grid.append(node);
     }
   }
 }
 let stopReading=()=>{};
 function read(e,body,entries){
   const dialog=document.querySelector("#lore-dialog");
   const parts=entries.filter(x=>x.cat===e.cat&&x.tag===e.tag).sort((a,b)=>Number(a.folio?.chapter||0)-Number(b.folio?.chapter||0));
   const index=parts.indexOf(e),nav=make("nav",null,"reg-turn");
   if(index>0)nav.append(anchor(parts[index-1],"← "+parts[index-1].title));
   if(index+1<parts.length)nav.append(anchor(parts[index+1],parts[index+1].title+" →"));
   body.append(nav);
   const blocks=Array.from(body.children).filter(el=>el.matches("p,h3,h4,h5,ol,ul"));
   if(!blocks.length)return;
   const tools=make("div",null,"reading-tools");
   const smaller=make("button","A−"),larger=make("button","A+"),night=make("button","Wieczór");
   smaller.setAttribute("aria-label","Zmniejsz tekst");
   larger.setAttribute("aria-label","Powiększ tekst");
   const marker=make("span",null,"reading-mark");
   tools.append(smaller,larger,night,marker);
   blocks[0].before(tools);
   const pages=[];
   let length=0,spread;
   for(const block of blocks){
     if(!pages.length||length>=650){
       const page=make("div",null,"leaf");
       if(pages.length%2===0){spread=make("div",null,"spread");if(pages.length)pages.at(-1).parentNode.after(spread);else tools.after(spread);}
       spread.append(page);
       pages.push(page);length=0;
     }
     pages.at(-1).append(block);
     length+=block.textContent.length+32;
   }
   blocks[0].classList.add("initial");
   let settings={};
   try{settings=JSON.parse(localStorage.getItem("calion-print"))||{};}catch{}
   let size=[16,18,20,22,24,26].includes(settings.size)?settings.size:20;
   function apply(){
     body.style.setProperty("--print",size+"px");
     dialog.classList.toggle("evening",!!settings.night);
     night.setAttribute("aria-pressed",String(!!settings.night));
     smaller.disabled=size===16;larger.disabled=size===26;
     try{localStorage.setItem("calion-print",JSON.stringify({size,night:!!settings.night}));}catch{}
   }
   apply();
   const last=saved();
   let pos=last.id===e.id&&blocks[last.pos]?last.pos:0,ready=false;
   function restore(){
     if(pos>0)dialog.scrollTop+=blocks[pos].getBoundingClientRect().top-dialog.getBoundingClientRect().top-tools.offsetHeight-18;
   }
   function resize(delta){size+=delta;apply();restore();}
   smaller.onclick=()=>resize(-2);larger.onclick=()=>resize(2);
   night.onclick=()=>{settings.night=!settings.night;apply();};
   function remember(){
     if(!ready||!dialog.open)return;
     const top=dialog.getBoundingClientRect().top+tools.offsetHeight+16;
     const i=blocks.findIndex(p=>p.getBoundingClientRect().bottom>=top);
     pos=i<0?blocks.length-1:i;
     marker.textContent=(pos+1)+" / "+blocks.length;
     marker.title="Akapit w tekście";
     try{localStorage.setItem(bookmark,JSON.stringify({id:e.id,pos}));}catch{}
   }
   const frame=requestAnimationFrame(()=>{restore();ready=true;remember();});
   dialog.addEventListener("scroll",remember,{passive:true});
   stopReading=()=>{
     cancelAnimationFrame(frame);dialog.removeEventListener("scroll",remember);
     dialog.classList.remove("evening");
   };
 }
 function annotate(e,body,entries){
   stopReading();
   const f=e.folio||{},person=e.cat==="postacie",library=e.cat==="biblioteka";
   const old=body.querySelector(".reg-notes");old?.remove();
   const notes=make("section",null,"reg-notes");
   if(person){
     const line=body.closest("dialog").querySelector(".cs-eyebrow");
     line.textContent="GILDIA POSZUKIWACZY · AKTA "+(f.number||e.id.toUpperCase());
   }
   const summary=make("dl",null,"reg-facts");
   for(const [key,label] of Object.entries({status:"Status",leader:"Dowódca",deputy:"Zastępca",seat:"Siedziba / teren",trade:"Specjalizacja",life:"Długość życia"})){
     if(f[key])summary.append(make("dt",label),make("dd",f[key]));
   }
   if(summary.children.length)body.prepend(summary);
   for(const [key,label] of [["reputation","Opinia w rejestrach"],["note","Adnotacja archiwisty"]]){
     if(f[key])notes.append(make("h3",label),make("p",f[key],"reg-ink"));
   }
   const roster=make("div",null,"reg-roster");
   for(const row of (f.people||"").split("\n")){
     const [id,...desc]=row.split("|"),x=entries.find(a=>a.cat==="postacie"&&a.id===id.trim());
     if(!x)continue;
     const a=anchor(x),portrait=make("span",x.title.split(" ").map(s=>s[0]).join("").slice(0,2),"reg-face");
     const path=window.CalionPortraits.source(x);
     if(path){
       const img=make("img");img.alt="";img.loading="lazy";img.onerror=()=>img.remove();img.src=path;portrait.append(img);
     }
     const copy=make("span");copy.append(make("b",x.title),make("small",desc.join("|").trim()));
     a.append(portrait,copy);roster.append(a);
   }
   if(roster.children.length){
     const title=person?"Odnotowane powiązania":e.cat==="rasy"?"Znani przedstawiciele":e.tag==="Akta śledcze"?"Nazwiska w aktach":"Wykaz osób";
     notes.append(make("h3",title+" · "+roster.children.length),roster);
   }
   const sign=make("div",null,"reg-sign");
   sign.append(stamp(e),make("span",f.date||"Archiwum Gildii"));
   notes.append(sign);body.append(notes);
   if(library)read(e,body,entries);
 }
 window.Registry={annotate,shelves,stop:()=>stopReading()};
})();
