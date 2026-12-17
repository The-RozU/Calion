(function(){
  "use strict";
  const stats={STR:"Siła",DEX:"Zręczność",CON:"Wytrzymałość",INT:"Inteligencja",WIS:"Mądrość",CHA:"Charyzma"};
  const groups=[
    ["Dane postaci",{name:"Imię i nazwisko",alias:"Pseudonim",race:"Rasa",species:"Gatunek",job:"Klasa",age:"Wiek",sex:"Płeć",origin:"Miejsce pochodzenia",team:"Przynależność / drużyna"}],
    ["Statystyki",stats],
    ["Umiejętności",{skill1:"Pierwsza zdolność",skill2:"Druga zdolność",skill3:"Trzecia zdolność"}],
    ["Ekwipunek",{gear:"Ekwipunek",weapon:"Broń główna",offhand:"Broń dodatkowa",armor:"Zbroja / ubranie",tools:"Przedmioty pomocnicze",personal:"Przedmiot osobisty"}],
    ["Charakter i osobowość",{trait:"Charakter / cecha rozpoznawcza",behavior:"Zachowanie",strength:"Mocne strony",weakness:"Słabe strony",fear:"Największy lęk",goal:"Cel / motywacja"}],
    ["Tło fabularne",{roots:"Pochodzenie, ród lub klan",past:"Przeszłość",reason:"Dlaczego ta droga?",relations:"Relacje / powiązania",rivals:"Wrogowie lub rywale"}],
    ["Wygląd",{height:"Wzrost",build:"Budowa",hair:"Włosy",eyes:"Oczy",outfit:"Ubiór",marks:"Znaki szczególne",aura:"Aura / sposób poruszania się"}],
    ["Reputacja i relacje",{guild:"Status w Gildii Poszukiwaczy",attitude:"Stosunek do innych ras",allies:"Znani sojusznicy",enemies:"Znani wrogowie"}],
    ["Styl walki",{fight:"Styl walki",distance:"Ulubiony dystans",method:"Sposób działania",specialty:"Specjalność"}],
    ["Fabuła i cytat",{story:"Historia postaci",quote:"Cytat / motto"}],
    ["Zapiski autora",{notes:"Notatki i pomysły (pomijane w wydruku)"}]
  ];
  const basic=["name","alias","race","species","job","gear","fight","trait","relations"];
  const fields=Object.assign({},...groups.map(g=>g[1]));
  const choices={
    race:["Człowiek","Elf","Krasnolud","Nocny Elf","Bestiolud","Półelf","Półkrasnolud","Ork","Półdemon"],
    species:["Wilk","Lis","Niedźwiedź","Kot","Ptak"],
    job:["Wojownik","Mag","Łowca","Złodziej / Łotrzyk","Kapłan","Druid","Paladyn","Alchemik","Zaklinacz Bestii","Mnich","Rycerz","Bard","Zabójca","Runiczny Wojownik"],
    distance:["Bliski","Średni","Daleki"]
  };
  const skills=["Berserker","Runiczny Cios","Aura Energii","Leczenie Rany","Magiczna Strzała","Kamienna Skóra","Zatruty Cios","Taniec Cienia","Wzywanie Bestii"];
  function total(d){return Object.keys(stats).reduce((n,k)=>n+d[k],0);}
  function clean(raw){
    if(raw?.format!=="calion-1"||typeof raw.full!=="boolean")throw Error("Nieznany format karty.");
    const d={format:"calion-1",full:raw.full};
    for(const k of Object.keys(fields)){
      const v=raw[k];
      if(Object.hasOwn(stats,k)){
        if(!Number.isInteger(v)||v<3||v>15)throw Error("Wartości cech muszą mieścić się w zakresie 3–15.");
        d[k]=v;
      }else if(v!=null){
        if(typeof v!=="string"||v.length>(k==="story"?30000:3000))throw Error("Sprawdź pole „"+fields[k]+"”.");
        d[k]=v;
      }
    }
    if(total(d)>40)throw Error("Przekroczono pulę punktów.");
    if(raw.portrait){
      if(typeof raw.portrait!=="string"||raw.portrait.length>500000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(raw.portrait))throw Error("Błędny format portretu.");
      d.portrait=raw.portrait;
    }
    return d;
  }
  function blank(full){
    return {format:"calion-1",full,...Object.fromEntries(Object.keys(stats).map(k=>[k,3]))};
  }
  if(typeof module!=="undefined"){module.exports={clean,total,blank};return;}
  const $=s=>document.querySelector(s),box=$("#scribe"),host=$("#drafts");
  const uid=()=>window.CalionAuth?.getUser()?.id;
  let owner,drafts={},current,notice,storeKey,previous;
  function el(tag,text,cls){
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  }
  function btn(label,fn){
    const b=el("button",label);b.type="button";b.onclick=fn;return b;
  }
  function bar(...nodes){const row=el("div",null,"quill-bar");row.append(...nodes);return row;}
  function save(){
    if(!owner||owner!==uid())return;
    try{
      if(localStorage.getItem(storeKey)!==previous){
        notice.textContent="Szkice zmieniły się w innej karcie. Wyeksportuj bieżący JSON i odśwież stronę.";
        return;
      }
      const next=JSON.stringify(drafts);
      localStorage.setItem(storeKey,next);previous=next;
      notice.textContent="Zapisano na tym urządzeniu.";
    }catch{notice.textContent="Nie udało się zapisać. Wyeksportuj JSON przed zamknięciem.";}
  }
  function sync(){
    if(owner===uid())return;
    owner=uid();box.close();box.replaceChildren();host.replaceChildren();
    drafts={};current=null;
    if(!owner)return;
    storeKey="calion-drafts-v1-"+owner;
    try{
      previous=localStorage.getItem(storeKey);
      const data=JSON.parse(previous||"{}");
      for(const [id,d] of Object.entries(data))if(/^[a-f0-9-]{36}$/.test(id))drafts[id]=clean(d);
    }catch{
      host.append(el("p","Nie udało się odczytać szkiców. Sprawdź pamięć przeglądarki."));
      return;
    }
    renderList();
  }
  function renderList(){
    host.replaceChildren();
    if(!owner)return;
    const add=btn("＋ Stwórz postać",()=>choose());
    const file=el("input");file.type="file";file.accept=".json,application/json";file.hidden=true;
    const message=el("p");message.setAttribute("role","status");
    file.onchange=async()=>{
      const f=file.files[0],user=owner;file.value="";
      if(!f||f.size>1200000){message.textContent="Wybierz kartę JSON do 1,2 MB.";return;}
      try{
        const data=clean(JSON.parse(await f.text()));
        if(user===owner&&owner===uid())create(data);
      }catch{message.textContent="Nieprawidłowa karta Calionu. Szkice pozostały bez zmian.";}
    };
    host.append(el("h3","Szkice na tym urządzeniu"),el("p","Szkice są w tej przeglądarce. Nie są publikowane ani wysyłane do redakcji. Plik JSON zawiera również notatki."),
      bar(add,btn("Importuj JSON",()=>file.click()),file),message);
    for(const [id,d] of Object.entries(drafts)){
      const edit=btn((d.name||"Bez imienia")+" · "+(d.full?"rozbudowana":"podstawowa"),()=>{current=id;editor();});
      const remove=btn("Usuń",()=>{
        if(!confirm("Usunąć lokalny szkic „"+(d.name||"Bez imienia")+"”?"))return;
        delete drafts[id];renderList();save();
      });
      host.append(bar(edit,remove));
    }
    notice=el("p");host.append(notice,el("h3","Postacie przypisane przez redakcję"));
  }
  function header(title){
    const head=el("header"),h=el("h2",title);h.id="scribe-title";
    const close=btn("×",()=>box.close());close.setAttribute("aria-label","Zamknij");
    head.append(h,close);
    const page=el("div",null,"quill-page");
    box.replaceChildren(head,page);
    if(!box.open)box.showModal();
    box.scrollTop=0;close.focus({preventScroll:true});return page;
  }
  function choose(){
    const page=header("Stwórz postać");
    page.append(el("p","Wybierz szablon. Krótszą kartę możesz później rozbudować."),
      btn("Podstawowy · 8 pól",()=>create(blank(false))),el("p","Imię, pseudonim, klasa, rasa, ekwipunek, styl walki, charakter i relacje."),
      btn("Rozbudowany · pełna karta RPG",()=>create(blank(true))),el("p","Dodatkowo cechy, zdolności, wygląd, reputacja, historia i notatki."));
  }
  function create(d){current=crypto.randomUUID();drafts[current]=d;editor();save();}
  function download(d){
    const a=el("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:"application/json"}));
    a.download="Calion-"+(d.name||"szkic").slice(0,60).replace(/[^\p{L}0-9-]/gu,"_")+".json";
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function counters(d,section){
    const line=el("p"),controls=[];
    line.setAttribute("aria-live","polite");section.append(line);
    function refresh(){
      line.textContent="Pozostało "+(40-total(d))+" z 40 punktów · zakres 3–15";
      for(const [k,out,minus,plus] of controls){
        out.textContent=d[k];minus.disabled=d[k]<=3;plus.disabled=d[k]>=15||total(d)>=40;
      }
    }
    for(const [k,label] of Object.entries(stats)){
      const change=by=>{d[k]+=by;refresh();save();};
      const minus=btn("−",()=>change(-1)),plus=btn("+",()=>change(1)),out=el("b");
      minus.setAttribute("aria-label","Zmniejsz "+label);plus.setAttribute("aria-label","Zwiększ "+label);
      controls.push([k,out,minus,plus]);section.append(bar(el("span",k+" · "+label),minus,out,plus));
    }
    section.append(btn("Zresetuj cechy",()=>{for(const k in stats)d[k]=3;refresh();save();}));refresh();
  }
  function portrait(d,page){
    const img=el("img"),input=el("input"),msg=el("p");
    img.alt="Portret";input.type="file";input.accept="image/png,image/jpeg,image/webp";
    input.setAttribute("aria-label","Portret postaci");
    function show(){img.hidden=!d.portrait;if(d.portrait)img.src=d.portrait;}
    show();
    input.onchange=async()=>{
      const f=input.files[0];if(!f)return;
      try{
        if(f.size>8000000||!/^image\/(png|jpeg|webp)$/.test(f.type))throw Error();
        const pic=await createImageBitmap(f);
        const canvas=el("canvas"),ratio=Math.min(1,512/Math.max(pic.width,pic.height));
        canvas.width=Math.max(1,Math.round(pic.width*ratio));canvas.height=Math.max(1,Math.round(pic.height*ratio));
        canvas.getContext("2d").drawImage(pic,0,0,canvas.width,canvas.height);pic.close();
        if(!input.isConnected||input.files[0]!==f)return;
        const url=canvas.toDataURL("image/jpeg",.82);
        if(url.length>500000)throw Error();
        d.portrait=url;msg.textContent="";show();save();
      }catch{msg.textContent="Wybierz mniejszy obraz JPG, PNG lub WebP do 8 MB.";}
    };
    page.append(img,el("p","Portret (opcjonalny)"),input,btn("Usuń portret",()=>{input.value="";delete d.portrait;show();save();}),msg);
  }
  function editor(){
    const d=drafts[current],page=header(d.full?"Karta rozbudowana":"Karta podstawowa");
    notice=el("small","Szkic lokalny · zapis automatyczny");notice.setAttribute("role","status");
    const actions=bar(btn("Podgląd i PDF",()=>preview(d)),btn("Eksport JSON",()=>download(d)));
    if(!d.full)actions.append(btn("Rozbuduj kartę",()=>{d.full=true;editor();save();}));
    page.append(actions,notice);
    const labels={};
    for(const [title,group] of groups){
      const keys=Object.keys(group).filter(k=>d.full||basic.includes(k));if(!keys.length)continue;
      const section=el(d.full?"details":"div");page.append(section);
      if(d.full){section.open=title==="Dane postaci";section.append(el("summary",title));}
      if(group===stats){counters(d,section);continue;}
      if(keys.includes("name"))portrait(d,section);
      if(keys.includes("skill1"))section.append(el("p","Wybierz lub opisz 1–3 zdolności specjalne."));
      for(const k of keys){
        const label=labels[k]=el("label",group[k]);section.append(label);
        const options=choices[k]||(k.startsWith("skill")?skills:null);
        const field=el(options||group===groups[0][1]?"input":"textarea");
        field.value=d[k]||"";field.maxLength=k==="story"?30000:3000;
        if(field.tagName==="TEXTAREA")field.rows=k==="story"?8:2;
        field.name=k;
        if(options){
          const list=el("datalist");list.id="opts-"+k;
          for(const text of options)list.append(new Option(text,text));
          field.setAttribute("list",list.id);field.placeholder="Wybierz lub wpisz własną wartość";section.append(list);
        }
        label.append(field);
        field.oninput=()=>{d[k]=field.value;if(k==="race")species();save();};
      }
    }
    function species(){labels.species.hidden=d.race?.trim().toLowerCase()!=="bestiolud";}
    species();
    page.append(bar(btn("Podgląd i PDF",()=>preview(d)),btn("Zapisz szkic",()=>{save();box.scrollTop=0;})));
  }
  function preview(d){
    const page=header("Podgląd karty"),sheet=el("article",null,"quill-sheet");
    const print=btn("Drukuj / Zapisz PDF",()=>{
      const copy=sheet.cloneNode(true);copy.id="calion-print";
      document.querySelector("#calion-print")?.remove();document.body.append(copy);
      window.addEventListener("afterprint",()=>copy.remove(),{once:true});window.print();
    });
    page.append(bar(btn("Wróć do edycji",editor),print,btn("Eksport JSON",()=>download(d))),
      el("p","W oknie drukowania wybierz zapis jako PDF. Notatki autora zostaną pominięte."),sheet);
    if(d.portrait){const img=el("img");img.src=d.portrait;img.alt="Portret";sheet.append(img);}
    sheet.append(el("h2",d.name||"Bez imienia"));
    if(d.full&&(total(d)!==40||![d.skill1,d.skill2,d.skill3].some(s=>s?.trim())))sheet.append(el("p","Szkic · rozdziel 40 punktów i wpisz przynajmniej jedną zdolność."));
    for(const [title,group] of groups){
      const keys=Object.keys(group).filter(k=>k!=="notes"&&k!=="name"&&(d.full||basic.includes(k))&&d[k]&&(k!=="species"||d.race?.trim().toLowerCase()==="bestiolud"));
      if(!keys.length)continue;
      sheet.append(el("h3",title));
      for(const k of keys){const p=el("p");p.append(el("b",group[k]+" · "),String(d[k]));sheet.append(p);}
    }
  }
  box.addEventListener("close",()=>{box.replaceChildren();if(owner)renderList();});
  window.CalionCreator={init(entries){
    choices.origin=entries.filter(e=>e.cat==="swiat").map(e=>e.title);
    choices.team=["Niezależny",...entries.filter(e=>e.cat==="frakcje").map(e=>e.title)];
    sync();window.addEventListener("calion:authchange",sync);
  }};
})();
