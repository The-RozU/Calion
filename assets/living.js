(function(){
  "use strict";
  const $=s=>document.querySelector(s);
  function el(tag,text){
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    return node;
  }
  const clock=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Warsaw",year:"numeric",month:"2-digit",day:"2-digit"});
  function day(now=new Date()){return Math.floor(Date.parse(clock.format(now))/86400000);}
  // Warsaw Mondays at 01:00. At that hour the UTC offset is unambiguous.
  function week(now=new Date()){
    return Math.floor((day(new Date(now.getTime()-3600000))+3)/7);
  }
  function nextReset(now=new Date()){
    const midnight=((week(now)+1)*7-3)*86400000;
    return week(new Date(midnight-3600000))===week(now)?midnight:midnight-3600000;
  }
  function countdown(){
    const node=$("#riddle-next");if(!node)return;
    const min=Math.ceil((nextReset()-Date.now())/60000);
    node.textContent="Do następnej zagadki · "+Math.floor(min/1440)+" dni "+Math.floor(min/60)%24+" godz. "+min%60+" min";
  }
  function read(key,fallback){
    try{return JSON.parse(localStorage.getItem("calion-"+key))??fallback;}catch{return fallback;}
  }
  function save(key,value){
    try{localStorage.setItem("calion-"+key,JSON.stringify(value));return true;}catch{return false;}
  }
  function fingerprint(value){
    let h=2166136261;
    for(const c of JSON.stringify(value))h=Math.imul(h^c.codePointAt(0),16777619);
    return (h>>>0).toString(36);
  }
  function snapshot(entries){
    return Object.fromEntries(entries.map(e=>[e.id,[fingerprint([e.title,e.sub,e.teaser,e.body,e.rumors,e.tag,e.category,e.spoiler,e.characterGroup,e.folio]),fingerprint(e.portrait||"")]]));
  }
  // Release baseline lets first-time visitors see edits made after this build.
  const baseline={"miasto-calion":["1evmrtt","1yz14zp"],"elderon":["xgorj2","1yz14zp"],"durnhollow":["1xhqmr3","1yz14zp"],"bagna-milczenia":["98o26o","1yz14zp"],"las-orklag":["qts0ff","1yz14zp"],"vellan":["1ca95h3","1yz14zp"],"strefy-calionu":["3jpw5b","1yz14zp"],"slumsy":["addxm0","1yz14zp"],"gildyjna-karczma":["1jtwd9t","1yz14zp"],"rok-zero":["kut8oq","1yz14zp"],"wojny-run":["ghm37e","1yz14zp"],"straznica":["1nf05k5","1yz14zp"],"rozkwit":["1fyvg0j","1yz14zp"],"gildia-lata":["u0efku","1yz14zp"],"obecna-era":["mll8mz","1yz14zp"],"daren-velk":["1kb80vs","1q73nay"],"ralfor":["1gb64uu","1ao2utn"],"leoryk":["dv62hu","1h5d98p"],"elmera-valen":["d8fi5q","qxpp59"],"geran-voss":["105aq4q","1ngheh3"],"loran-dask":["1u6wpy9","1b21rma"],"lokar":["132mpvy","1691vz"],"wargi":["eva265","1yz14zp"],"gobliny":["cdf3f1","1yz14zp"],"wilki":["1jm0d0t","1yz14zp"],"kosniak":["1m8fnvj","1yz14zp"],"gildia":["1pypvge","1yz14zp"],"straz-miejska":["7iavly","1yz14zp"],"srebrne-skrzydla":["7mm0cs","1yz14zp"],"kosciol":["1wurvnl","1yz14zp"],"siewcy":["1u075xg","1yz14zp"],"the-boss":["ft5kt0","1yz14zp"],"bialy-kiel":["1q3m2z4","1yz14zp"],"ludzie":["12j0zbe","1yz14zp"],"elfy":["1gdvwhg","1yz14zp"],"nocne-elfy":["alj3oq","1yz14zp"],"krasnoludy":["pnnwng","1yz14zp"],"orki":["irspu2","1yz14zp"],"bestioludzie":["105q1sv","1yz14zp"],"poltdemony":["18uwood","1yz14zp"],"olshia-thornclaw":["1kxd2b4","k6fhrx"],"kanarek":["179xaap","8oqbzl"],"kael-dravos":["7tiv96","1gu95km"],"thane-runehart":["17vn1ja","yd4vgy"],"renar-orek":["txvh6t","7hfi58"],"rendal-korr":["1hrx2w0","4ftml5"],"matthew-corven":["1nycbnd","1j73c3c"],"varek-czysty":["wrr8ga","1n9qigo"],"dorian-flinch":["bvhc3u","wmvfmp"],"lusianne-aerinvale":["1uw3o16","1dl9rdc"],"zagadka":["cwm85r","1yz14zp"],"kalon":["7kzlt","1yz14zp"],"td":["1bb58qs","1yz14zp"],"caliobonk":["1xcln2d","1yz14zp"],"endless-horde":["1j7upo2","1yz14zp"]};
  const badges=new Map();
  function changes(before,after,now){
    return Object.keys(after).flatMap(id=>{
      const prev=Object.hasOwn(before,id)&&before[id];
      if(!prev)return [{id,kind:"Nowość",seen:now}];
      if(prev[0]!==after[id][0])return [{id,kind:"Aktualizacja",seen:now}];
      if(prev[1]!==after[id][1])return [{id,kind:"Zmiana portretu",seen:now}];
      return [];
    });
  }
  function news(data,games){
    const items=[...data.entries,...games.filter(g=>g.available).map(g=>({id:g.id,cat:"gry",title:g.name,sub:g.version,teaser:g.desc}))];
    const byId=new Map(items.map(e=>[e.id,e]));
    const last=read("town-v1",null),now=day(),state=snapshot(items);
    const fresh=changes(last?.state||baseline,state,now);
    fresh.sort((a,b)=>Number(b.id===data.lastSave?.entryId)-Number(a.id===data.lastSave?.entryId));
    const seeds=[
      {id:"zagadka",kind:"Nowość",date:"2026-12-17"},
      {id:"lokar",kind:"Aktualizacja",date:"2026-12-16"},
      {id:"dorian-flinch",kind:"Nowość",date:"2026-11-17"},
      {id:"lusianne-aerinvale",kind:"Nowość",date:"2026-11-17"},
      {id:"varek-czysty",kind:"Nowość",date:"2026-11-17"}
    ];
    const history=fresh.concat(Array.isArray(last?.history)?last.history:seeds).filter(x=>byId.has(x.id)).slice(0,100);
    const stored=save("town-v1",{state,history,visit:Date.now()});
    const note=$("#town-visit");
    note.textContent=!stored?"Historia wizyt jest niedostępna.":last?.visit?
      "Od ostatniej wizyty ("+new Date(last.visit).toLocaleDateString("pl-PL")+") · "+(fresh.length?"zmienione wpisy: "+fresh.length:"bez nowych zmian"):
      "Ostatnie zmiany w księgach i grach";
    $("#town-archive").hidden=history.length<=3;
    history.forEach(({id,kind,seen,date},i)=>{
      const entry=byId.get(id),a=el("a");
      a.href="#/"+entry.cat+"/"+encodeURIComponent(id);
      const when=date?Date.parse(date)/86400000:seen;
      const label=new Date(when*86400000).toLocaleDateString("pl-PL",{timeZone:"UTC",day:"numeric",month:"short"});
      a.append(el("small",(date?"":"Wykryto ")+label),el("strong",entry.title),el("span",kind+" ↗"));
      $(i<3?"#town-latest":"#town-archive div").append(a);
      if(now-when>=0&&now-when<7&&!badges.has(id))badges.set(id,kind);
    });
  }
  function mark(card,entry){
    if(!badges.has(entry.id))return;
    const badge=el("small",badges.get(entry.id));badge.className="town-stamp";
    (card.querySelector(".roster-name,h3,strong")||card).append(badge);
  }
  // Three authored clues, followed by the subtitle and the first letter.
  const clues={
    "daren-velk":["W aktach pojawia się wątek Noktusa.","Korzysta z usług kowala Ralfora.","To bestiolud o czarnych lisich uszach."],
    ralfor:["Z usług tej osoby korzystają Poszukiwacze.","W warsztacie naprawia się broń.","To krasnolud, któremu niestraszny jest żar kuźni."],
    leoryk:["Zna imiona wielu podwładnych.","Wiek nie pozwala mu już chodzić na patrole.","Odpowiada za bezpieczeństwo miasta i jego murów."],
    "elmera-valen":["Pochodzi ze szlachty.","Jej ludzie ochraniają bale i uroczystości.","Dowodzi strażnikami w dzielnicy szlacheckiej."],
    "geran-voss":["Współpracuje z Gildią Poszukiwaczy.","Jego ludzie pilnują festiwali na nabrzeżu.","Podlega mu Loran Dask."],
    "loran-dask":["W aktach pojawia się śledztwo dotyczące Noktusa.","Służy pod rozkazami Gerana Vossa.","Jest sierżantem Straży Portowej."],
    lokar:["Niewiele wiadomo o jego przeszłości.","W rejestrze Gildii pozostała niepełna wzmianka.","Pochodzi z lasów w okolicach miasta."],
    "olshia-thornclaw":["Miejskie akta są skąpe.","Podobno pomaga sierotom z portu.","Złodziejka o kocich cechach."],
    kanarek:["W aktach widnieje jako zaginiona.","Łączyły ją więzi z Noktusem.","Wzięła młodego Darena pod opiekę."],
    "kael-dravos":["Należy do świata najemników.","Plotki łączą go z Niebieskim Wilkiem.","Przewodzi Impostorom."],
    "thane-runehart":["Pochodzi z Durnhollow.","Walczy mieczami zdobionymi runami.","Towarzysz Awisa z The Boss."],
    "renar-orek":["Służy w miejskiej straży.","Do służby przyjął go Leoryk.","To bestiolud o lisich cechach, który nadzoruje więzienie."],
    "rendal-korr":["Służy w Straży Miejskiej.","Popadł w konflikt z Harlem Davenem.","To on zatrzymał Vareka."],
    "matthew-corven":["Jest człowiekiem.","Odpowiada za koordynację działań drużyny Thane’a.","Znają go też jako Awisa."],
    "varek-czysty":["Trafił w ręce straży.","Zwolniono go z braku dowodów.","Zatrzymał go Rendal Korr."],
    "dorian-flinch":["Niewiele wiadomo o jego pochodzeniu.","To mag wymieniany w aktach Noktusa.","W pseudonimie kryje się lis."],
    "riven-wistlow":["Pochodzi z posiadłości Karmon.","Nosi znak białego wilka.","Dowodzi Białym Kłem Północy."],
    "lusianne-aerinvale":["Pracuje w pobliżu szpitala.","W porcie mówią o niej „zielona czarownica”.","Elfka zajmująca się zielarstwem."]
  };
  let roster=[],memory={},shown;
  function target(n,list){return list[(n*(list.length%7?7:1))%list.length];}
  function result(round){
    const win=round.guesses.includes(round.id);
    return {done:win||round.guesses.length>=5,win,points:win?120-round.guesses.length*20:0};
  }
  function stats(rounds,n){
    const played=Object.values(rounds).filter(r=>result(r).done);
    const wins=played.filter(r=>result(r).win);
    let streak=0,i=rounds[n]&&result(rounds[n]).done?n:n-1;
    while(rounds[i]&&result(rounds[i]).win){streak++;i--;}
    return "Wygrane "+wins.length+"/"+played.length+" · Seria "+streak+" · Punkty "+wins.reduce((sum,r)=>sum+result(r).points,0);
  }
  function rounds(){
    const data={...read("riddle-week-v1",{}),...memory};
    for(const [key,r] of Object.entries(data)){
      if(!/^\d+$/.test(key)||typeof r?.id!=="string"||!Array.isArray(r.guesses)||r.guesses.length>5)delete data[key];
    }
    return data;
  }
  function invite(){
    const round=rounds()[week()];
    $("#town-play").textContent=round?(result(round).done?"Zobacz wynik tygodnia →":"Wróć do zagadki →"):"Odkryj pierwszą wskazówkę →";
  }
  function play(){
    const box=$("#riddle"),n=week(),all=rounds();
    shown=n;box.replaceChildren();
    const back=el("a","← Biblioteka gier");back.href="#/gry";box.append(back);
    if(!roster.length){box.append(el("p","Brakuje kart do zagadki."));return;}
    const who=roster.find(e=>e.id===all[n]?.id)||target(n,roster);
    const round=all[n]?.id===who.id?all[n]:{id:who.id,guesses:[]};
    const {done,win,points}=result(round),count=round.guesses.length;
    const sheet=el("article"),body=el("div"),portrait=el("div");
    portrait.className="riddle-art";sheet.append(portrait,body);
    const img=el("img");img.alt="";img.src=window.CalionPortraits.source(who);
    img.style.filter="blur("+(done?0:[23,16,10,6,3][count])+"px)";
    img.onerror=()=>portrait.replaceChildren(el("span","✦"));portrait.append(img);
    if(!done)portrait.append(el("span","?"));
    body.append(el("small","ZAGADKA TYGODNIA · "+clock.format(new Date())),el("h1","Kto siedzi w karczmie?"));
    const list=el("ol"),hints=[...clues[who.id],who.sub,"Imię zaczyna się na „"+who.title[0]+"”."];
    for(const hint of hints.slice(0,done?5:count+1))list.append(el("li",hint));
    body.append(list);
    const status=el("p");status.setAttribute("role","status");body.append(status);
    if(done){
      status.textContent=(win?"Brawo! ":"To był ostatni strzał. ")+who.title+" · "+points+"/100 pkt";
      const link=el("a","Poznaj postać →");link.href="#/postacie/"+encodeURIComponent(who.id);
      const share=el("button","Udostępnij wynik");
      share.onclick=async()=>{
        const text="Calion · "+clock.format(new Date())+" · "+"⬛".repeat(count-(win?1:0))+(win?"🟩":"")+" "+points+"/100 pkt "+location.href;
        try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);share.textContent="Skopiowano";}}
        catch(e){if(e.name!=="AbortError")share.replaceWith(el("p",text));}
      };
      body.append(link,share);
    }else{
      status.textContent=(count?"Pudło! ":"")+"Próba "+(count+1)+" z 5 · do zdobycia "+(100-count*20)+" pkt";
      const form=el("form"),select=el("select"),submit=el("button","Zgaduję");
      select.required=true;select.setAttribute("aria-label","Wybierz postać");select.add(new Option("Wybierz postać…",""));
      for(const e of [...roster].sort((a,b)=>a.title.localeCompare(b.title,"pl"))){
        const opt=new Option(e.title,e.id);opt.disabled=round.guesses.includes(e.id);select.add(opt);
      }
      form.append(select,submit);body.append(form);
      form.onsubmit=event=>{
        event.preventDefault();
        if(week()!==n||JSON.stringify(rounds()[n])!==JSON.stringify(all[n]))return play();
        if(!select.value||round.guesses.includes(select.value))return;
        round.guesses.push(select.value);
        memory={[n]:round};
        const ok=save("riddle-week-v1",rounds());
        play();invite();
        if(!ok)box.append(el("p","Brak miejsca na zapis. Wynik pozostanie tylko do odświeżenia."));
        box.querySelector("select,a[href^='#/postacie']")?.focus();
      };
    }
    body.append(el("p",stats(all,n)),el("small","Wyniki na tym urządzeniu · poniedziałek o 01:00 czasu polskiego"));
    const timer=el("p");timer.id="riddle-next";body.append(timer);box.append(sheet);countdown();
  }
  function init(data,games){
    try{news(data,games);}catch(error){console.warn("Wieści niedostępne",error);}
    roster=Object.keys(clues).map(id=>data.entries.find(e=>e.cat==="postacie"&&e.id===id)).filter(Boolean);
    invite();
    function refresh(){invite();countdown();if(!$("#riddle").hidden&&shown!==week())play();}
    setInterval(refresh,15000);
    window.addEventListener("storage",e=>{if(e.key==="calion-riddle-week-v1"){memory={};shown=null;refresh();}});
    document.addEventListener("visibilitychange",refresh);
  }
  if(typeof window!=="undefined")window.CalionTown={init,mark,play};
  if(typeof module!=="undefined")module.exports={day,week,nextReset,changes,snapshot,clues,result,stats,target};
})();
