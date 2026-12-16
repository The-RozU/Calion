(function calionPortal(){
  "use strict";
  const sections={
    swiat:{kicker:"ATLAS CALIONU / ODKRYWAJ",title:"Świat i <em>krainy.</em>",desc:"Od gwarnego portu Calionu po chłodne góry Durnhollow. Poznaj miejsca, do których prowadzą szlaki i te, których nie pokazuje żadna mapa."},
    historia:{kicker:"ZAPISKI KRONIKARZY / OŚ CZASU",title:"Kroniki <em>historii.</em>",desc:"Wojny, rozejmy, dawne tajemnice i wydarzenia, które ukształtowały Calion. Prześledź drogę od Wielkiej Wojny z Demonami do obecnej ery."},
    postacie:{kicker:"BIOGRAFIE / ZNANI I NIEZNANI",title:"Postacie <em>Calionu.</em>",desc:"Poznaj postacie, których losy splatają się na ulicach miasta, przy gildyjnych stołach i na szlakach Calionu."},
    bestiariusz:{kicker:"ZAGROŻENIA / BESTIARIUSZ",title:"Cienie i <em>stworzenia.</em>",desc:"Dzikie zwierzęta, potwory i niepokojące osobliwości, jakie można napotkać poza miejskimi murami."},
    frakcje:{kicker:"WŁADZA / GILDIE / TAJEMNICE",title:"Frakcje i <em>organizacje.</em>",desc:"Kto strzeże miasta, kto szuka przygód, a kto działa w cieniu? Poznaj siły kształtujące oblicze królestwa."},
    rasy:{kicker:"LUDY ŚWIATA / KOMPENDIUM",title:"Rasy i <em>ludy.</em>",desc:"Calion zamieszkują przedstawiciele różnych ludów, których historie splatają się na ulicach miast i szlakach przygód."},
    gry:{kicker:"CALION GAMES / GRAJ W PRZEGLĄDARCE",title:"Twoja <em>przygoda.</em>",desc:"Wszystkie gry osadzone w uniwersum Calionu. Uruchom wybrany tytuł tutaj, bez instalacji, a potem rozwiń go na pełny ekran."}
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
    {id:"kalon",name:"Kalon",type:"Karcianka / roguelike PvE",desc:"Karciana wyprawa przez labirynt 7×10. Starcia, zdarzenia, sklepy i kolejne wyzwania w karczemnym świecie Calionu.",version:"0.5.6",available:true,rankingAvailable:true,url:"https://raw.githack.com/The-RozU/Karcianka/dev-mode/index.html",icon:"i-game",cover:"kalon",coverText:"WYPRAWA KART"},
    {id:"survivors",name:"Calion Survivors",type:"Akcja / roguelite",desc:"Walka z falami przeciwników na Zapomnianym Trakcie. Projekt nie jest jeszcze podłączony do portalu.",version:"w przygotowaniu",available:false,icon:"i-sword",cover:"survivors",coverText:"ZAPOMNIANY TRAKT"},
    {"id":"td","name":"Calion Tower Defence","type":"Strategia / tower defense","desc":"Broń traktów Calionu, buduj i ulepszaj wieże oraz odpieraj fale przeciwników w dwóch misjach.","version":"0.0.2","available":true,"rankingAvailable":false,"url":"https://the-rozu.github.io/Calion-TD/","icon":"i-shield","cover":"td","coverText":"OBRONA KRÓLESTWA","help":"Buduj wieże na wyznaczonych miejscach. Rozgrywkę możesz powiększyć na pełny ekran."},
    {"id":"caliobonk","name":"CalioBonk","type":"Akcja / roguelite 3D","desc":"Przemierzaj pogranicze w 3D, walcz z hordami Slime’ów, zdobywaj doświadczenie i wybieraj karty ulepszeń.","version":"0.0.29","available":true,"rankingAvailable":false,"url":"https://the-rozu.github.io/CalioBonk/","icon":"i-sword","cover":"survivors","coverText":"CALIOBONK","help":"Najlepiej grać na komputerze: WSAD, mysz, spacja i Shift. Esc otwiera pauzę."},
    {"id":"endless-horde","name":"Endless Horde","type":"Akcja / survival 2D","desc":"Wylosuj broń na ruletce, rozwijaj Łotrzyka i przetrwaj pięć minut na Zapomnianym Trakcie.","version":"0.0.19","available":true,"rankingAvailable":false,"url":"https://the-rozu.github.io/Endless-Horde/","icon":"i-skull","cover":"td","coverText":"NIEKOŃCZĄCA SIĘ HORDA","help":"Sterowanie: WSAD lub strzałki, a na telefonie joystick dotykowy."}
  ];
  window.CalionGames=games.map(({id,name,available,rankingAvailable})=>({id,name,available,rankingAvailable:!!rankingAvailable}));  const $=(sel)=>document.querySelector(sel);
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
  function createLocationCard(entry){
    const card=document.createElement("a");
    card.className="entry-card world-card";card.href="#/swiat/"+entry.id;
    card.innerHTML='<img class="world-card-map" src="'+locationMap(entry)+'" alt="" width="640" height="400" loading="lazy"><div class="world-card-copy"><span class="entry-tag">'+escapeHTML(entry.tag)+'</span><h3>'+escapeHTML(entry.title)+'</h3><span class="entry-subtitle">'+escapeHTML(entry.sub)+'</span><p>'+escapeHTML(entry.teaser)+'</p><span class="entry-more">POZNAJ MIEJSCE '+icon("i-arrow")+'</span></div>';
    const teaser=card.querySelector("p");teaser.replaceChildren();window.CalionRichText.inline(teaser,entry.teaser,true);
    return card;
  }
  function createArchiveCard(e){
    if(e.cat==="swiat")return createLocationCard(e);
    const card=document.createElement("button");
    card.type="button";card.className="entry-card";
    card.innerHTML='<span class="entry-tag">'+escapeHTML(e.tag)+'</span><h3>'+escapeHTML(e.title)+'</h3><span class="entry-subtitle">'+escapeHTML(e.sub)+'</span><p>'+escapeHTML(e.teaser)+'</p><span class="entry-more">OTWÓRZ KRONIKĘ '+icon("i-arrow")+'</span>';
    if(e.cat==="postacie"){
      card.classList.add("character-card-preview");
      const portrait=window.CalionPortraits.source(e);
      if(e.portrait)card.classList.add("character-card-custom-portrait");
      if(e.id==="ralfor")card.classList.add("character-card-ralfor");
      const initials=e.title.trim().split(/\s+/).slice(0,2).map(word=>word.charAt(0)).join("").toLocaleUpperCase("pl")||"✥";
      const emptyPortrait='<span class="character-portrait-slot character-portrait-empty" aria-hidden="true"><span class="character-portrait-monogram">'+escapeHTML(initials)+'</span><small>WIZERUNEK NIEZNANY</small></span>';
      const portraitBox=portrait?'<span class="character-portrait-slot has-portrait" aria-hidden="true"><img src="'+escapeHTML(portrait)+'" alt="" loading="lazy" decoding="async"></span>':emptyPortrait;
      card.innerHTML=portraitBox+'<div class="character-card-copy"><span class="character-mini-label">Z REJESTRU GILDII</span><h3>'+escapeHTML(e.title)+'</h3><span class="entry-subtitle">'+escapeHTML(e.sub)+'</span><p>'+escapeHTML(e.teaser)+'</p><span class="entry-more">CZYTAJ AKTA '+icon("i-arrow")+'</span></div>';
    }
    if(e.cat==="postacie"){
      const img=card.querySelector(".character-portrait-slot.has-portrait img");
      if(img)img.addEventListener("error",()=>{
        const slot=img.parentElement;
        if(!slot)return;
        slot.classList.remove("has-portrait");
        slot.classList.add("character-portrait-empty");
        const initials=e.title.trim().split(/\s+/).slice(0,2).map(word=>word.charAt(0)).join("").toLocaleUpperCase("pl")||"✥";
        const mark=document.createElement("span");
        mark.className="character-portrait-monogram";mark.textContent=initials;
        const note=document.createElement("small");
        note.textContent="WIZERUNEK NIEZNANY";
        slot.replaceChildren(mark,note);
      },{once:true});
    }
    const teaser=card.querySelector("p");teaser.replaceChildren();window.CalionRichText.inline(teaser,e.teaser,true);
    card.addEventListener("click",()=>openEntry(e));
    return card;
  }
  const normalize=value=>value.trim().toLocaleLowerCase("pl").normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replaceAll("ł","l").replace(/\s+/g," ");
  const entryText=e=>normalize([e.title,e.sub,e.tag,e.teaser,...e.body,...(e.rumors||[])].join(" "));
  const gameText=g=>normalize([g.name,g.type,g.desc,g.version].join(" "));
  const indexDialog=$("#world-index"),query=$("#index-query"),results=$("#index-results");
  const labels={swiat:"Atlas",historia:"Kroniki",postacie:"Postacie",bestiariusz:"Bestiariusz",frakcje:"Frakcje",rasy:"Rasy",gry:"Gry"};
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
    for(const e of filtered)grid.append(createArchiveCard(e));
    $("#archive-count").textContent=filtered.length+" "+(filtered.length===1?"WPIS":"WPISÓW");
    $("#empty-message").hidden=filtered.length!==0;
  }
  function historyYear(entry){
    const match=entry.sub.replace(/[–−]/g,"-").match(/-?\d+/);
    return match?Number(match[0]):Infinity;
  }
  function selectHistory(id,reveal=false){
    const entry=historyEntries.find(e=>e.id===id);if(!entry)return;
    selectedHistoryId=id;
    const points=Array.from(document.querySelectorAll(".history-point"));
    for(const point of points)point.setAttribute("aria-pressed",String(point.dataset.id===id));
    const detail=$("#history-detail");detail.replaceChildren();detail.hidden=false;
    const date=document.createElement("p");date.className="history-date";date.textContent=entry.sub;
    const heading=document.createElement("h2");heading.textContent=entry.title;
    const tag=document.createElement("p");tag.className="history-tag";tag.textContent=entry.tag;
    detail.append(date,heading,tag);
    window.CalionRichText.blocks(detail,entry.body);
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
      item.append(point);track.append(item);
    }
    const empty=historyEntries.length===0;
    $(".history-board").hidden=empty;
    $("#archive-count").textContent=historyEntries.length+" "+(historyEntries.length===1?"WYDARZENIE":"WYDARZEŃ");
    $("#empty-message").hidden=!empty;
    $("#history-navigation").hidden=empty;$("#history-scroll").hidden=empty;$("#history-detail").hidden=empty;
    if(empty){$("#history-detail").replaceChildren();return;}
    selectHistory(historyEntries.some(e=>e.id===selectedHistoryId)?selectedHistoryId:historyEntries[0].id);
  }
  function openEntry(entry){
    if(entry.cat==="postacie"&&window.CalionCharacterSheet){window.CalionCharacterSheet.open(entry);return;}
    $("#dialog-tag").textContent=entry.tag+" / ARCHIWUM CALIONU";
    $("#dialog-title").textContent=entry.title;
    $("#dialog-subtitle").textContent=entry.sub;
    const body=$("#dialog-body");body.replaceChildren();
    window.CalionRichText.blocks(body,entry.body);
    const dialog=$("#lore-dialog");if(!dialog.open)dialog.showModal();
  }
  function renderGames(){
    const term=normalize(search.value);
    const filtered=games.filter(g=>gameText(g).includes(term));
    const library=$("#game-library");library.replaceChildren();
    for(const g of filtered){
      const card=document.createElement("article");card.className="game-card";
      card.innerHTML='<div class="game-cover '+g.cover+'"><span class="cover-top">CALION GAMES</span>'+icon(g.icon)+'<span class="cover-bottom">'+escapeHTML(g.coverText)+'</span></div><div class="game-card-content"><div class="game-card-header"><div><span class="entry-tag">'+escapeHTML(g.type)+'</span><h3>'+escapeHTML(g.name)+'</h3></div><span class="game-status '+(g.available?"":"soon")+'">'+(g.available?"GRAJ TERAZ":"W PLANACH")+'</span></div><p>'+escapeHTML(g.desc)+'</p><div class="game-meta">STATUS: '+escapeHTML(g.version)+'</div></div>';
      const wrap=card.querySelector(".game-card-content");
      if(g.available){
        const actions=document.createElement("div");actions.className="game-card-actions";
        const a=document.createElement("a");a.className="button button-primary";a.href="#/gry/"+g.id;a.innerHTML=icon("i-game")+" URUCHOM GRĘ "+icon("i-arrow");
        const ranking=document.createElement("button");ranking.type="button";ranking.className="button button-outline";ranking.textContent=g.rankingAvailable?"RANKING":"RANKING WKRÓTCE";
        ranking.addEventListener("click",()=>window.CalionGameHub?.showBoard(g.id,true));
        actions.append(a,ranking);wrap.append(actions);
      }else{
        const span=document.createElement("span");span.className="button button-outline";span.setAttribute("aria-label","Gra w przygotowaniu");span.textContent="W PRZYGOTOWANIU";wrap.append(span);
      }
      library.append(card);
    }
    $("#archive-count").textContent=filtered.length+" "+(filtered.length===1?"TYTUŁ":"TYTUŁÓW");
    $("#empty-message").hidden=filtered.length!==0;
  }
  function loadCollection(section){
    const s=sections[section];
    currentSection=section;
    collection.classList.toggle("world-atlas",section==="swiat");
    collection.classList.toggle("history-chronicles",section==="historia");
    collection.classList.toggle("lore-collection",["postacie","bestiariusz","frakcje","rasy"].includes(section));
    collection.classList.toggle("character-roster",section==="postacie");
    $("#collection-eyebrow").textContent=s.kicker;
    $("#collection-title").innerHTML=s.title;
    $("#collection-desc").textContent=s.desc;
    search.value="";
    selectedCharacterGroup="wszystkie";
    renderCharacterFilters();
    worldMapPanel.hidden=section!=="swiat";
    search.placeholder=section==="gry"?"Szukaj gier...":"Szukaj w archiwum...";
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
    $("#location-tag").textContent=entry.tag;
    $("#location-subtitle").textContent=entry.sub;
    const map=$("#location-map");map.src=locationMap(entry);
    map.alt="Fragment mapy okolic "+(entry.map==="calion"?"Calionu":entry.title);
    const body=$("#location-body");body.replaceChildren();
    window.CalionRichText.blocks(body,entry.body);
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
    let parts;
    try{parts=location.hash.slice(1).split("/").filter(Boolean).map(decodeURIComponent);}
    catch{location.replace("#/");return;}
    if(indexDialog.open)indexDialog.close();
    const route=parts[0]||"start";
    const sub=parts[1];
    const locationEntry=route==="swiat" && sub?entries.find(e=>e.cat==="swiat" && e.id===sub):null;
    if(route==="swiat" && sub && !locationEntry){location.replace("#/swiat");return;}
    $("#location-view").hidden=!locationEntry;
    const gameAvailable=route==="gry" && sub && games.some(g=>g.id===sub && g.available);
    const valid=route==="start"||Object.hasOwn(sections,route);
    if(!valid){location.hash="#/";return;}
    home.hidden=route!=="start";collection.hidden=route==="start"||Boolean(gameAvailable)||Boolean(locationEntry);player.hidden=!gameAvailable;
    if(!gameAvailable)$("#game-iframe").removeAttribute("src");
    if(locationEntry){renderLocation(locationEntry);}
    else if(gameAvailable){launchGame(sub);document.title=games.find(g=>g.id===sub).name+" | Calion";}
    else{

      if(route!=="start"){loadCollection(route);document.title=sections[route].kicker.split("/")[0].trim()+" | Calion";}
      else document.title="Karczma Calionu | Kroniki świata";
    }
    const loreDialog=$("#lore-dialog");if(loreDialog.open)loreDialog.close();
    window.CalionCharacterSheet?.close();
    if(mapDialog.open)mapDialog.close();
    setActiveNav(route);closeMenu();window.scrollTo(0,0);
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
         ["postacie","bestiariusz","frakcje","rasy"].includes(currentSection)&&!$("dialog[open]")){
        history.replaceState(null,"","#/"+currentSection);
        document.title=sections[currentSection].kicker.split("/")[0].trim()+" | Calion";
      }
    });
  }
  $("#map-expand").addEventListener("click",()=>mapDialog.showModal());
  $("#map-close").addEventListener("click",()=>mapDialog.close());
  mapDialog.addEventListener("click",event=>{if(event.target===mapDialog)mapDialog.close()});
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
      const icons={swiat:"i-map",historia:"i-book",postacie:"i-crown",frakcje:"i-shield",bestiariusz:"i-skull",rasy:"i-book"};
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
