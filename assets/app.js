(function calionPortal(){
  "use strict";
  const sections={
    swiat:{kicker:"ATLAS CALIONU / ODKRYWAJ",title:"Świat i <em>krainy.</em>",desc:"Od gwarnego portu Calionu po chłodne góry Durnhollow. Poznaj miejsca, do których prowadzą szlaki i te, których nie pokazuje żadna mapa."},
    historia:{kicker:"ZAPISKI KRONIKARZY / OŚ CZASU",title:"Kroniki <em>Calionu</em>",desc:"Wojny, rozejmy, dawne tajemnice i wydarzenia, które ukształtowały Calion. Prześledź drogę od Wielkiej Wojny z Demonami do obecnej ery."},
    postacie:{kicker:"KSIĘGA POSZUKIWACZY",title:"Postacie <em>Calionu</em>",desc:"Od stołów Gildii po zaułki portu. Poznaj tych, którzy tworzą historię miasta."},
    bestiariusz:{kicker:"DZIENNIK ŁOWCY",title:"Bestiariusz <em>Calionu</em>",desc:"Dzikie zwierzęta, potwory i niepokojące osobliwości, jakie można napotkać poza miejskimi murami."},
    frakcje:{kicker:"WŁADZA / GILDIE / TAJEMNICE",title:"Frakcje i <em>drużyny</em>",desc:"Kto strzeże miasta, kto szuka przygód, a kto działa w cieniu? Poznaj siły kształtujące oblicze królestwa."},
    biblioteka:{kicker:"CZYTELNIA / GILDIA POSZUKIWACZY",title:"Biblioteka <em>Gildii</em>",desc:"Wybierz księgę lub zwój. Historie i legendy zawierają wydarzenia fabularne. Zakładka pamięta miejsce lektury na tym urządzeniu."},
    rasy:{kicker:"LUDY ŚWIATA / KOMPENDIUM",title:"Rasy i <em>ludy</em>",desc:"Calion zamieszkują przedstawiciele różnych ludów, których historie splatają się na ulicach miast i szlakach przygód."},
    gry:{kicker:"KARCZEMNY STÓŁ GIER",title:"Gry <em>Calionu</em>",desc:"Wybierz grę, rozegraj partię w przeglądarce i zajrzyj na tablicę chwały."}
  };
  const characterGroups=[
    {id:"najemnicy",title:"Najemnicy",description:"Łowcy zleceń, członkowie drużyn i wolni najemnicy działający w Calionie."},
    {id:"straz",title:"Straż Miejska",description:"Dowódcy i strażnicy pełniący służbę w Calionie."},
    {id:"polswiatek",title:"Półświatek",description:"Złodzieje i osoby związane z działalnością w cieniu."},
    {id:"rzemieslnicy",title:"Rzemieślnicy",description:"Twórcy, mistrzowie warsztatu i współpracownicy Gildii."},
    {id:"mieszkancy",title:"Mieszkańcy",description:"Mieszkańcy Calionu i okolic niezależnie od zawodu, niewymienieni w innych działach."},
    {id:"pozostali",title:"Pozostałe akta",description:"Osoby, których przynależność nie została jeszcze ustalona."}
  ];
  const characterCollator=new Intl.Collator("pl",{sensitivity:"base",numeric:true});
  let selectedCharacterGroup="wszystkie";
  function characterGroup(entry){
    if(entry.category)return "custom:"+entry.category;
    // Stare wpisy "poszukiwacze" też trafiają do Najemników.
    if(entry.characterGroup==="poszukiwacze")return "najemnicy";
    if(entry.characterGroup==="medycy")return "mieszkancy";
    if(entry.id==="lusianne-aerinvale"&&(entry.characterGroup==="pozostali"||!entry.characterGroup))return "mieszkancy";
    return characterGroups.some(group=>group.id===entry.characterGroup)?entry.characterGroup:"pozostali";
  }
  function renderCharacterFilters(){
    const nav=$("#character-filters"),buttons=$("#character-filter-buttons");
    nav.hidden=currentSection!=="postacie";
    if(nav.hidden)return;
    buttons.replaceChildren();
    const all=entries.filter(e=>e.cat==="postacie"&&!e.parent);
    const active=characterGroups.filter(g=>all.some(e=>characterGroup(e)===g.id));
    const items=[{id:"wszystkie",title:"Wszystkie"},...active.map(g=>({id:g.id,title:g.title}))];
    for(const item of items){
      const button=document.createElement("button");button.type="button";
      button.className="character-filter";
      button.dataset.group=item.id;
      button.setAttribute("aria-pressed",String(selectedCharacterGroup===item.id));
      const name=document.createElement("span");name.textContent=item.title;
      button.append(name);
      button.addEventListener("click",()=>{
        selectedCharacterGroup=item.id;
        buttons.querySelectorAll(".character-filter").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.group===item.id)));
        renderEntries();
      });
      buttons.append(button);
    }
  }
  function renderCharacterRoster(filtered,grid){
    const groups=selectedCharacterGroup==="wszystkie"?characterGroups:characterGroups.filter(g=>g.id===selectedCharacterGroup);
    for(const group of groups){
      const items=filtered.filter(e=>characterGroup(e)===group.id).sort((a,b)=>characterCollator.compare(a.title,b.title));
      if(!items.length)continue;
      const section=document.createElement("section");section.className="character-group";section.dataset.group=group.id;
      const header=document.createElement("header");header.className="character-group-header";
      const title=document.createElement("h2");title.className="character-group-fancy-title";title.textContent=group.title;
      header.append(title);
      const cards=document.createElement("div");cards.className="character-group-grid";
      for(const e of items)cards.append(createArchiveCard(e));
      section.append(header,cards);grid.append(section);
    }
  }
  const mapNames=['calion','elderon','durnhollow','bagna-milczenia','orklag','vellan'];
  const locationMap=(entry)=>'./assets/images/mapa-'+(mapNames.includes(entry.map)?entry.map:'calion')+'.webp';
  let entries=[],contentReady=false;
  const games=[
    {id:"zagadka",name:"Kto siedzi w karczmie?",type:"Zgadnij postać",desc:"Pięć wskazówek, jeden tajemniczy gość. Nowa zagadka w poniedziałek o 01:00.",version:"Co tydzień · wyniki lokalne",available:true,local:true,icon:"i-crown",cover:"riddle",coverText:"ZAGADKA TYGODNIA"},
    {id:"kalon",name:"Kalon",type:"Karcianka / roguelike PvE",desc:"Karciana wyprawa przez labirynt 7×10. Starcia, zdarzenia, sklepy i kolejne wyzwania w karczemnym świecie Calionu.",version:"0.5.6",available:true,rankingAvailable:true,url:"https://raw.githack.com/The-RozU/Karcianka/dev-mode/index.html",icon:"i-game",cover:"kalon",coverText:"WYPRAWA KART"},
    {id:"survivors",name:"Calion Survivors",type:"Akcja / roguelite",desc:"Walka z falami przeciwników na Zapomnianym Trakcie. Projekt nie jest jeszcze podłączony do portalu.",version:"w przygotowaniu",available:false,icon:"i-sword",cover:"survivors",coverText:"ZAPOMNIANY TRAKT"},
    {"id":"td","name":"Calion Tower Defence","type":"Strategia / tower defense","desc":"Broń traktów Calionu, buduj i ulepszaj wieże oraz odpieraj fale przeciwników w dwóch misjach.","version":"0.0.2","available":true,"rankingAvailable":false,"url":"https://the-rozu.github.io/Calion-TD/","icon":"i-shield","cover":"td","coverText":"OBRONA KRÓLESTWA","help":"Buduj wieże na wyznaczonych miejscach. Rozgrywkę możesz powiększyć na pełny ekran."},
    {"id":"caliobonk","name":"CalioBonk","type":"Akcja / roguelite 3D","desc":"Przemierzaj pogranicze w 3D, walcz z hordami Slime’ów, zdobywaj doświadczenie i wybieraj karty ulepszeń.","version":"0.0.29","available":true,"rankingAvailable":false,"url":"https://the-rozu.github.io/CalioBonk/","icon":"i-sword","cover":"survivors","coverText":"CALIOBONK","help":"Najlepiej grać na komputerze: WSAD, mysz, spacja i Shift. Esc otwiera pauzę."},
    {"id":"endless-horde","name":"Endless Horde","type":"Akcja / survival 2D","desc":"Wylosuj broń na ruletce, rozwijaj Łotrzyka i przetrwaj pięć minut na Zapomnianym Trakcie.","version":"0.0.19","available":true,"rankingAvailable":false,"url":"https://the-rozu.github.io/Endless-Horde/","icon":"i-skull","cover":"td","coverText":"NIEKOŃCZĄCA SIĘ HORDA","help":"Sterowanie: WSAD lub strzałki, a na telefonie joystick dotykowy."}
  ];
  window.CalionGames=games.filter(g=>!g.local).map(({id,name,available,rankingAvailable})=>({id,name,available,rankingAvailable:!!rankingAvailable}));  const $=(sel)=>document.querySelector(sel);
  const home=$("#home-view"),collection=$("#collection-view"),player=$("#play-view"),menu=$("#main-nav");
  const search=$("#archive-search");
  const worldMapPanel=$("#world-map-panel"),mapDialog=$("#map-dialog");
  const escapeHTML=(s)=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const icon=(id)=>'<svg aria-hidden="true"><use href="#'+id+'"></use></svg>';
  let currentSection="",historyEntries=[],selectedHistoryId=null;
  function closeMenu(){
    menu.classList.remove("open");
    $("#menu-toggle").setAttribute("aria-expanded","false");
  }
  function setActiveNav(route){
    document.querySelectorAll("[data-nav]").forEach(a=>{
      const on=a.dataset.nav===route;
      a.classList.toggle("active",on);
      if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    });
  }
  const plan = $("#city-plan");
  const planImage = plan.querySelector("img");
  const zoom = $("#plan-zoom");
  function setPlanZoom(active) {
    plan.classList.toggle("zoomed",active);
    zoom.textContent = active ? "Dopasuj" : "Powiększ";
    planImage.parentElement.scrollTo(0,0);
  }
  function openPlan(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!planImage.hasAttribute("src")) planImage.src="./assets/images/plan-calion.webp";
    plan.showModal();
    setPlanZoom(false);
  }
  function bindPlan(image,entry) {
    if (entry.id==="miasto-calion") {
      image.dataset.cityPlan="";
      image.tabIndex=0;
      image.setAttribute("role","button");
      image.setAttribute("aria-label","Otwórz plan miasta Calion");
      image.title="Otwórz plan miasta Calion";
      image.onclick=openPlan;
      image.onkeydown=event=>{
        if(event.key==="Enter" || event.key===" ") openPlan(event);
      };
    } else if (image.hasAttribute("data-city-plan")) {
      for(const attr of ["data-city-plan","role","tabindex","aria-label","title"]) image.removeAttribute(attr);
      image.onclick=image.onkeydown=null;
    }
  }
  zoom.onclick=planImage.onclick=()=>setPlanZoom(!plan.classList.contains("zoomed"));
  $("#plan-close").onclick=()=>plan.close();
  plan.onclick=event=>{if(event.target===plan)plan.close()};
  window.addEventListener("hashchange",()=>plan.close());
  function createLocationCard(entry){
    const card=document.createElement("a");
    card.className="entry-card world-card";card.href="#/swiat/"+entry.id;
    card.innerHTML='<img class="world-card-map" src="'+locationMap(entry)+'" alt="" width="640" height="400" loading="lazy"><div class="world-card-copy"><span class="entry-tag">'+escapeHTML(entry.tag)+'</span><h3>'+escapeHTML(entry.title)+'</h3><span class="entry-subtitle">'+escapeHTML(entry.sub)+'</span><p>'+escapeHTML(entry.teaser)+'</p><span class="entry-more">POZNAJ MIEJSCE '+icon("i-arrow")+'</span></div>';
    bindPlan(card.querySelector(".world-card-map"),entry);
    const teaser=card.querySelector("p");teaser.replaceChildren();window.CalionRichText.inline(teaser,entry.teaser,true);
    window.CalionTown?.mark(card,entry);
    return card;
  }
  // Decorative marks only. New entries use the book motif by default.
  const marks=new Map(Object.entries({
    gildia:"M5 5h14v14H5z M9 5v14 M12 9h4m-4 4h3",
    "straz-miejska":"M12 2l9 4v6q-1 6-9 10Q4 18 3 12V6z M12 3v18M4 10h16",
    "srebrne-skrzydla":"M12 19L2 5l8 3 2 4 2-4 8-3z M4 11l4 4m12-4-4 4",
    kosciol:"M12 2v20M2 12h20M5 5l14 14M5 19L19 5M12 7l5 5-5 5-5-5z",
    siewcy:"M12 22V10M12 16Q2 16 3 8q9 0 9 8M12 13q0-9 9-9 0 9-9 9",
    "the-boss":"M3 6l5 5 4-8 4 8 5-5-3 12H6z M7 21h10",
    "bialy-kiel":"M5 4l3 15 3-10h2l3 10 3-15z",
    ludzie:"M3 21h18M6 20V9l6-6 6 6v11M10 20v-6h4v6",
    elfy:"M4 20Q1 4 21 3 20 21 4 20zM3 21L16 8m-7 7v-5m3 2h4",
    "nocne-elfy":"M16 3A10 10 0 1 0 21 16 9 9 0 0 1 16 3z M18 6v6m-3-3h6",
    krasnoludy:"M2 18L9 5l4 7 3-5 6 11zM6 11l3 2 3-2M5 21h14",
    orki:"M3 5q0 13 9 15Q21 18 21 5l-5 8H8zM12 3l2 4-2 3-2-3z",
    bestioludzie:"M5 18q7-15 14 0 0 4-7 1-7 3-7-1zM4 9v2M9 5v2m6-2v2m5 2v2",
    poltdemony:"M3 3q0 8 9 7 9 1 9-7 2 12-9 18Q1 15 3 3zM9 14l3 2 3-2",
    wargi:"M3 3l6 4h6l6-4-2 12-7 7-7-7zM7 11l3 2m7-2-3 2m-4 4h4",
    gobliny:"M2 6l6 2 4-4 4 4 6-2-5 12-5 3-5-3zM7 11l3 1m7-1-3 1m-4 5h4",
    wilki:"M3 16q9-12 18 0M5 15l4 6 3-3 3 3 4-6M5 5l2 4m5-7v5m7-2-2 4",
    kosniak:"M3 13a9 9 0 0 1 18 0zM10 13l-2 8h8l-2-8M8 9h1m4-2h1m2 3h1"
  }));
  function archiveMark(id){
    const path=marks.get(id)||marks.get("gildia");
    return '<span class="archive-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="'+path+'"/></svg></span>';
  }
  function createArchiveCard(e){
    if(e.cat==="swiat")return createLocationCard(e);
    const card=document.createElement("button");
    card.type="button";
    if(e.cat==="postacie"){
      card.className="roster-card";
      card.dataset.group=characterGroup(e);
      card.innerHTML='<span class="roster-art" aria-hidden="true"></span>'+
        '<span class="roster-name"></span><span class="roster-role"></span>'+
        '<p></p><span class="roster-read">Otwórz kartę '+icon("i-arrow")+'</span>';
      card.querySelector(".roster-name").textContent=e.title;
      if(e.folio?.number)card.querySelector(".roster-read").firstChild.textContent="Otwórz akta nr "+e.folio.number+" ";
      card.querySelector(".roster-role").textContent=e.sub;
      const art=card.querySelector(".roster-art");
      const portrait=window.CalionPortraits.source(e);
      function showSeal(){
        art.classList.add("roster-seal");
        const seal=document.createElement("span");
        seal.textContent=e.title.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join("").toLocaleUpperCase("pl");
        art.replaceChildren(seal);
      }
      if(portrait){
        const img=document.createElement("img");
        img.alt="";img.loading="lazy";img.decoding="async";
        img.addEventListener("error",showSeal,{once:true});
        img.src=portrait;
        art.append(img);
      }else showSeal();
    }else{
      card.className="entry-card";
      card.innerHTML=archiveMark(e.id)+'<span class="entry-tag">'+escapeHTML(e.category||e.tag)+'</span><h3>'+escapeHTML(e.title)+'</h3><span class="entry-subtitle">'+escapeHTML(e.sub)+'</span><p></p><span class="entry-more">Czytaj wpis '+icon("i-arrow")+'</span>';
    }
    const teaser=card.querySelector("p");teaser.replaceChildren();window.CalionRichText.inline(teaser,e.teaser,true);
    card.addEventListener("click",()=>{
      history.pushState(null,"","#/"+e.cat+"/"+encodeURIComponent(e.id));
      openEntry(e);
    });
    window.CalionTown?.mark(card,e);
    return card;
  }
  const normalize=value=>value.trim().toLocaleLowerCase("pl").normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replaceAll("ł","l").replace(/\s+/g," ");
  const entryText=e=>normalize([e.title,e.sub,e.category,e.tag,e.teaser,...e.body,...(e.rumors||[])].join(" "));
  const gameText=g=>normalize([g.name,g.type,g.desc,g.version].join(" "));
  const indexDialog=$("#world-index"),query=$("#index-query"),results=$("#index-results");
  const labels={swiat:"Atlas",historia:"Kroniki",postacie:"Postacie",bestiariusz:"Bestiariusz",frakcje:"Frakcje",rasy:"Rasy",biblioteka:"Biblioteka",gry:"Gry"};
  let catalog=[];
  function renderIndex(){
    const term=normalize(query.value);
    const matches=term ? catalog.filter(item=>item.text.includes(term))
      .sort((a,b)=>rank(a)-rank(b)) : catalog.filter(item=>["durnhollow","ralfor","wargi","wojny-run","kalon"].includes(item.id));
    function rank(item){
      const title=normalize(item.title);
      return title===term?0:title.startsWith(term)?1:title.includes(term)?2:3;
    }
    $("#index-status").textContent=!term?"Propozycje":matches.length?"Wyniki ("+matches.length+")":"Brak wyników. Spróbuj krótszej frazy.";
    results.replaceChildren();
    for(const item of matches){
      const link=document.createElement("a");
      link.href="#/"+item.cat+"/"+encodeURIComponent(item.id);
      link.innerHTML=icon(item.icon)+'<span></span><small></small>';
      link.querySelector("span").textContent=item.title;
      link.querySelector("small").textContent=labels[item.cat];
      results.append(link);
    }
    results.scrollTop=0;
  }
  $("#index-open").addEventListener("click",()=>{
    renderIndex();
    indexDialog.showModal();
    query.select();
  });
  $("#index-close").addEventListener("click",()=>indexDialog.close());
  query.addEventListener("input",renderIndex);
  query.addEventListener("keydown",event=>{
    if(event.isComposing)return;
    if(event.key==="Enter")results.firstElementChild?.click();
    if(event.key==="ArrowDown"){event.preventDefault();results.firstElementChild?.focus();}
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&menu.classList.contains("open")){closeMenu();$("#menu-toggle").focus();}
    if(event.key==="/"&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!home.hidden&&!$("dialog[open]")&&!event.target.matches("input,textarea,[contenteditable]")){
      event.preventDefault();$("#index-open").click();
    }
  });
  function renderEntries(){
    const term=normalize(search.value);
    const filtered=entries.filter(e=>e.cat===currentSection && (!e.parent||term) && entryText(e).includes(term));
    $("#archive-count").hidden=currentSection==="postacie";
    if(currentSection==="historia"){renderTimeline(filtered);return;}
    const grid=$("#collection-grid");
    grid.replaceChildren();
    if(currentSection==="postacie"){
      const narrowed=selectedCharacterGroup==="wszystkie"?filtered:filtered.filter(e=>characterGroup(e)===selectedCharacterGroup);
      renderCharacterRoster(narrowed,grid);
      $("#empty-message").hidden=narrowed.length!==0;
      return;
    }
    if(["frakcje","biblioteka"].includes(currentSection))window.Registry.shelves(grid,filtered,currentSection,createArchiveCard);
    else for(const e of filtered)grid.append(createArchiveCard(e));
    $("#archive-count").textContent=filtered.length+" "+(filtered.length===1?"WPIS":"WPISÓW");
    $("#empty-message").hidden=filtered.length!==0;
  }
  function historyYear(entry){
    const match=entry.sub.replace(/[–−]/g,"-").match(/-?\d+/);
    return match?Number(match[0]):Infinity;
  }
  function selectHistory(id,reveal=false,record=true){
    const entry=historyEntries.find(e=>e.id===id);if(!entry)return;
    selectedHistoryId=id;
    const points=Array.from(document.querySelectorAll(".history-point"));
    for(const point of points)point.setAttribute("aria-pressed",String(point.dataset.id===id));
    const detail=$("#history-detail");detail.replaceChildren();detail.hidden=false;
    const date=document.createElement("p");date.className="history-date";date.textContent=entry.sub;
    const heading=document.createElement("h2");heading.textContent=entry.title;
    const tag=document.createElement("p");tag.className="history-tag";tag.textContent=entry.category||entry.tag;
    detail.append(date,heading,tag);
    window.CalionRichText.blocks(detail,entry.body);
    window.CalionBook?.decorate(entry,detail,record);
    const at=historyEntries.indexOf(entry);
    $("#history-prev").disabled=at===0;$("#history-next").disabled=at===historyEntries.length-1;
    $("#history-position").textContent=(at+1)+" / "+historyEntries.length;
    if(reveal){const point=points.find(p=>p.dataset.id===id),scroll=$("#history-scroll");
      if(point&&scroll.scrollTo)scroll.scrollTo({left:scroll.scrollLeft+point.getBoundingClientRect().left-scroll.getBoundingClientRect().left-(scroll.clientWidth-point.offsetWidth)/2,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  }
  function stepHistory(direction){
    const at=historyEntries.findIndex(e=>e.id===selectedHistoryId);
    const entry=historyEntries[at+direction];if(entry)selectHistory(entry.id,true);
  }
  function renderTimeline(filtered){
    historyEntries=filtered.slice().sort((a,b)=>historyYear(a)-historyYear(b));
    const track=$("#history-track");track.replaceChildren();
    for(const entry of historyEntries){
      const item=document.createElement("li"),point=document.createElement("button");
      point.type="button";point.className="history-point";point.dataset.id=entry.id;
      point.setAttribute("aria-controls","history-detail");
      point.innerHTML='<span class="history-point-date">'+escapeHTML(entry.sub)+'</span><span class="history-pin" aria-hidden="true">✦</span><strong>'+escapeHTML(entry.title)+'</strong>';
      point.addEventListener("click",()=>selectHistory(entry.id));
      point.addEventListener("keydown",event=>{if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight")return;event.preventDefault();stepHistory(event.key==="ArrowRight"?1:-1);document.querySelector('.history-point[data-id="'+selectedHistoryId+'"]')?.focus({preventScroll:true});});
      window.CalionTown?.mark(point,entry);item.append(point);track.append(item);
    }
    const empty=historyEntries.length===0;
    $(".history-board").hidden=empty;
    $("#archive-count").textContent=historyEntries.length+" "+(historyEntries.length===1?"WYDARZENIE":"WYDARZEŃ");
    $("#empty-message").hidden=!empty;
    $("#history-navigation").hidden=empty;$("#history-scroll").hidden=empty;$("#history-detail").hidden=empty;
    if(empty){$("#history-detail").replaceChildren();return;}
    selectHistory(historyEntries.some(e=>e.id===selectedHistoryId)?selectedHistoryId:historyEntries[0].id,false,false);
  }
  const habitats={
    "cienie-orklag":"Mogiły w lesie Orklag",
    lizardy:"Jaskinie wschodniego Orklagu",
    slime:"Mokradła i ruiny Elderonu",
    gobliny:"Wilgotne ostępy Elderonu",
    szkielety:"Pobojowiska i podziemia",
    wilki:"Północne lasy",
    wargi:"Północne lasy",
    majki:"Pola zbóż o świcie i zmierzchu",
    kosniak:"Górskie jaskinie"
  };
  function fieldNotes(entry){
    if(entry.cat!=="bestiariusz"||!Object.hasOwn(habitats,entry.id))return null;
    const panel=document.createElement("section");panel.className="beast-record";
    const label=document.createElement("strong");
    label.textContent="Miejsce występowania";
    panel.append(label,document.createTextNode(habitats[entry.id]));
    const books={majki:"ostrzezenie-majki",kosniak:"zielnik-kosniak","cienie-orklag":"runy-swiatla"};
    const book=entries.find(x=>x.cat==="biblioteka"&&x.id===books[entry.id]);
    if(book){
      const link=document.createElement("a");
      link.className="field-source";link.href="#/biblioteka/"+book.id;
      link.textContent="Z Biblioteki · "+book.title+" →";
      panel.append(link);
    }
    return panel;
  }
  // Keep the filtered list mounted while following links between dossiers.
  const sheet=$("#character-sheet-dialog");
  const rail=document.createElement("nav");
  rail.className="folio-rail";
  rail.setAttribute("aria-label","Nawigacja po aktach");
  const previous=document.createElement("button"),putAway=sheet.querySelector(".cs-close");
  const connections=document.createElement("button");
  connections.type="button";
  connections.textContent="Powiązania ↓";
  connections.onclick=()=>{
    const roster=sheet.querySelector(".reg-roster");
    roster?.scrollIntoView({block:"start"});
    roster?.querySelector("a")?.focus({preventScroll:true});
  };
  previous.type=putAway.type="button";
  previous.onclick=()=>history.back();
  putAway.textContent="Odłóż kartę ×";
  const seal=document.createElement("span");
  seal.className="guild-seal";
  seal.setAttribute("aria-hidden","true");
  seal.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="24" cy="24" r="20"/><path d="M24 7l3 6-3 17-3-17zM17 25q7 4 14 0m-7 4v9M11 20l5 14 8 4 8-4 5-14-7 4m-12 0-7-4M14 15h4m12 0h4"/></svg>';
  sheet.querySelector(".cs-header").append(seal);
  rail.append(previous,connections,putAway);
  sheet.querySelector(".cs-header").after(rail);
  sheet.addEventListener("click",event=>{
    const a=event.target.closest('a[href^="#/postacie/"]');
    if(!a||event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||a.hash===location.hash)return;
    const target=entries.find(x=>x.cat==="postacie"&&a.hash==="#/postacie/"+encodeURIComponent(x.id));
    if(!target)return;
    event.preventDefault();
    history.replaceState({...history.state,offset:sheet.scrollTop,link:a.hash},"");
    history.pushState({from:$("#cs-name").textContent},"",a.hash);
    openEntry(target);
  });
  function openEntry(entry){
    window.Registry.stop();
    if(entry.cat==="postacie"&&window.CalionCharacterSheet){window.CalionCharacterSheet.open(entry);
      const content=$(".cs-content");content.querySelector(".reg-notes")?.remove();
      window.CalionBook?.decorate(entry,content);window.Registry.annotate(entry,content,entries);
      document.title=entry.title+" | Calion";
      previous.hidden=!history.state?.from;
      connections.hidden=!previous.hidden||!content.querySelector(".reg-roster");
      previous.textContent="← "+(history.state?.from||"");
      const link=[...sheet.querySelectorAll("a")].find(a=>a.hash===history.state?.link);
      (link||sheet.querySelector(".cs-close")).focus({preventScroll:true});
      sheet.scrollTop=history.state?.offset||0;
      return;}
    $("#dialog-tag").textContent=(entry.category||entry.tag)+" / ARCHIWUM CALIONU";
    $("#dialog-title").textContent=entry.title;
    $("#dialog-subtitle").textContent=entry.sub;
    const body=$("#dialog-body");body.replaceChildren();
    window.CalionRichText.blocks(body,entry.body);
    window.CalionBook?.decorate(entry,body);
    if(["frakcje","rasy","biblioteka"].includes(entry.cat))window.Registry.annotate(entry,body,entries);
    const notes=fieldNotes(entry);
    if(notes){
      const tip=body.querySelector("h4:last-of-type");
      if(tip?.textContent.includes("Wskazówki")){
        const advice=document.createElement("aside");
        advice.className="field-tip";
        tip.before(advice);
        const paragraph=tip.nextElementSibling;
        advice.append(tip);
        if(paragraph?.matches("p"))advice.append(paragraph);
      }
      body.prepend(notes);
    }
    const dialog=$("#lore-dialog");
    dialog.dataset.section=entry.cat;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function renderGames(){
    const term=normalize(search.value);
    const filtered=games.filter(g=>gameText(g).includes(term));
    const showMc=!!window.CalionMinecraft&&normalize("Minecraft Calion Better MC BMC6 serwer prywatny").includes(term);
    window.CalionMinecraft?.list(showMc);
    const library=$("#game-library");library.replaceChildren();
    for(const g of filtered){
      const card=document.createElement("article");card.className="game-card";card.dataset.game=g.id;
      card.innerHTML='<div class="game-cover '+g.cover+'"><span class="cover-top">CALION GAMES</span>'+icon(g.icon)+'<span class="cover-bottom">'+escapeHTML(g.coverText)+'</span></div><div class="game-card-content"><div class="game-card-header"><div><span class="entry-tag">'+escapeHTML(g.type)+'</span><h3>'+escapeHTML(g.name)+'</h3></div><span class="game-status '+(g.available?"":"soon")+'">'+(g.available?"GRAJ TERAZ":"W PLANACH")+'</span></div><p>'+escapeHTML(g.desc)+'</p><div class="game-meta">STATUS: '+escapeHTML(g.version)+'</div></div>';
      const wrap=card.querySelector(".game-card-content");
      if(g.available){
        const actions=document.createElement("div");actions.className="game-card-actions";
        const a=document.createElement("a");a.className="button button-primary";a.href="#/gry/"+g.id;a.innerHTML=icon("i-game")+" URUCHOM GRĘ "+icon("i-arrow");
        const ranking=document.createElement("button");ranking.type="button";ranking.className="button button-outline";ranking.textContent=g.rankingAvailable?"RANKING":"RANKING WKRÓTCE";
        ranking.addEventListener("click",()=>window.CalionGameHub?.showBoard(g.id,true));
        actions.append(a);if(!g.local)actions.append(ranking);wrap.append(actions);
      }else{
        const span=document.createElement("span");span.className="button button-outline";span.setAttribute("aria-label","Gra w przygotowaniu");span.textContent="W PRZYGOTOWANIU";wrap.append(span);
      }
      library.append(card);
    }
    const total=filtered.length+Number(showMc);
    $("#archive-count").textContent=total+" "+(total===1?"TYTUŁ":total>=2&&total<=4?"TYTUŁY":"TYTUŁÓW");
    $("#empty-message").hidden=total!==0;
  }
  function loadCollection(section){
    const s=sections[section];
    window.CalionBook?.atmosphere(section);
    currentSection=section;
    collection.dataset.section=section;
    collection.classList.toggle("guild-page",section!=="swiat");
    collection.classList.toggle("world-atlas",section==="swiat");
    collection.classList.toggle("history-chronicles",section==="historia");
    collection.classList.toggle("lore-collection",["postacie","bestiariusz","frakcje","rasy","biblioteka"].includes(section));
    collection.classList.toggle("character-roster",section==="postacie");
    $("#collection-eyebrow").textContent=s.kicker;
    $("#collection-title").innerHTML=s.title;
    $("#collection-desc").textContent=s.desc;
    search.value="";
    selectedCharacterGroup="wszystkie";
    renderCharacterFilters();
    worldMapPanel.hidden=section!=="swiat";
    search.placeholder=section==="gry"?"Szukaj gier...":section==="postacie"?"Szukaj po imieniu, roli lub opisie…":"Szukaj w archiwum...";
    $("#archive-count").hidden=section==="postacie";
    $("#game-library").hidden=section!=="gry";
    $("#calion-leaderboards").hidden=section!=="gry";
    $("#collection-grid").hidden=section==="gry"||section==="historia";
    $("#history-timeline").hidden=section!=="historia";
    if(section==="gry")renderGames();else renderEntries();
  }
  function launchGame(id){
    const game=games.find(g=>g.id===id && g.available);if(!game)return false;
    $("#player-title").textContent=game.name;
    $("#player-desc").textContent=game.desc;
    $("#game-port-help").textContent=game.help||"Na telefonie Kalon najlepiej działa po obróceniu ekranu poziomo.";
    $("#player-tag").textContent="GRA PRZEGLĄDARKOWA / "+game.type.toLocaleUpperCase("pl");
    const frame=$("#game-iframe");frame.title=game.name+" — gra Calionu";
    window.CalionGameHub?.launch(game);
    if(frame.getAttribute("src")!==game.url)frame.setAttribute("src",game.url);
    else $("#game-frame-status").hidden=true;
    $("#external-game-link").href=game.url;
    $("#external-game-link").hidden=false;
    return true;
  }
  function renderLocation(entry){
    $("#location-title").textContent=entry.title;
    $("#location-tag").textContent=entry.category||entry.tag;
    $("#location-subtitle").textContent=entry.sub;
    const map=$("#location-map");map.src=locationMap(entry);
    bindPlan(map,entry);
    const caption=map.parentElement.querySelector("figcaption");
    caption.textContent="Fragment mapy okolic Calionu";
    if(entry.id==="miasto-calion"){
      const button=document.createElement("button");
      button.type="button";
      button.className="atlas-paper-button";
      button.textContent="Otwórz plan miasta Calion ↗";
      button.onclick=openPlan;
      caption.replaceChildren(button);
    }
    map.alt="Fragment mapy okolic "+(entry.id==="miasto-calion"?"Calionu":entry.title);
    const body=$("#location-body");body.replaceChildren();
    window.CalionRichText.blocks(body,entry.body);
    window.CalionBook?.decorate(entry,body);
    const parent=entries.find(e=>e.id===entry.parent);
    const back=$("#location-back");back.href=parent?"#/swiat/"+parent.id:"#/swiat";
    back.textContent=parent?"← Wróć do "+parent.title:"← Wróć do atlasu świata";
    const children=entries.filter(e=>e.parent===entry.id);
    const related=$("#location-related-grid");related.replaceChildren();
    for(const child of children)related.append(createLocationCard(child));
    $("#location-related").hidden=children.length===0;
    document.title=entry.title+" | Atlas Calionu";
  }
  function router(){
    if(!contentReady)return;
    window.CalionBook?.route();
    let parts;
    try{parts=location.hash.slice(1).split("/").filter(Boolean).map(decodeURIComponent);}
    catch{location.replace("#/");return;}
    if(indexDialog.open)indexDialog.close();
    const route=parts[0]||"start";
    const sub=parts[1];
    const locationEntry=route==="swiat" && sub?entries.find(e=>e.cat==="swiat" && e.id===sub):null;
    if(route==="swiat" && sub && !locationEntry){location.replace("#/swiat");return;}
    $("#location-view").hidden=!locationEntry;
    const daily=route==="gry"&&sub==="zagadka";
    $("#riddle").hidden=!daily;
    const gameAvailable=route==="gry" && sub && games.some(g=>g.id===sub && g.available);
    const valid=route==="start"||Object.hasOwn(sections,route);
    if(!valid){location.hash="#/";return;}
    const keepRoster=route==="postacie"&&currentSection===route&&!collection.hidden;
    const mcPage=!!window.CalionMinecraft&&route==="gry"&&sub==="minecraft";
    window.CalionMinecraft?.route(mcPage);
    home.hidden=route!=="start";collection.hidden=mcPage||route==="start"||Boolean(gameAvailable)||Boolean(locationEntry);player.hidden=!gameAvailable||daily;
    if(!gameAvailable||daily)$("#game-iframe").removeAttribute("src");
    if(mcPage){document.title="Minecraft | Calion";}
    else if(locationEntry){renderLocation(locationEntry);}
    else if(daily){window.CalionTown.play();document.title="Kto siedzi w karczmie? | Calion";}
    else if(gameAvailable){launchGame(sub);document.title=games.find(g=>g.id===sub).name+" | Calion";}
    else{

      if(route!=="start"){if(!keepRoster)loadCollection(route);document.title=sections[route].kicker.split("/")[0].trim()+" | Calion";}
      else document.title="Karczma Calionu | Kroniki świata";
    }
    if(keepRoster&&sheet.open&&sub){
      const person=entries.find(x=>x.cat===route&&x.id===sub);
      if(person){openEntry(person);return;}
    }
    const loreDialog=$("#lore-dialog");if(loreDialog.open)loreDialog.close();
    window.CalionCharacterSheet?.close();
    if(mapDialog.open)mapDialog.close();
    setActiveNav(route);closeMenu();if(!keepRoster)window.scrollTo(0,0);
    if(locationEntry)$("#location-title").focus({preventScroll:true});
    const target=sub&&entries.find(e=>e.cat===route&&e.id===sub);
    if(!target||locationEntry)return;
    document.title=target.title+" | Calion";
    if(route==="historia"){
      selectHistory(target.id,true);
      $("#history-timeline").scrollIntoView();
    }else{
      openEntry(target);
    }
  }
  // Closing a linked record leaves the underlying collection in place.
  for(const dialog of [$("#lore-dialog"),$("#character-sheet-dialog")]){
    dialog?.addEventListener("close",()=>{
      if(!dialog.open&&location.hash.startsWith("#/"+currentSection+"/")&&
         ["postacie","bestiariusz","frakcje","rasy","biblioteka"].includes(currentSection)&&!$("dialog[open]")){
        history.replaceState(null,"","#/"+currentSection);
        document.title=sections[currentSection].kicker.split("/")[0].trim()+" | Calion";
      }
    });
  }
  $("#map-expand").addEventListener("click",()=>mapDialog.showModal());
  $("#map-close").addEventListener("click",()=>mapDialog.close());
  mapDialog.addEventListener("click",event=>{if(event.target===mapDialog)mapDialog.close()});
  menu.addEventListener("click",event=>{if(event.target.closest("a"))closeMenu();});
  document.addEventListener("click",event=>{
    if(menu.classList.contains("open")&&!event.target.closest(".header-inner"))closeMenu();
  });
  $("#menu-toggle").addEventListener("click",()=>{const open=menu.classList.toggle("open");$("#menu-toggle").setAttribute("aria-expanded",String(open));});
  $("#history-prev").addEventListener("click",()=>stepHistory(-1));
  $("#history-next").addEventListener("click",()=>stepHistory(1));
  search.addEventListener("input",()=>currentSection==="gry"?renderGames():renderEntries());
  $("#dialog-close").addEventListener("click",()=>$("#lore-dialog").close());
  $("#dialog-close-bottom").addEventListener("click",()=>$("#lore-dialog").close());
  $("#lore-dialog").addEventListener("click",e=>{if(e.target===$("#lore-dialog"))$("#lore-dialog").close();});
  $("#fullscreen-button").addEventListener("click",async()=>{
    const shell=$("#game-frame-shell");
    try{if(document.fullscreenElement)await document.exitFullscreen();else if(shell.requestFullscreen)await shell.requestFullscreen();else alert("Twoja przeglądarka nie obsługuje pełnego ekranu.");}
    catch(e){console.warn("Pełny ekran niedostępny:",e);alert("Nie udało się włączyć pełnego ekranu. Możesz otworzyć grę w osobnej karcie.");}
  });
  document.addEventListener("fullscreenchange",()=>{$("#fullscreen-button").innerHTML=icon("i-expand")+(document.fullscreenElement?" ZAMKNIJ PEŁNY EKRAN":" PEŁNY EKRAN");});
  window.addEventListener("hashchange",router);
  async function loadContent(){
    const error=$("#content-load-error");error.hidden=true;
    try{
      const response=await fetch('./assets/content.json',{cache:'no-store'});
      if(!response.ok)throw new Error('content unavailable');
      const data=await response.json();
      if(data.schemaVersion!==1||!Array.isArray(data.entries)||!data.entries.every(e=>e&&typeof e.id==='string'&&typeof e.title==='string'&&Array.isArray(e.body)))throw new Error('invalid content');
      entries=data.entries;contentReady=true;
      for(const name of new Set(entries.filter(e=>e.cat==="postacie"&&e.category).map(e=>e.category))){
        characterGroups.push({id:"custom:"+name,title:name});
      }
      window.CalionBook?.init(entries);
      window.CalionTown.init(data,games);
      window.CalionCreator.init(entries);
      const icons={swiat:"i-map",historia:"i-book",postacie:"i-crown",frakcje:"i-shield",bestiariusz:"i-skull",rasy:"i-book",biblioteka:"i-book"};
      catalog=entries.map(e=>({id:e.id,title:e.title,cat:e.cat,icon:icons[e.cat],text:entryText(e)}))
        .concat(games.filter(g=>g.available).map(g=>({id:g.id,title:g.name,cat:"gry",icon:g.icon,text:gameText(g)})));
      $("#index-open").disabled=false;
      if(/^0\.0\.[0-9]+$/.test(data.version))document.querySelectorAll('[data-content-version]').forEach(el=>{el.textContent=el.textContent.replace(/0\.0\.[0-9]+/g,data.version);});
      router();
    }catch{error.hidden=false;}
  }
  $("#content-retry").addEventListener('click',loadContent);
  loadContent();
})();
