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
 replaceChildren(...a){this.children=a;if(tag==="a")this.textContent=a[0].textContent},querySelector(){return null},remove(){},
 setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false}};
 if(tag==="button")controls.push(el);
 return el;
}
const listeners={},nodes={},$=sel=>nodes[sel]??=node(sel);
const document={createElement:node,
 createTextNode:textContent=>({textContent}),
 createRange(){
   let first,last,start,end;
   return {
     setStart(n,i){first=n;start=i},setEnd(n,i){last=n;end=i},
     extractContents(){
       const textContent=first===last?first.data.slice(start,end):first.data.slice(start)+first.nodes.slice(first.pos+1,last.pos).map(n=>n.data).join("")+last.data.slice(0,end);
       this.deleteContents();return {textContent};
     },
     deleteContents(){
       first.parts.unshift({textContent:last.data.slice(end)});first.data=first.data.slice(0,start);
     },
     insertNode(n){first.parts.unshift(n)}
   };
 },
 createTreeWalker(root){
  const nodes=[...(root.textNodes||[])];
  return {nextNode(){return this.currentNode=nodes.shift();}};
 },querySelector:$,querySelectorAll:()=>controls.filter(x=>x.dataset.bookKey)};
let user=null,request,local=new Map();
const window={addEventListener(k,f){listeners[k]=f},CalionPortraits:{source:()=>""},
  CalionAuth:{getUser:()=>user,getAccessToken:async()=>user.id,base:"",key:"test"}};
const storage={getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)};
const fetch=async(url,opts)=>{
 const payload=JSON.parse(opts.body);
 request={url,payload};
 let result;
 if(url.endsWith("my_cards"))result=[{character_id:"lokar",revision:"one"}];
 if(url.endsWith("submit"))result="two";
 return {ok:true,json:async()=>result};
};
vm.runInNewContext(fs.readFileSync(__dirname+"/../assets/book.js","utf8"),{document,window,NodeFilter:{SHOW_TEXT:4},localStorage:storage,fetch,setTimeout,clearTimeout});
vm.runInNewContext(fs.readFileSync(__dirname+"/../assets/rich-text.js","utf8"),{window});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const api=window.CalionBook;api.init(data);
 function links(id,text,visible=text.replace(/\[\[[a-z0-9_-]+\|([^\]]+)\]\]/g,"$1")){
   const el=node(),parts=[];
   el.textNodes=[{data:text,parentElement:{closest:()=>false},parts}];
   api.decorate(index.get(id),el,false);
   if(parts.length)assert.equal(el.textNodes[0].data+parts.map(x=>x.textContent).join(""),visible);
   return parts.filter(p=>p.tag==="a").map(a=>[a.textContent,a.href]);
 }
 const url="#/postacie/thane-runehart";
 assert.deepEqual(links("dorian-flinch","Durnhollow"),[["Durnhollow","#/swiat/durnhollow"]]);
 assert.deepEqual(links("dorian-flinch","[[thane-runehart|Szymem]]","Szymem"),[["Szymem",url]]);
 assert.deepEqual(links("dorian-flinch","[[missing|ktoś]]","ktoś"),[]);
 assert.deepEqual(links("dorian-flinch","[[dorian-flinch|Ja]]","Ja"),[]);
 assert.deepEqual(links("dorian-flinch","Thane  Runehart"),[["Thane  Runehart",url]]);
 // Render actual editor markup, including separate formatting on each word.
 function formatted(id,body){
   const parts=[],root=node(),parentElement={closest:()=>false};
   const doc={createTextNode:data=>({data,parentElement,parts}),createElement:()=>container()};
   function container(){return {ownerDocument:doc,classList:{add(){}},children:[],
     append(...items){this.children.push(...items)}};}
   function flatten(n){return n.children?n.children.flatMap(flatten):[n];}
   const story=container();
   window.CalionRichText.blocks(story,body);
   root.textNodes=story.children.flatMap(p=>[{nodeType:1,matches:()=>false},...flatten(p)]);
   root.textNodes.forEach((n,pos)=>{n.nodes=root.textNodes;n.pos=pos;});
   api.decorate(index.get(id),root);
   return parts.filter(p=>p.tag==="a").map(a=>[a.textContent,a.href]);
 }
 assert.deepEqual(formatted("daren-velk",["**Thanem** *Runehartem*"]),[["Thanem Runehartem",url]]);
 assert.deepEqual(formatted("dorian-flinch",["Thane ","Runehart"]),[]);
 assert.deepEqual(formatted("dorian-flinch",["### **Miejsce**\n**Durnhollow**"]),[["Durnhollow","#/swiat/durnhollow"]]);
 for(const name of ["Thane Runehart","Thanem Runehartem","Thane’a Runeharta","Thane'a","Runeharta"]){
   assert.deepEqual(links("daren-velk","„"+name+"”."),[[name,url]]);
 }
 const daren="Loranem Daskiem oraz Thanem Runehartem. Uratował Runeharta.";
 assert.deepEqual(links("daren-velk",daren),[["Loranem Daskiem","#/postacie/loran-dask"],["Thanem Runehartem",url],["Runeharta",url]]);
 assert.deepEqual(links("daren-velk","Daren Velk i Noktus. XThane Runehartowy"),[["Noktus","#/frakcje/noktus"]]);
 assert.deepEqual(links("thane-runehart","Darena Velka"),[["Darena Velka","#/postacie/daren-velk"]]);
 for(const e of data)for(const [,href] of links(e.id,e.body.join(" ")))assert.notEqual(href,"#/"+e.cat+"/"+e.id);
 const host=node();api.decorate(index.get("lokar"),host);
 assert.equal(host.children.length,0);
 assert.equal($("#book-open").hidden,true);
 $("#book-open").onclick();assert(!$("#book").open);assert(!request);
 user={id:"player"};listeners["calion:authchange"]();
 assert.equal($("#book-open").hidden,false);
 $("#book-open").onclick();await tick();
 assert($("#book").open);assert.equal(request.url,"/rest/v1/rpc/calion_my_cards");
 const authors=$("#book-authors");
 assert.equal(authors.children.length,1);authors.children[0].onclick();
 const form=authors.children[2];form.oninput();await form.onsubmit({preventDefault(){}});
 assert.equal(request.url,"/rest/v1/rpc/calion_submit");assert.equal(request.payload.card,"lokar");
 assert.deepEqual(Object.keys(request.payload).sort(),["card","expected","paragraphs","subtitle","summary"]);
 user=null;listeners["calion:authchange"]();
 assert.equal(authors.children.length,0);assert.equal($("#book-open").hidden,true);assert(!$("#book").open);
 console.log("OK · references, guest, login, author form, logout");
})();
