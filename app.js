const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const KEYS = {notes:"aira-core-notes-v1", snippets:"aira-core-snippets-v1", ideas:"aira-core-ideas-v1"};
const load = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let notes=load(KEYS.notes), snippets=load(KEYS.snippets), savedIdeas=load(KEYS.ideas), currentIdea=null, activeFilter="All", toastTimer;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300);}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function go(view){$$(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${view}`));$$(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("#crumb").textContent=view.toUpperCase();$("#sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});if(view==="overview")updateStats();}
$$(".nav").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("#menu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#today").textContent=new Intl.DateTimeFormat("en",{weekday:"long",month:"short",day:"numeric"}).format(new Date());
function updateStats(){$("#noteCount").textContent=notes.length;$("#snippetCount").textContent=snippets.length;$("#ideaCount").textContent=savedIdeas.length;$("#notesTotal").textContent=notes.length;}
function renderNotes(query=""){
 const found=notes.filter(n=>(n.title+" "+n.body).toLowerCase().includes(query.toLowerCase()));
 $("#notesTotal").textContent=found.length;
 $("#notesList").innerHTML=found.length?found.map(n=>`<article class="note-card"><h4>${escapeHTML(n.title)}</h4><p>${escapeHTML(n.body)}</p><div class="note-meta"><span>${new Date(n.created).toLocaleString()}</span><button class="delete-note" data-delete="${n.id}">DELETE ×</button></div></article>`).join(""):`<div class="empty">${notes.length?"No notes match that search.":"No notes yet. Your next thought could go here."}</div>`;
}
$("#noteForm").addEventListener("submit",e=>{e.preventDefault();const title=$("#noteTitle").value.trim(),body=$("#noteBody").value.trim();if(!title||!body)return;notes.unshift({id:Date.now(),title,body,created:Date.now()});save(KEYS.notes,notes);e.target.reset();renderNotes($("#noteSearch").value);updateStats();toast("Note saved to your local archive.");});
$("#notesList").addEventListener("click",e=>{const b=e.target.closest("[data-delete]");if(!b)return;notes=notes.filter(n=>String(n.id)!==b.dataset.delete);save(KEYS.notes,notes);renderNotes($("#noteSearch").value);updateStats();toast("Note deleted.");});
$("#noteSearch").addEventListener("input",e=>renderNotes(e.target.value));

const starter={
html:`<main class="demo-card">
  <div class="demo-mark">A</div>
  <p class="eyebrow">A SMALL EXPERIMENT</p>
  <h1>Hello, <span>world.</span></h1>
  <p>Build something interesting today.</p>
  <button id="demoButton">Interact</button>
  <small id="message">Waiting for input...</small>
</main>`,
css:`* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #100d18; color: #f5efff; font-family: Arial, sans-serif; }
.demo-card { text-align: center; padding: 42px; }
.demo-mark { margin: auto auto 25px; width: 58px; height: 58px; display: grid; place-items: center; border: 1px solid #a78bfa; border-radius: 18px; color: #d8c4ff; font-size: 25px; }
.eyebrow { color: #a78bfa; letter-spacing: 3px; font-size: 10px; }
h1 { font-size: 42px; margin: 12px 0; }
h1 span { color: #a78bfa; }
p:not(.eyebrow) { color: #aaa2b9; }
button { margin: 18px 0; padding: 11px 20px; border: 0; border-radius: 6px; background: #8057d9; color: white; cursor: pointer; }
small { display: block; color: #827b91; }`,
js:`document.querySelector("#demoButton").addEventListener("click", () => {
  document.querySelector("#message").textContent = "Nice. Your code is working.";
});`
};
["html","css","js"].forEach(k=>$(`#${k}Code`).value=starter[k]);
function runCode(){
 const html=$("#htmlCode").value,css=$("#cssCode").value,js=$("#jsCode").value.replace(/<\/script/gi,"<\\/script");
 const doc=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css.replace(/<\/style/gi,"<\\/style")}</style></head><body>${html}<script>try{${js}}catch(e){document.body.insertAdjacentHTML('beforeend','<pre style="color:#b91c1c">JavaScript error: '+String(e.message)+'</pre>')}<\/script></body></html>`;
 $("#previewFrame").srcdoc=doc;$("#labMessage").textContent="Preview refreshed successfully.";
}
$("#runCode").addEventListener("click",runCode);
$("#resetCode").addEventListener("click",()=>{["html","css","js"].forEach(k=>$(`#${k}Code`).value=starter[k]);runCode();toast("Starter code restored.");});
$("#saveSnippet").addEventListener("click",()=>{snippets.unshift({id:Date.now(),title:`Experiment ${snippets.length+1}`,html:$("#htmlCode").value,css:$("#cssCode").value,js:$("#jsCode").value,created:Date.now()});save(KEYS.snippets,snippets);updateStats();toast("Snippet saved in this browser.");});
runCode();

const ideas=[
["A personal focus dashboard","Create a calm daily dashboard with a focus timer, three priorities, and a short end-of-day reflection.",["PRODUCTIVITY","JAVASCRIPT","UI"]],
["A tiny color laboratory","Build a palette explorer that generates harmonious colors, previews contrast, and lets users save collections.",["DESIGN","CSS","TOOLS"]],
["A keyboard shortcut trainer","Make an interactive trainer that teaches useful shortcuts through quick challenges and progress tracking.",["LEARNING","INTERACTION","WEB"]],
["A local-first reading list","Design a reading tracker with tags, reading states, notes, and browser-based persistence.",["LOCALSTORAGE","APP","ORGANIZATION"]],
["A visual algorithm explorer","Animate sorting or searching algorithms with adjustable speed and a clear explanation of each step.",["ALGORITHMS","VISUALIZATION","JS"]],
["A responsive component gallery","Create a collection of reusable interface components with live previews and copyable code examples.",["FRONTEND","COMPONENTS","CSS"]],
["A micro habit tracker","Build a minimal habit tracker with streaks, weekly summaries, and encouraging progress visuals.",["HABITS","DATA","DESIGN"]],
["A developer glossary","Create a searchable glossary of web development terms with categories, examples, and saved favorites.",["KNOWLEDGE","SEARCH","HTML"]]
];
function generateIdea(){let item=ideas[Math.floor(Math.random()*ideas.length)];if(currentIdea)while(item[0]===currentIdea[0])item=ideas[Math.floor(Math.random()*ideas.length)];currentIdea={title:item[0],description:item[1],tags:item[2]};$("#ideaTitle").textContent=item[0];$("#ideaDescription").textContent=item[1];$("#ideaTags").innerHTML=item[2].map(t=>`<span>${t}</span>`).join("");}
$("#generateIdea").addEventListener("click",generateIdea);
$("#saveIdea").addEventListener("click",()=>{if(!currentIdea){toast("Generate an idea first.");return;}if(savedIdeas.some(i=>i.title===currentIdea.title)){toast("This idea is already saved.");return;}savedIdeas.unshift(currentIdea);save(KEYS.ideas,savedIdeas);notes.unshift({id:Date.now(),title:currentIdea.title,body:currentIdea.description+"\\n\\nTags: "+currentIdea.tags.join(", "),created:Date.now()});save(KEYS.notes,notes);updateStats();toast("Idea saved to your notes.");});

const knowledge=[
["HTML","Semantic HTML","Semantic elements describe the meaning of content. Use header, nav, main, article, section and footer to give pages a clear structure."],
["HTML","Accessible forms","Connect each input to a label. Use helpful instructions, meaningful button text, and native validation wherever possible."],
["HTML","The DOM","The Document Object Model represents a page as a tree of objects that JavaScript can inspect and update."],
["CSS","Flexbox","Flexbox is a one-dimensional layout system. Use display:flex to align and distribute items along a row or column."],
["CSS","CSS Grid","Grid is designed for two-dimensional layouts. Define columns and rows to create structured page layouts."],
["CSS","Responsive design","Use flexible widths, relative units, and media queries so a layout adapts to different screen sizes."],
["JavaScript","Array methods","map transforms items, filter selects matching items, and reduce combines an array into a single result."],
["JavaScript","Event listeners","Use addEventListener to respond to user interactions without placing JavaScript directly in HTML attributes."],
["JavaScript","Local storage","localStorage stores small string values in the browser across page reloads. It is useful for simple local-first apps."],
["Web","HTTP basics","HTTP is the protocol browsers and servers use to exchange requests and responses. HTTPS adds transport encryption."],
["Web","Accessibility","Accessible interfaces work for more people. Use keyboard-friendly controls, clear focus states, labels, and sufficient contrast."],
["Web","Progressive enhancement","Start with a useful, accessible baseline, then layer on richer styling and interactions where supported."]
];
function renderKnowledge(){
 const query=$("#knowledgeSearch").value.toLowerCase();
 const items=knowledge.filter(([topic,title,desc])=>(activeFilter==="All"||topic===activeFilter)&&`${topic} ${title} ${desc}`.toLowerCase().includes(query));
 $("#knowledgeGrid").innerHTML=items.length?items.map(([topic,title,desc])=>`<article class="knowledge-card"><span class="topic">${topic.toUpperCase()}</span><h3>${title}</h3><p>${desc}</p></article>`).join(""):`<div class="empty">No concepts found.</div>`;
}
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;$$(".filter").forEach(x=>x.classList.toggle("active",x===b));renderKnowledge();});
$("#knowledgeSearch").addEventListener("input",renderKnowledge);
renderNotes();renderKnowledge();updateStats();