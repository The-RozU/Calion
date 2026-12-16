const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const data=require("../assets/content.json").entries;
const index=new Map(data.map(x=>[x.id,x]));
for(const e of data){
  assert(!e.related?.includes(e.id));
  for(const id of e.related||[])assert(index.get(id).related.includes(e.id));
}
let controls=[];
function node(tag){
 const el={tag,children:[],dataset:{},classList:{remove(){}},
 append(...a){this.children.push(...a)},prepend(...a){this.children.unshift(...a)},
 replaceChildren(...a){this.children=a},querySelector(){return null},remove(){},
 setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false}};
 if(tag==="button")controls.push(el);
 return el;
}
const listeners={},nodes={},$=sel=>nodes[sel]??=node(sel);
const document={createElement:node,
 createTreeWalker(root){
  const nodes=[...(root.textNodes||[])];
  return {nextNode(){return this.currentNode=nodes.shift();}};
 },querySelector:$,querySelectorAll:()=>controls.filter(x=>x.dataset.bookKey)};
let user=null,request,cloud={},local=new Map();
const window={addEventListener(k,f){listeners[k]=f},CalionPortraits:{source:()=>""},
  CalionAuth:{getUser:()=>user,getAccessToken:async()=>user.id,base:"",key:"test"}};
const storage={getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)};
const fetch=async(url,opts)=>{
 const payload=JSON.parse(opts.body);
 request={url,payload};
 let result;
 if(url.endsWith("my_cards"))result=[{character_id:"lokar",revision:"one"}];
 if(url.endsWith("submit"))result="two";
 if(url.endsWith("book")){
  if(payload.payload)cloud={book:payload.payload,revision:"saved"};
  result=cloud;
 }
 return {ok:true,json:async()=>result};
};
vm.runInNewContext(fs.readFileSync(__dirname+"/../assets/book.js","utf8"),{document,window,NodeFilter:{SHOW_TEXT:4},localStorage:storage,fetch,setTimeout,clearTimeout});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const api=window.CalionBook;api.init(data);
 function links(id,text){
   const el=node(),parts=[];
   el.textNodes=[{data:text,parentElement:{closest:()=>false},replaceWith(...items){parts.push(...items);}}];
   api.decorate(index.get(id),el,false);
   if(parts.length)assert.equal(parts.map(x=>typeof x==="string"?x:x.textContent).join(""),text);
   return parts.filter(p=>p.tag==="a").map(a=>[a.textContent,a.href]);
 }
 const url="#/postacie/thane-runehart";
 for(const name of ["Thane Runehart","Thanem Runehartem","Thane’a Runeharta","Thane'a","Runeharta"]){
   assert.deepEqual(links("daren-velk","„"+name+"”."),[[name,url]]);
 }
 const daren=index.get("daren-velk").body[1].replaceAll("**","");
 assert.deepEqual(links("daren-velk",daren),[["Loranem Daskiem","#/postacie/loran-dask"],["Thanem Runehartem",url],["Runeharta",url]]);
 assert.deepEqual(links("daren-velk","Daren Velk i Noktus. XThane Runehartowy"),[]);
 assert.deepEqual(links("thane-runehart","Darena Velka"),[["Darena Velka","#/postacie/daren-velk"]]);
 for(const e of data)for(const [,href] of links(e.id,e.body.join(" ")))assert.notEqual(href,"#/"+e.cat+"/"+e.id);
 const host=node();api.decorate(index.get("lokar"),host);
 const actions=host.children[0].children[0].children;
 actions[0].onclick();actions[1].onclick();
 $("#book-open").onclick();
 assert.equal($("#book-list").children[0].textContent,"Lokar");
 assert.equal($("#book-progress").value,1);
 user={id:"player"};listeners["calion:authchange"]();await tick();
 assert.equal($("#book-progress").value,0);
 actions[1].onclick();$("#book-close").onclick();$("#book-open").onclick();await tick();
 assert.deepEqual(cloud.book.read,["lokar"]);
 $("#book-tabs").children[4].onclick();await tick();
 const authors=$("#book-authors");
 assert.equal(authors.children.length,1);authors.children[0].onclick();
 const form=authors.children[2];form.oninput();await form.onsubmit({preventDefault(){}});
 assert.equal(request.url,"/rest/v1/rpc/calion_submit");assert.equal(request.payload.card,"lokar");
 assert.deepEqual(Object.keys(request.payload).sort(),["card","expected","paragraphs","subtitle","summary"]);
 user=null;listeners["calion:authchange"]();
 assert.equal(authors.children.length,0);assert.equal($("#book-list").children[0].textContent,"Lokar");
 console.log("OK · references, guest, account sync, author form, logout");
})();
