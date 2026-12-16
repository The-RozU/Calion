(function(){
  "use strict";
  const $=s=>document.querySelector(s), dialog=$("#book"), list=$("#book-list"), authors=$("#book-authors");
  const tabs={stars:"Ulubione",recent:"Historia",read:"Przeczytane",awards:"Osiągnięcia",authors:"Moje postacie"};
  let entries=[], index=new Map(), tab="stars", user, account, page=0;
  function element(tag,text){
    const el=document.createElement(tag);
    if(text!=null)el.textContent=text;
    return el;
  }
  function button(text,click){
    const b=element("button",text);b.type="button";b.onclick=click;return b;
  }
  function read(key,fallback){
    try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}
  }
  function store(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}
  }
  async function rpc(name,body,uid){
    const auth=window.CalionAuth,token=await auth.getAccessToken();
    if(!token||auth.getUser()?.id!==uid)throw Error("Zaloguj się ponownie.");
    const r=await fetch(auth.base+"/rest/v1/rpc/calion_"+name,{method:"POST",
      headers:{apikey:auth.key,Authorization:"Bearer "+token,"Content-Type":"application/json"},
      body:JSON.stringify(body),cache:"no-store"});
    const result=await r.json();
    if(!r.ok)throw Error(result.message==="conflict"?"conflict":"Nie udało się wykonać operacji. Odśwież dane i sprawdź dostęp.");
    return result;
  }
  function clean(raw){
    const book={};
    for(const k of ["stars","recent","read"]){
      const ids=Array.isArray(raw?.[k])?raw[k]:[];
      book[k]=[...new Set(ids.filter(id=>index.has(id)))].slice(0,k==="recent"?30:500);
    }
    return book;
  }
  function apply(book,{key,id,set}){
    if(!["stars","read","recent"].includes(key)||!index.has(id))return;
    book[key]=book[key].filter(x=>x!==id);
    if(set)book[key].unshift(id);
    if(key==="recent")book.recent=book.recent.slice(0,30);
  }
  function change(key,id,set=true){
    const a=account,op={key,id,set};
    apply(a.book,op);
    if(a.uid){
      a.queue.push(op);store(a.key,a.queue);
      clearTimeout(a.timer);a.timer=setTimeout(()=>sync(a),250);
    }else if(!store(a.key,a.book))a.message="Zapis lokalny jest niedostępny.";
    refresh();
  }
  // Reapply only this device's pending actions if another device wrote first.
  async function sync(a,retry=true){
    if(!a.uid||a.busy||account!==a)return;
    a.busy=true;
    try{
      if(!a.loaded){
        const remote=await rpc("book",{},a.uid);
        if(account!==a)return;
        a.book=clean(remote.book);a.rev=remote.revision;a.loaded=true;
        for(const op of a.queue)apply(a.book,op);
      }
      while(a.queue.length&&account===a){
        const n=a.queue.length;
        const saved=await rpc("book",{payload:clean(a.book),expected:a.rev},a.uid);
        if(account!==a)return;
        a.rev=saved.revision;a.queue.splice(0,n);store(a.key,a.queue);
      }
      a.message="Księga zsynchronizowana.";
    }catch(error){
      a.loaded=false;
      if(error.message==="conflict"&&retry){setTimeout(()=>sync(a,false),0);return;}
      a.message="Brak synchronizacji. Otwórz księgę ponownie, by spróbować jeszcze raz.";
    }finally{a.busy=false;if(account===a)refresh();}
  }
  function switchAccount(){
    if(!entries.length)return;
    user=window.CalionAuth?.getUser();
    const uid=user?.id||null;
    if(account?.uid===uid){refresh();return;}
    const key="calion-book-1:"+(uid||"guest");
    const queue=uid?read(key,[]):[];
    account={uid,key,book:clean(uid?null:read(key,null)),queue:Array.isArray(queue)?queue:[],message:uid?"Synchronizowanie…":"Księga gościa jest zapisana na tym urządzeniu."};
    page++;authors.replaceChildren();tab="stars";
    refresh();if(uid)sync(account);
  }
  function link(e){
    const a=element("a",e.title);
    a.href="#/"+e.cat+"/"+encodeURIComponent(e.id);
    a.onclick=()=>{if(dialog.open)dialog.close();};
    return a;
  }
  function refresh(){
    if(!account)return;
    const b=account.book;
    for(const control of document.querySelectorAll("[data-book-key]")){
      const {bookKey:key,entryId:id}=control.dataset,on=b[key].includes(id);
      control.setAttribute("aria-pressed",String(on));
      control.textContent=key==="stars"?(on?"★ W ulubionych":"☆ Do ulubionych"):(on?"✓ Przeczytano":"Oznacz jako przeczytane");
    }
    if(!dialog.open)return;
    $("#book-account").textContent=user?"Księga gracza · "+(user.nickname||"Moje konto"):"Czytasz jako gość";
    $("#book-sync").textContent=account.message;
    const progress=$("#book-progress");progress.max=entries.length;progress.value=b.read.length;
    $("#book-progress-label").textContent="Poznano "+b.read.length+" z "+entries.length+" wpisów · "+Math.floor(100*b.read.length/entries.length)+"%";
    for(const btn of $("#book-tabs").children)btn.setAttribute("aria-pressed",String(btn.dataset.tab===tab));
    authors.hidden=tab!=="authors";list.hidden=!authors.hidden;
    if(!authors.hidden)return;
    list.replaceChildren();
    if(tab==="awards"){
      for(const [name,goal,done] of [
        ["Pierwszy zwój","Przeczytaj pierwszy wpis",b.read.length>0],
        ["Bywalec karczmy","Poznaj pięć postaci",b.read.filter(id=>index.get(id).cat==="postacie").length>=5],
        ["Kronikarz","Przeczytaj wszystkie wpisy",b.read.length===entries.length]
      ])list.append(element("p",(done?"✦ ":"◇ ")+name+" · "+goal));
    }else{
      for(const id of b[tab])list.append(link(index.get(id)));
      if(!list.children.length)list.append(element("p",({stars:"Dodaj wpis do ulubionych przyciskiem z gwiazdką.",recent:"Tu pojawi się 30 ostatnio otwartych wpisów.",read:"Na końcu wpisu możesz oznaczyć go jako przeczytany."})[tab]));
      if(tab==="recent"&&b.recent.length)list.append(button("Wyczyść historię",()=>{
        for(const id of [...b.recent])change("recent",id,false);
      }));
    }
  }
  // Only match complete words. Short forms depend on the editor's relationships.
  const forms=new Map(Object.entries({
    "thane-runehart":["Thane'a Runeharta","Thanea Runeharta","Thanem Runehartem","Thane'em Runehartem","Thane'owi Runehartowi","Thanie Runeharcie","Thane'a","Thane'em","Thanem","Runeharta","Runehartem","Szym","Szyma","Szymem"],
    "daren-velk":["Darena Velka","Darenowi Velkowi","Darenem Velkiem","Darenie Velku","Darena","Darenowi","Darenem","Velka"],
    "loran-dask":["Lorana Daska","Loranem Daskiem","Loranowi Daskowi","Loranie Dasku","Lorana","Loranem","Daskiem"],
    "geran-voss":["Gerana Vossa","Geranowi Vossowi","Geranem Vossem","Geranie Vossie","Gerana","Geranowi","Vossem"],
    leoryk:["Leoryka Thalborna","Leorykiem Thalbornem","Leorykowi Thalbornowi","Leoryka"],
    ralfor:["Ralfora Żelaznobrodego","Ralforem Żelaznobrodym","Ralfora","Ralforem"],
    "olshia-thornclaw":["Olshii Thornclaw","Olshię Thornclaw","Olshią Thornclaw","Olshii","Olshię","Olshią"],
    "rendal-korr":["Rendala Korra","Rendalem Korrem","Korra","Korrem"],
    "varek-czysty":["Vareka Czystego","Varekiem Czystym","Vareka"],
    lokar:["Lokara","Lokarowi","Lokarem","Lokarze"],
    gildia:["Gildii Poszukiwaczy","Gildią Poszukiwaczy","Gildię Poszukiwaczy","Gildii","Gildią"],
    "straz-miejska":["Straży Miejskiej Calionu","Strażą Miejską Calionu","Straż Miejska","Straży Miejskiej","Straż Calionu"],
    "miasto-calion":["Calionu","Calionie"],elderon:["Elderonu","Elderonie"],
    bestioludzie:["bestiolud","bestioludem","bestioludów","bestioludka"],
    krasnoludy:["krasnolud","krasnoludem"],elfy:["elf","elfka","elfką"],orki:["ork","orkiem"]
  }));
  function mentionMatcher(current){
    const lookup=new Map();
    const key=s=>s.replaceAll("’","'").toLocaleLowerCase("pl");
    for(const entry of entries){
      const linked=current.related?.includes(entry.id)||entry.related?.includes(current.id);
      const names=[entry.title,...(forms.get(entry.id)||[])];
      if(entry.cat==="postacie"&&entry.title.includes(" "))names.push(...entry.title.split(" "));
      for(const name of names){
        if(!name.trim())continue;
        if(!linked&&entry!==current&&!(entry.cat==="postacie"&&name.includes(" ")))continue;
        const k=key(name);
        lookup.set(k,lookup.has(k)&&lookup.get(k)!==entry?null:entry);
      }
    }
    const escaped=[...lookup.keys()].sort((a,b)=>b.length-a.length)
      .map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replaceAll("'","['’]"));
    const pattern=new RegExp("(?<![\\p{L}\\p{M}\\p{N}_-])(?:"+escaped.join("|")+")(?![\\p{L}\\p{M}\\p{N}_-])","giu");
    return function* matches(text){
      for(const match of text.matchAll(pattern)){
        const dest=lookup.get(key(match[0]));
        if(dest&&dest!==current)yield {dest,label:match[0],start:match.index};
      }
    };
  }
  function linkMentions(current,root){
    const matches=mentionMatcher(current);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(!node.parentElement.closest("a,button,summary,script,style,textarea,[hidden]"))nodes.push(node);
    }
    for(const node of nodes){
      const text=node.data,parts=[];
      let offset=0;
      for(const {dest,label,start} of matches(text)){
        const a=link(dest);
        a.className="lore-mention";a.textContent=label;a.title=dest.title;
        parts.push(text.slice(offset,start),a);offset=start+label.length;
      }
      if(parts.length)node.replaceWith(...parts,text.slice(offset));
    }
  }
  function decorate(e,target,record=true){
    if(!account)return;
    target.querySelector(".book-extra")?.remove();
    const area=element("section");area.className="book-extra";
    if(e.spoiler){
      const hidden=element("details");hidden.append(element("summary","Pokaż spoiler"),element("p",e.spoiler));area.append(hidden);
    }
    const actions=element("div");
    for(const key of ["stars","read"]){
      const b=button("",()=>change(key,e.id,!account.book[key].includes(e.id)));
      b.dataset.bookKey=key;b.dataset.entryId=e.id;actions.append(b);
    }
    area.append(actions);
    target.append(area);
    linkMentions(e,target);
    if(record&&account.book.recent[0]!==e.id)change("recent",e.id);else refresh();
  }
  async function myCards(){
    const seq=++page,uid=account.uid;
    authors.replaceChildren();
    if(!uid){
      authors.append(element("p","Zaloguj się na konto gracza, któremu redaktor przypisał postać."),button("Zaloguj się",()=>{dialog.close();window.CalionAuth.open();}));
      return;
    }
    authors.textContent="Sprawdzanie przypisań…";
    try{
      const data=await rpc("my_cards",{},uid);
      if(seq!==page)return;
      authors.replaceChildren();
      for(const row of data){
        const e=index.get(row.character_id);
        if(e?.cat==="postacie")authors.append(button(e.title+(row.proposal?" · wysłano do redakcji":""),()=>edit(e,row,uid)));
      }
      if(!authors.children.length)authors.textContent="Nie masz jeszcze przypisanych postaci. Podaj redaktorowi swój nick z konta Calionu.";
    }catch(error){if(seq===page)authors.textContent=error.message;}
  }
  function edit(e,row,uid){
    const seq=++page,draftKey="calion-draft:"+uid+":"+e.id;
    const draft=read(draftKey,null),base=row.proposal||e;
    const form=element("form"),status=element("p");status.setAttribute("role","status");
    authors.replaceChildren(button("← Moje postacie",myCards),element("h3",e.title),form);
    const fields={};
    for(const [key,title,limit,rows] of [["sub","Podtytuł",240,2],["teaser","Krótki opis",800,4],["body","Pełny opis · oddziel akapity pustym wierszem",100298,10]]){
      const label=element("label",title),field=element("textarea");
      field.required=true;field.maxLength=limit;field.rows=rows;
      field.value=(draft?.rev===row.revision?draft[key]:null)??(key==="body"?base.body.join("\n\n"):base[key]);
      fields[key]=field;label.append(field);form.append(label);
    }
    const preview=element("article"),submit=element("button","Wyślij do redaktora");
    function values(){return Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f.value.trim()]));}
    function paragraphs(){return fields.body.value.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);}
    form.oninput=()=>{
      preview.replaceChildren();
      status.textContent=store(draftKey,{...values(),rev:row.revision})?"Szkic na tym urządzeniu.":"Nie udało się zapisać szkicu.";
    };
    form.append(button("Podgląd",()=>{
      preview.replaceChildren(element("h4",fields.sub.value));
      const p=element("p");window.CalionRichText.inline(p,fields.teaser.value,true);preview.append(p);
      window.CalionRichText.blocks(preview,paragraphs());
    }),preview,element("p","Redaktor sprawdzi tekst przed zapisem na dev-mode."),submit,status);
    form.onsubmit=async ev=>{
      ev.preventDefault();const v=values(),body=paragraphs();
      if(!v.sub||!v.teaser||!body.length||body.length>150||body.some(x=>x.length>15000)||body.join("").length>100000){
        status.textContent="Uzupełnij wszystkie pola. Opis może mieć do 150 akapitów po 15 000 znaków i 100 000 znaków łącznie.";return;
      }
      submit.disabled=true;
      try{
        const rev=await rpc("submit",{card:e.id,expected:row.revision,subtitle:v.sub,summary:v.teaser,paragraphs:body},uid);
        if(seq!==page)return;
        row.revision=rev;
        if(JSON.stringify(values())===JSON.stringify(v))store(draftKey,null);else form.oninput();
        status.textContent="Wysłano do redakcji.";
      }catch(error){status.textContent=error.message;}
      finally{submit.disabled=false;}
    };
  }
  function select(name){page++;tab=name;refresh();if(tab==="authors")myCards();}
  function open(name){
    if(!account)return;
    document.querySelector("#main-nav")?.classList.remove("open");$("#menu-toggle").setAttribute("aria-expanded","false");
    dialog.showModal();select(name);sync(account);
  }
  for(const [id,title] of Object.entries(tabs)){
    const b=button(title,()=>select(id));b.dataset.tab=id;$("#book-tabs").append(b);
  }
  $("#book-open").onclick=()=>open("stars");
  $("#book-member").onclick=()=>{$("#calion-account-dialog").close();open("authors");};
  $("#book-close").onclick=()=>dialog.close();
  window.addEventListener("calion:authchange",switchAccount);
  window.addEventListener("online",()=>{if(account)sync(account);});
  window.CalionBook={
    init(data){entries=data;index=new Map(data.map(e=>[e.id,e]));switchAccount();},
    decorate,route(){if(dialog.open)dialog.close();window.CalionAmbience?.stop();},
    atmosphere(section){window.CalionAmbience?.show(section);}
  };
})();
