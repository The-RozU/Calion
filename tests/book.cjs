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
const document={createElement:node,querySelector:$,querySelectorAll:()=>controls.filter(x=>x.dataset.bookKey)};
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
vm.runInNewContext(fs.readFileSync(__dirname+"/../assets/book.js","utf8"),{document,window,localStorage:storage,fetch,setTimeout,clearTimeout});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const api=window.CalionBook;api.init(data);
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
