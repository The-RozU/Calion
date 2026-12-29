(function(){
  "use strict";
  const $=s=>document.querySelector(s), dialog=$("#book"), authors=$("#book-authors");
  let entries=[], index=new Map(), userId=null, page=0;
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
  function switchAccount(){
    const uid=window.CalionAuth?.getUser()?.id||null;
    $("#book-open").hidden=!uid||!entries.length;
    $("#book-member").hidden=!uid||!entries.length;
    if(userId===uid)return;
    userId=uid;
    page++;
    if(dialog.open)dialog.close();
    authors.replaceChildren();
  }
  function link(e){
    const a=element("a",e.title);
    a.href="#/"+e.cat+"/"+encodeURIComponent(e.id);
    return a;
  }
  // Only match complete words. Relationships enable additional short forms.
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
    const key=s=>s.replaceAll("’","'").replace(/\s+/g," ").toLocaleLowerCase("pl");
    for(const entry of entries){
      const linked=current.related?.includes(entry.id)||entry.related?.includes(current.id);
      const names=[entry.title,...(forms.get(entry.id)||[])];
      if(entry.cat==="postacie")names.push(...entry.title.split(/\s+/));
      for(const name of names){
        if(!name.trim())continue;
        // Outside a relationship accept full names and distinctive place/faction names.
        if(!linked&&entry!==current&&!name.includes(" ")&&
          !(name===entry.title&&["postacie","swiat","frakcje"].includes(entry.cat)))continue;
        const k=key(name);
        lookup.set(k,lookup.has(k)&&lookup.get(k)!==entry?null:entry);
      }
    }
    const escaped=[...lookup.keys()].sort((a,b)=>b.length-a.length)
      .map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replaceAll("'","['’]").replaceAll(" ","\\s+"));
    const automatic="(?<![\\p{L}\\p{M}\\p{N}_-])(?:"+escaped.join("|")+")(?![\\p{L}\\p{M}\\p{N}_-])";
    // [[entry-id|visible label]] can only target a known record.
    const pattern=new RegExp("\\[\\[([a-z0-9_-]+)\\|([^\\[\\]\\n]+)\\]\\]|"+automatic,"giu");
    return function* matches(text){
      for(const match of text.matchAll(pattern)){
        const dest=match[1]?index.get(match[1]):lookup.get(key(match[0]));
        if(!match[1]&&(!dest||dest.id===current.id))continue;
        yield {dest:dest?.id===current.id?null:dest,label:match[2]||match[0],
          start:match.index,end:match.index+match[0].length,manual:!!match[1]};
      }
    };
  }
  function linkMentions(current,root){
    const matches=mentionMatcher(current);
    // Keep inline formatting together, but never cross blocks, breaks or controls.
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    const runs=[];
    let run;
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(node.nodeType===1){
        if(!node.matches("strong,em,u,span,b,i"))run=null;
        continue;
      }
      if(!node.data)continue;
      if(node.parentElement.closest("a,button,summary,script,style,textarea,[hidden]")){run=null;continue;}
      const block=node.parentElement.closest("p,li,dt,dd,div,blockquote,h1,h2,h3,h4,h5,small");
      if(!run||run.block!==block){
        run={block,text:"",nodes:[]};runs.push(run);
      }
      run.nodes.push({node,offset:run.text.length});
      run.text+=node.data;
    }
    for(const {text,nodes} of runs){
      // Work backwards so earlier offsets stay valid after inserting each link.
      let cursor=nodes.length-1;
      for(const {dest,label,start,end,manual} of [...matches(text)].reverse()){
        while(nodes[cursor].offset>=end)cursor--;
        const last=nodes[cursor];
        while(nodes[cursor].offset>start)cursor--;
        const first=nodes[cursor],range=document.createRange();
        range.setStart(first.node,start-first.offset);
        range.setEnd(last.node,end-last.offset);
        const content=manual?document.createTextNode(label):range.extractContents();
        if(manual)range.deleteContents();
        if(!dest){range.insertNode(content);continue;}
        const a=link(dest);
        a.className="lore-mention";a.title=dest.title;
        a.replaceChildren(content);
        range.insertNode(a);
      }
    }
  }
  function decorate(e,target){
    target.querySelector(".book-extra")?.remove();
    if(e.spoiler){
      const area=element("section");area.className="book-extra";
      const hidden=element("details");
      hidden.append(element("summary","Pokaż spoiler"),element("p",e.spoiler));
      area.append(hidden);target.append(area);
    }
    linkMentions(e,target);
  }
  async function myCards(){
    const seq=++page,uid=userId;
    if(!uid)return;
    authors.replaceChildren();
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
  function open(){
    if(!userId||!entries.length||window.CalionAuth?.getUser()?.id!==userId)return;
    document.querySelector("#main-nav")?.classList.remove("open");
    $("#menu-toggle").setAttribute("aria-expanded","false");
    dialog.showModal();
    myCards();
  }
  $("#book-open").onclick=open;
  $("#book-member").onclick=()=>{$("#calion-account-dialog").close();open();};
  $("#book-close").onclick=()=>dialog.close();
  window.addEventListener("calion:authchange",switchAccount);
  window.CalionBook={
    characterTitle(id){
      const entry=index.get(id);
      return entry?.cat==="postacie" ? entry.title : null;
    },
    init(data){entries=data;index=new Map(data.map(e=>[e.id,e]));switchAccount();},
    decorate,route(){if(dialog.open)dialog.close();window.CalionAmbience?.stop();},
    atmosphere(section){window.CalionAmbience?.show(section);}
  };
})();
