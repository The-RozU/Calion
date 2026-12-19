const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const code=name=>fs.readFileSync(__dirname+"/../assets/"+name+".js","utf8");
const {clean,blank,total}=require("../assets/creator.js");
const {day,week,nextReset,changes,snapshot,clues,result,stats,target}=require("../assets/living.js");
const data=require("../assets/content.json"),ids=Object.keys(clues);
const games=vm.runInNewContext(code("app").match(/const games=(\[[\s\S]*?\n  \]);/)[1]);
const base=JSON.parse(code("living").match(/const baseline=(.*);/)[1]);
const sample={title:"Próba",id:"a",body:["Opis"]};
const old=snapshot([sample]);
assert.equal(changes(old,snapshot([sample]),100).length,0);
for(const [change,kind] of [[{id:"b"},"Nowość"],[{portrait:"x"},"Zmiana portretu"],[{body:["Nowy"]},"Aktualizacja"]]){
  assert.equal(changes(old,snapshot([{...sample,...change}]),100)[0].kind,kind);
}
assert.ok(base.zagadka);
assert.equal(new Set(ids.map((_,i)=>target(20000+i,ids))).size,ids.length);
for(const id of ids)assert.equal(clues[id].length,3);
for(const midnight of ["2026-12-16T23:00:00Z","2026-06-16T22:00:00Z"]){
  const n=Date.parse(midnight);
  assert.equal(day(new Date(n))-day(new Date(n-1)),1);
}
for(const iso of ["2026-12-21T00:00:00Z","2026-03-29T23:00:00Z","2026-10-26T00:00:00Z"]){
 const t=Date.parse(iso);
 assert.equal(week(new Date(t-1))+1,week(new Date(t)));
 assert.equal(nextReset(new Date(t-86400000)),t);
}
const weather=vm.runInNewContext(code("hearth").split("  const townTime=")[1].split("  let lastBell")[0].replace(/^/,"const townTime=")+";weather");
for(let h=0;h<24;h++){
  const t=new Date(Date.UTC(2026,11,17,h-1));
  assert.equal(weather(t).period,Math.floor(h/6));
  assert.equal(weather(t).bell!==null,h%6===0);
}
const win={id:"a",guesses:["a"]},loss={id:"a",guesses:["b","c","d","e","f"]};
assert.equal(result(win).points,100);
assert.equal(result({...win,guesses:["b","c","d","e","a"]}).points,20);
assert.equal(result(loss).done,true);assert.equal(result(loss).points,0);
assert.match(stats({1:loss,2:win,3:win},4),/Seria 2/);
assert.match(stats({1:win,2:loss},2),/Seria 0/);
const draft={...blank(true),STR:15,DEX:13,name:"Lokar",notes:"sekret"};
assert.equal(total(draft),40);
assert.deepEqual(clean(JSON.parse(JSON.stringify(draft))),draft);
for(const bad of [{DEX:14},{DEX:1},{STR:16},{DEX:3.1},{portrait:"javascript:bad"},{name:{}},{format:"x"}]){
  assert.throws(()=>clean({...draft,...bad}));
}
// Exercise actual UI handlers without network access or an account.
class Node {
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.handlers={};this.textContent="";}
  append(...children){this.children.push(...children)}
  add(child){this.append(child)}
  replaceChildren(...children){this.children=children}
  setAttribute(name,value){this[name]=value}
  addEventListener(name,fn){this.handlers[name]=fn}
  showModal(){this.open=true}
  close(){if(this.open){this.open=false;this.handlers.close?.()}}
  focus(){}
  all(){return [this,...this.children.flatMap(n=>n instanceof Node?n.all():[])]}
  find(text){return this.all().find(n=>n.textContent.startsWith(text))}
  querySelector(sel){return this.all().find(n=>n.tagName===sel.split(",")[0].toUpperCase())}
}
const nodes={},$=sel=>nodes[sel]??=new Node("div"),store=new Map(),events={};
let user=null;
const window={CalionAuth:{getUser:()=>user},CalionPortraits:{source:e=>e.portrait},addEventListener:(k,fn)=>events[k]=fn};
const context=vm.createContext({window,crypto,console,Option:class extends Node{constructor(t,v){super("option");this.textContent=t;this.value=v}},
  document:{querySelector:$,createElement:t=>new Node(t),addEventListener(){}},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},setInterval(){}});
vm.runInContext(code("living"),context);
vm.runInContext(code("creator"),context);
window.CalionTown.init(data,games);window.CalionTown.play();
assert.equal($("#town-latest").children.length,3);
const active=ids.filter(id=>data.entries.some(e=>e.id===id)),answer=target(week(),active);
function guess(id){
  const form=$("#riddle").querySelector("form");
  form.querySelector("select").value=id;form.onsubmit({preventDefault(){}});
}
guess(active.find(id=>id!==answer));guess(answer);
assert.ok($("#riddle").find("Brawo!").textContent.includes("80/100"));
window.CalionTown.play();assert.ok(!$("#riddle").querySelector("form"));
window.CalionCreator.init(data.entries);
const host=$("#drafts"),box=$("#scribe");
assert.equal(host.children.length,0);
user={id:"one"};events["calion:authchange"]();
host.find("＋").onclick();box.find("Podstawowy").onclick();
const field=k=>box.all().find(n=>n.name===k);
function input(k,v){const n=field(k);n.value=v;n.oninput();}
input("name","Testowa postać");input("race","Bestiolud");input("species","Lis");
box.find("Rozbuduj").onclick();assert.equal(field("species").value,"Lis");
input("notes","sekret");box.find("Podgląd i PDF").onclick();
assert.ok(box.find("Testowa postać"));assert.ok(!box.find("sekret"));
assert.ok(store.get("calion-drafts-v1-one").includes("sekret"));
user=null;events["calion:authchange"]();assert.ok(!box.open);assert.equal(host.children.length,0);
user={id:"two"};events["calion:authchange"]();assert.ok(!host.find("Testowa"));
user={id:"one"};events["calion:authchange"]();assert.ok(host.find("Testowa"));
console.log("OK · news, Warsaw time, bells, weekly quiz, scoring, import, editor, drafts, logout");
