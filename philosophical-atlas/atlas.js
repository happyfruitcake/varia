"use strict";
const L=document.documentElement.lang==="ru"?"ru":"en",T=(r,e)=>L==="ru"?r:e,other=L==="ru"?"en":"ru";
const mobileLayout=()=>matchMedia("(max-width:880px), (hover:none) and (pointer:coarse) and (max-height:600px)").matches;
const $=id=>document.getElementById(id), E=(s)=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])), norm=s=>String(s??"").toLowerCase().replace(/ё/g,"е").normalize("NFD").replace(/[\u0300-\u036f]/g,""), loc=v=>typeof v==="object"&&v!==null?v[L]:v;
const palette=[["#dce8f5","#6489b0","#304b6a"],["#d3e2f5","#5678a8","#2b4267"],["#cee6e9","#5f959e","#294d59"],["#dceadd","#6e9a80","#2c4b42"],["#e4ddf2","#9582bc","#463c65"],["#e9dec8","#aa9167","#554a36"],["#f0e2d0","#b08a66","#594331"],["#e2ddcb","#97916c","#484735"],["#e8e8cb","#a6a16c","#4e5036"],["#cddfcf","#749b7b","#324d3b"],["#f2e0c8","#bc9562","#594530"],["#d8dcee","#828bb6","#414765"],["#ebd8dd","#ac8290","#563d4a"],["#d4e5f0","#6998b7","#2f4d65"],["#d0e9e5","#649b92","#284e4c"]];
const types={D:{name:T("Влияние / рецепция","Influence / reception"),color:["#277761","#87d0b1"],dash:"",desc:T("Документированное или предполагаемое чтение, ученичество, рецепция. Не означает полного согласия.","Reading, teaching or intellectual reception as represented in the corpus. Does not imply complete agreement.")},M:{name:T("Опосредованное влияние","Mediated influence"),color:["#326da8","#90bdf4"],dash:"9 5",desc:T("Передача через посредников или исторически связанную традицию.","Transmission through intermediaries or a historically connected tradition.")},P:{name:T("Спор / критика","Debate / critique"),color:["#ae5755","#f3a5a0"],dash:"8 3 2 3",desc:T("Стрелка идёт от предмета критики к критикующему автору.","The arrow points from the source under discussion to its critic.")},R:{name:T("Идейная параллель","Conceptual parallel"),color:["#80768f","#c6bfd7"],dash:"2 5",desc:T("Сходство без утверждения исторического влияния; связь ненаправленная.","Similarity without an assertion of historical influence; undirected.")}};
let D,N,G,A,ByE,ByT,Members,EraGroups,EraIndex,Sorted,adj;
const st={view:"timeline",theme:"light",types:new Set(Object.keys(types)),era:"all",filter:"all",level:1,open:new Set(),school:null,focus:"pla",pins:new Set(),expanded:new Set(),back:[],forward:[],topic:"meta",topicPage:0,topicSize:24,topicFocus:null,research:"path",a:"ari",b:"bre",includeP:false,shared:true,resultView:"graph",panel:null,edge:null,hover:null,graph:null,tableEdges:[],historyLock:false,canvasCache:null};
const color=k=>types[k].color[st.theme==="dark"?1:0],eraStyle=id=>{const c=palette[EraIndex[id]??0];return '--stripe:'+c[1]+';--nodebg:'+(st.theme==="dark"?c[2]:c[0])},name=id=>loc(N[id]?.name)||id,groupName=id=>loc(G[id]?.name)||id,topicName=id=>loc(ByT[id]?.name)||id;
const byChron=(a,b)=>EraIndex[N[a].era]-EraIndex[N[b].era]||name(a).localeCompare(name(b),L);
function init(raw){
 D=raw;N=Object.fromEntries(D.nodes.map(n=>[n.id,n]));G=Object.fromEntries(D.groups.map(n=>[n.id,n]));A=Object.fromEntries(D.eras.map(n=>[n.id,n]));ByE=Object.fromEntries(D.edges.map(n=>[n.id,n]));ByT=Object.fromEntries(D.topics.map(n=>[n.id,n]));Members=Object.fromEntries(D.groups.map(g=>[g.id,D.nodes.filter(n=>n.group===g.id)]));EraGroups=Object.fromEntries(D.eras.map(a=>[a.id,D.groups.filter(g=>g.era===a.id)]));EraIndex=Object.fromEntries(D.eras.map((a,i)=>[a.id,i]));Sorted=[...D.nodes].sort((a,b)=>loc(a.name).localeCompare(loc(b.name),L));adj=Object.fromEntries(D.nodes.map(n=>[n.id,D.edges.filter(e=>e.source===n.id||e.target===n.id)]));
 try{const th=localStorage.getItem("philosophyAtlasTheme");if(th==="dark")st.theme=th}catch(_){}
 const p=new URLSearchParams(location.search);
 if(["timeline","focus","topic","research"].includes(p.get("mode")))st.view=p.get("mode");
 if(N[p.get("focus")]){st.focus=p.get("focus");if(!p.has("mode"))st.view="focus"}
 if(ByT[p.get("topic")])st.topic=p.get("topic");
 if(st.view==="timeline"&&G[p.get("school")]){st.school=p.get("school");st.open.add(st.school);st.panel={kind:"school",id:st.school}}
 if(st.view==="timeline"&&p.has("level"))st.level=Math.max(0,Math.min(3,Number(p.get("level"))||0));
 if(p.get("list")==="1")st.resultView="list";
 if(N[p.get("topicFocus")])st.topicFocus=p.get("topicFocus");
 if(N[p.get("a")])st.a=p.get("a");if(N[p.get("b")])st.b=p.get("b");
 if(p.get("research")==="compare")st.research="compare";
 if(p.get("critique")==="1")st.includeP=true;if(p.get("shared")==="0")st.shared=false;
 if(A[p.get("era")])st.era=p.get("era");
 if(ByT[p.get("filter")])st.filter=p.get("filter");
 if(p.has("types"))st.types=new Set([...p.get("types")].filter(k=>types[k]));
 for(const id of (p.get("pins")||"").split(","))if(N[id])st.pins.add(id);
 for(const id of (p.get("expanded")||"").split(","))if(N[id])st.expanded.add(id);
 if(p.has("relation")&&Object.hasOwn(ByE,p.get("relation"))){st.edge=Number(p.get("relation"));st.panel={kind:"edge",id:st.edge};if(!p.has("mode")){st.view="focus";st.focus=ByE[st.edge].source}}
 document.documentElement.dataset.theme=st.theme;
 $("app").innerHTML=`<button type="button" class="top-menu-toggle" id="topMenuToggle" aria-controls="atlasHeader atlasTabs viewbar extra" aria-expanded="true" aria-label="${T("Свернуть меню","Hide menu")}">⌃</button><header class="header" id="atlasHeader"><div><h1>${T("Атлас философских влияний","Atlas of Philosophical Influences")}</h1><p class="subtitle">${T("От Античности до середины XX века","From antiquity to the mid-20th century")} · ${D.nodes.length} ${T("фигур и традиций","figures and traditions")} · ${D.edges.length} ${T("связей","relationships")}</p></div><div class="header-links"><a href="../../" class="home">Varia</a><button id="theme" title="${T("Цветовая тема","Color theme")}" aria-label="${T("Цветовая тема","Color theme")}">${st.theme==="dark"?"☀":"☾"}</button><button id="help" title="${T("Справка","Help")}" aria-label="${T("Справка","Help")}">?</button><div class="lang"><a href="../ru/" lang="ru" hreflang="ru" class="${L==="ru"?"active":""}" ${L==="ru"?'aria-current="page"':'id="switchLang"'}>RU</a><a href="../en/" lang="en" hreflang="en" class="${L==="en"?"active":""}" ${L==="en"?'aria-current="page"':'id="switchLang"'}>EN</a></div></div></header>
 <nav class="tabs" id="atlasTabs" aria-label="${T("Режимы работы","Views")}"><button class="mobile-left" id="toggleLeft" aria-label="${T("Показать навигацию","Show navigation")}">☰</button>${[["timeline",T("Хронология","Timeline")],["focus",T("Философ","Philosopher")],["topic",T("Проблематика","Topics")],["research",T("Исследование связей","Research")]].map(([k,v])=>'<button data-view="'+k+'">'+v+'</button>').join("")}<a id="canvasLink" class="canvas-link" href="../canvas/${L}/">${T("Большое полотно ↗","Full canvas ↗")}</a><div class="search-wrap"><input id="search" type="search" autocomplete="off" placeholder="${T("Философ, школа, понятие…","Philosopher, school, concept…")}" aria-label="${T("Поиск по атласу","Search atlas")}"><div id="searchPop" class="search-pop"></div></div></nav>
 <div class="work"><aside class="left" id="left"></aside><main class="main"><div class="viewbar" id="viewbar"></div><div id="extra"></div><section class="main-body" id="body"></section></main><aside id="right" class="right" aria-live="polite"></aside></div><footer class="footer" id="status"></footer><dialog class="dialog" id="dialog"></dialog>`;
 bind();try{if(sessionStorage.getItem("atlasMenuCollapsed")==="1")setTopMenu(true,false)}catch(_){}render(true);if(st.school)jumpGroup(st.school);
}
function setTopMenu(collapsed,remember=true){
 const app=$("app"),toggle=$("topMenuToggle"),graph=$("graph"),width=graph?.clientWidth||0,height=graph?.clientHeight||0;
 app.classList.toggle("menu-collapsed",collapsed);
 toggle.setAttribute("aria-expanded",String(!collapsed));
 const label=collapsed?T("Показать меню","Show menu"):T("Свернуть меню","Hide menu");
 toggle.setAttribute("aria-label",label);toggle.title=label;toggle.textContent=collapsed?T("☰ Меню","☰ Menu"):"⌃";
 if(collapsed&&mobileLayout()){$("left").classList.remove("mobile-open");$("searchPop").classList.remove("open");$("search").blur()}
 if(remember)try{sessionStorage.setItem("atlasMenuCollapsed",collapsed?"1":"0")}catch(_){}
 if(st.graph&&graph){st.graph.camera.x+=(graph.clientWidth-width)/2;st.graph.camera.y+=(graph.clientHeight-height)/2;drawScreen()}else if(st.view==="timeline")scheduleOverlay();
}
function bind(){
 $("topMenuToggle").onclick=()=>setTopMenu(!$("app").classList.contains("menu-collapsed"));
 document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));
 $("toggleLeft").onclick=()=>{if(mobileLayout())$("left").classList.toggle("mobile-open");else $("left").classList.toggle("desktop-closed");requestAnimationFrame(()=>st.graph?drawScreen():scheduleOverlay())};
 $("theme").onclick=()=>{st.theme=st.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=st.theme;try{localStorage.setItem("philosophyAtlasTheme",st.theme)}catch(_){}$("theme").textContent=st.theme==="dark"?"☀":"☾";render(false)};
 $("help").onclick=showHelp;
 $("search").oninput=()=>$("searchPop").classList.add("open")||suggest();
 $("search").onfocus=suggest;$("search").onkeydown=e=>{if(e.key==="Enter"){const el=$("searchPop").querySelector("button");if(el){e.preventDefault();el.click()}}if(e.key==="Escape")$("searchPop").classList.remove("open")};
 document.addEventListener("pointerdown",e=>{if(!e.target.closest(".search-wrap"))$("searchPop").classList.remove("open")});
 document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&!$("dialog").open){clearSelection();$("left").classList.remove("mobile-open")}});
 $("switchLang").addEventListener("pointerenter",syncURL);$("switchLang").addEventListener("focus",syncURL);
 window.addEventListener("resize",()=>{if(st.graph)drawScreen();else if(st.view==="timeline")scheduleOverlay()});
}
function suggest(){
 const q=norm($("search").value.trim());let r=[];
 if(q){for(const n of Sorted.filter(n=>norm(n.name[L]+" "+n.name[other]+" "+n.desc[L]).includes(q)).sort((a,b)=>Number(norm(b.name[L]).includes(q))-Number(norm(a.name[L]).includes(q))).slice(0,12))r.push(["node",n.id,loc(n.name),loc(n.date)]);
 for(const g of D.groups.filter(g=>norm(g.name[L]+" "+g.name[other]).includes(q)).slice(0,4))r.push(["group",g.id,loc(g.name),loc(A[g.era].name)]);
 for(const t of D.topics.filter(t=>norm(t.name[L]+" "+t.name[other]).includes(q)).slice(0,4))r.push(["topic",t.id,loc(t.name),T("Тема","Topic")]);
 for(const e of D.edges.filter(e=>norm(loc(e.title)+" "+loc(e.desc)).includes(q)).slice(0,5))r.push(["edge",e.id,loc(e.title),name(e.source)+" → "+name(e.target)]);
 }else for(const id of ["pla","ari","aug","tho","des","kan","heg","hus","jas","hei"].filter(id=>N[id]))r.push(["node",id,name(id),loc(N[id].date)]);
 $("searchPop").innerHTML=r.length?r.map(([k,id,n,d])=>`<button data-kind="${k}" data-id="${E(id)}">${E(n)}<small>${E(d)}</small></button>`).join(""):`<div class="notice">${T("Ничего не найдено","No results")}</div>`;
 $("searchPop").classList.add("open");
 $("searchPop").querySelectorAll("button").forEach(b=>b.onclick=()=>{const {kind,id}=b.dataset;$("search").value="";$("searchPop").classList.remove("open");if(kind==="node")chooseFocus(id);if(kind==="group"){st.view="timeline";st.era="all";st.level=1;st.open.add(id);st.school=id;st.panel={kind:"school",id};render(true);jumpGroup(id)}if(kind==="topic"){st.topic=id;st.topicFocus=null;st.topicPage=0;setView("topic")}if(kind==="edge"){st.focus=ByE[id].source;st.view="focus";st.era="all";st.filter="all";st.types.add(ByE[id].type);st.panel={kind:"edge",id:Number(id)};st.edge=Number(id);render(true)}});
}
function filtered(topic=st.filter,era=st.era){
 return D.edges.filter(e=>st.types.has(e.type)&&(topic==="all"||e.topics.includes(topic))&&(era==="all"||N[e.source].era===era||N[e.target].era===era));
}
function syncURL(){
 const p=new URLSearchParams();if(st.view!=="timeline")p.set("mode",st.view);
 if(st.view==="focus")p.set("focus",st.focus);
 if(st.view==="timeline"){if(st.school)p.set("school",st.school);if(st.level!==1)p.set("level",st.level)}
 if(st.resultView==="list"&&st.view!=="timeline")p.set("list","1");
 if(st.view==="topic"){p.set("topic",st.topic);if(st.topicFocus)p.set("topicFocus",st.topicFocus)}
 if(st.view==="research"){p.set("research",st.research);p.set("a",st.a);p.set("b",st.b);if(st.includeP)p.set("critique","1");if(!st.shared)p.set("shared","0")}
 if(st.era!=="all")p.set("era",st.era);if(st.filter!=="all")p.set("filter",st.filter);
 if(st.types.size!==4)p.set("types",[...st.types].join(""));
 if(st.view==="focus"&&st.pins.size)p.set("pins",[...st.pins].join(","));if(st.view==="focus"&&st.expanded.size)p.set("expanded",[...st.expanded].join(","));
 if(st.edge!==null&&st.panel?.kind==="edge")p.set("relation",st.edge);
 const q=p.toString()?"?"+p:"";$("switchLang").href="../"+other+"/"+q;$("canvasLink").href="../canvas/"+L+"/"+(st.view==="focus"?"?focus="+encodeURIComponent(st.focus):"");
 try{history.replaceState(null,"",location.pathname+q)}catch(_){}
}
function setView(view){
 if(!["timeline","focus","topic","research"].includes(view))return;st.view=view;st.edge=null;st.panel=null;st.resultView="graph";st.school=null;
 if(view==="focus"&&!mobileLayout())st.panel={kind:"node",id:st.focus};render(true);
}
function snapshot(){return {focus:st.focus,expanded:[...st.expanded],pins:[...st.pins]}}
function chooseFocus(id){
 if(!N[id])return;
 if(st.view==="focus"&&st.focus!==id){st.back.push(snapshot());st.forward=[];st.expanded.clear()}
 else if(st.view!=="focus")st.expanded.clear();
 st.focus=id;st.view="focus";st.edge=null;st.panel=mobileLayout()?null:{kind:"node",id};st.school=null;st.resultView="graph";$("left").classList.remove("mobile-open");render(true);
}
function navFocus(delta){
 const from=delta<0?st.back:st.forward,to=delta<0?st.forward:st.back;if(!from.length)return;to.push(snapshot());const s=from.pop();st.focus=s.focus;st.expanded=new Set(s.expanded);st.pins=new Set(s.pins);st.panel=mobileLayout()?null:{kind:"node",id:st.focus};st.edge=null;render(true)
}
function clearSelection(){
 st.panel=null;st.edge=null;st.school=null;st.hover=null;
 if(st.view==="focus"){st.expanded.clear();st.pins.clear();st.view="timeline";st.era="all";render(true)}
 else if(st.view==="topic"&&st.topicFocus){st.topicFocus=null;render(true)}
 else {renderPanel();if(st.view==="timeline"){updateTimelineHighlight();scheduleOverlay();if($("clearBtn"))$("clearBtn").disabled=true}else if(st.graph)updateHighlight();syncURL()}
}
function filterChange(){st.edge=null;if(st.panel?.kind==="edge")st.panel=null;st.topicPage=0;render(true)}
function renderLeft(){
 const root=$("left");let html="";
 if(st.view==="timeline"){html=`<div class="left-title">${T("ХРОНОЛОГИЯ","CHRONOLOGY")}</div><div class="era-nav">${D.eras.map(a=>`<button class="era-btn" data-era="${a.id}" style="${eraStyle(a.id)}"><span class="swatch"></span><span>${E(loc(a.name))}<small>${E(loc(a.date))}</small></span></button>`).join("")}</div>`;}
 if(st.view==="focus"){html=`<div class="left-title">${T("ФИЛОСОФЫ","PHILOSOPHERS")}</div><div class="notice" style="margin-bottom:10px">${T("Нажмите на имя в графе или найдите философа через поиск. «+» раскрывает соседей.","Choose a name on the graph or use search. “+” reveals its neighbours.")}</div><div class="era-nav">${["pla","ari","aug","tho","des","kan","heg","nie","hus","jas","hei"].filter(id=>N[id]).map(id=>`<button data-node="${id}" class="era-btn ${id===st.focus?"active":""}" style="${eraStyle(N[id].era)}"><span class="swatch"></span><span>${E(name(id))}<small>${E(loc(N[id].date))}</small></span></button>`).join("")}</div>`;
 if(st.pins.size)html+=`<div class="section-title">${T("Закреплены","Pinned")}</div>`+[...st.pins].map(id=>`<div style="display:flex;gap:4px;margin:4px 0"><button data-node="${id}" style="flex:1;text-align:left">${E(name(id))}</button><button data-unpin="${id}" aria-label="${T("Открепить","Unpin")}">×</button></div>`).join("");
 }
 if(st.view==="topic"){const es=filtered("all");html=`<div class="left-title">${T("ПРОБЛЕМАТИКА","TOPICS")}</div><div class="topic-menu">${[true,false].map(flag=>`<div class="topic-heading">${flag?T("Основные области","Broad domains"):T("Конкретные проблемы","Specific problems")}</div>`+D.topics.filter(t=>t.broad===flag).map(t=>`<button data-topic="${t.id}" class="topic-btn ${st.topic===t.id?"active":""}"><b>${E(loc(t.name))}</b><small>${es.filter(e=>e.topics.includes(t.id)).length}</small></button>`).join("")).join("")}</div>`;}
 if(st.view==="research"){html=`<div class="left-title">${T("ИССЛЕДОВАНИЕ","RESEARCH")}</div><div class="research-menu"><button class="${st.research==="path"?"active":""}" data-research="path">${T("Цепочка влияния","Path of reception")}</button><button class="${st.research==="compare"?"active":""}" data-research="compare">${T("Сравнение философов","Compare philosophers")}</button></div><div class="notice" style="margin-top:12px">${T("Цепочка показывает путь по имеющемуся корпусу, но не доказывает прямое влияние между её концами.","A path follows the available corpus; it does not prove direct influence between its endpoints.")}</div>`;}
 if(st.view==="research")html+=`<div class="section-title">${T("Примеры маршрутов","Example paths")}</div><div class="research-menu">${[["pla","jas",T("От Платона к Ясперсу","From Plato to Jaspers")],["sto","aug",T("Стоицизм и Августин","Stoicism and Augustine")],["ari","bre",T("Аристотель и Брентано","Aristotle and Brentano")],["des","hus",T("Декарт и феноменология","Descartes and phenomenology")]].filter(([a,b])=>N[a]&&N[b]).map(([a,b,label])=>`<button data-preset="${a}|${b}" style="text-align:left;font-size:12px">${label}</button>`).join("")}</div>`;
 html+=`<div class="filters"><div class="left-title">${T("ТИПЫ СВЯЗЕЙ","RELATIONSHIP TYPES")}</div>${Object.keys(types).map(k=>`<label title="${E(types[k].desc)}"><input type="checkbox" data-type="${k}" ${st.types.has(k)?"checked":""}><span class="line-sample ${k==="R"?"dot":k==="D"?"":"dash"}" style="--c:${color(k)}"></span>${E(types[k].name)}</label>`).join("")}${st.view==="timeline"?"":`<label style="display:block">${T("Эпоха хотя бы одного участника","Era of at least one participant")}<select id="eraFilter"><option value="all">${T("Все эпохи","All eras")}</option>${D.eras.map(a=>`<option value="${a.id}" ${st.era===a.id?"selected":""}>${E(loc(a.name))}</option>`).join("")}</select></label>`}${st.view!=="topic"?`<label style="display:block">${T("Тематика","Topic filter")}<select id="topicFilter"><option value="all">${T("Все темы","All topics")}</option>${D.topics.map(t=>`<option value="${t.id}" ${st.filter===t.id?"selected":""}>${E(loc(t.name))}</option>`).join("")}</select></label>`:""}<button id="resetFilters">${T("Сбросить фильтры","Reset filters")}</button></div>`;
 root.innerHTML=html;root.querySelectorAll("[data-era]").forEach(b=>b.onclick=()=>{if(st.level===0){st.level=1;renderTimeline()}jumpEra(b.dataset.era);root.classList.remove("mobile-open")});
 root.querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>chooseFocus(b.dataset.node));root.querySelectorAll("[data-unpin]").forEach(b=>b.onclick=()=>togglePin(b.dataset.unpin));root.querySelectorAll("[data-topic]").forEach(b=>b.onclick=()=>{st.topic=b.dataset.topic;st.topicFocus=null;st.topicPage=0;st.panel=null;st.edge=null;st.resultView="graph";root.classList.remove("mobile-open");render(true)});
 root.querySelectorAll("[data-preset]").forEach(b=>b.onclick=()=>{[st.a,st.b]=b.dataset.preset.split("|");st.research="path";st.panel=null;st.edge=null;st.resultView="graph";render(true)});
 root.querySelectorAll("[data-research]").forEach(b=>b.onclick=()=>{st.research=b.dataset.research;st.panel=null;st.edge=null;st.resultView="graph";render(true)});
 root.querySelectorAll("[data-type]").forEach(b=>b.onchange=()=>{b.checked?st.types.add(b.dataset.type):st.types.delete(b.dataset.type);filterChange()});
 if($("eraFilter"))$("eraFilter").onchange=e=>{st.era=e.target.value;filterChange()};
 if($("topicFilter"))$("topicFilter").onchange=e=>{st.filter=e.target.value;filterChange()};
 $("resetFilters").onclick=()=>{st.types=new Set(Object.keys(types));st.era="all";st.filter="all";filterChange()}
}
function toolbar(html){$("viewbar").innerHTML=html}
function render(reset=true){
 if(st.graph){st.canvasCache=reset?null:{...st.graph.camera};st.graph=null}
 document.querySelectorAll("[data-view]").forEach(b=>{b.classList.toggle("active",b.dataset.view===st.view);b.setAttribute("aria-current",b.dataset.view===st.view?"page":"false")});
 renderLeft();$("extra").innerHTML="";
 if(st.view==="timeline"){renderTimeline()}
 if(st.view==="focus"){renderFocus()}
 if(st.view==="topic"){renderTopic()}
 if(st.view==="research"){renderResearch()}
 renderPanel();syncURL();
 if(st.graph)requestAnimationFrame(()=>{if(st.graph){if(!reset&&st.canvasCache){st.graph.camera={...st.canvasCache};drawScreen()}else initialGraph()}});
}
function status(text){$("status").textContent=text||T("Рабочий корпус: связи и источники требуют научной проверки.","Working corpus: relationships and sources require scholarly verification.")}
function button(id,text,cls="",disabled=false){return `<button id="${id}" class="${cls}" ${disabled?"disabled":""}>${E(text)}</button>`}
function bindBtn(id,fn){if($(id))$(id).onclick=fn}
function copyLink(){syncURL();if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(location.href).then(()=>status(T("Ссылка скопирована","Link copied")),()=>showLink())}else showLink()}
function showLink(){let d=$("dialog");d.innerHTML=`<button class="close" id="closeDialog">×</button><h2>${T("Ссылка на текущий вид","Link to current view")}</h2><p><input id="copyField" readonly style="width:100%" value="${E(location.href)}"></p>`;d.showModal();$("closeDialog").onclick=()=>d.close();$("copyField").select()}
function showHelp(){const d=$("dialog");d.innerHTML=`<button class="close" id="closeDialog">×</button><h2>${T("Как пользоваться атласом","Using the atlas")}</h2><h3>${T("Хронология","Timeline")}</h3><p>${T("Выберите уровень: эпохи, школы, философы или подробности. Откройте школу, чтобы увидеть участников и связи с другими направлениями. Большое свободное полотно сохранено в отдельной вкладке.","Choose a level: eras, schools, philosophers or details. Open a school to see its members and links to other traditions. The full free canvas remains available separately.")}</p><h3>${T("Философ","Philosopher")}</h3><p>${T("Выберите автора, чтобы увидеть его источники, продолжателей, критиков и параллели. Колесо и касание двумя пальцами меняют масштаб. Перетаскивайте фон для перемещения; + на карточке раскрывает связи второго порядка, закрепление сохраняет узел.","Select a thinker to see sources, successors, critics and parallels. Scroll or pinch to zoom; drag the background to pan. The + on a card reveals another layer, and pinning keeps a node.")}</p><h3>${T("Проблематика и исследование","Topics and research")}</h3><p>${T("Темы подобраны по аннотациям связей и являются приблизительными. Рассматривайте цепочки и общие связи как навигацию по корпусу, а не доказательство исторического влияния. Нажмите на стрелку, чтобы прочитать пояснение.","Topics are approximate tags derived from relationship annotations. Treat paths and common neighbours as navigation through the corpus, not proof of historical influence. Click an arrow to read its explanation.")}</p><p class="notice">${T("Источниковедческая проверка отдельных связей ещё не завершена. Цвет узла обозначает эпоху, а линии — тип отношения.","Source verification is incomplete. Node colours encode eras; lines encode relationship types.")}</p>`;d.showModal();$("closeDialog").onclick=()=>d.close()}
function renderTimeline(){
 const prev=$("timelineScroll"),scroll=prev?.scrollTop||0;st.graph=null;
 toolbar(`<span class="heading">${T("Уровень детализации","Level of detail")}</span><div class="group">${[T("Эпохи","Eras"),T("Школы","Schools"),T("Философы","Thinkers"),T("Подробности","Details")].map((v,i)=>button("level"+i,v,st.level===i?"active":"")).join("")}</div><span class="spacer"></span>${button("clearBtn",T("Снять выделение","Clear selection"),"",!st.school&&!st.panel)}${button("share",T("Ссылка","Copy link"))}`);
 for(let i=0;i<4;i++)bindBtn("level"+i,()=>{st.level=i;renderTimeline();syncURL()});bindBtn("clearBtn",clearSelection);bindBtn("share",copyLink);
 const root=$("body");root.innerHTML=`<div id="timelineScroll" class="timeline-scroll"><div class="timeline-world timeline-level-${st.level}" id="timelineWorld"><div class="timeline-intro"><div><h2>${T("История философии","History of philosophy")}</h2><p>${T("Выберите эпоху или раскройте школу. Нажмите на имя, чтобы исследовать связи философа. При выборе школы видны её связи с другими направлениями.","Choose an era or expand a school. Select a name to explore a philosopher’s relationships. Selecting a school reveals its links to other traditions.")}</p></div></div><svg id="timelineLines" class="timeline-overlay" aria-hidden="true"></svg>${D.eras.map(a=>{
 const gs=EraGroups[a.id],count=gs.reduce((s,g)=>s+Members[g.id].length,0);
 return `<section class="era-block" data-epoch="${a.id}" id="era-${a.id}" style="${eraStyle(a.id)}"><div class="era-head"><div><div class="era-date">${E(loc(a.date))}</div><h2>${E(loc(a.name))}</h2><p class="era-desc">${E(loc(a.desc))} · ${gs.length} ${T("школ","schools")} · ${count} ${T("фигур","figures")}</p></div><button class="era-action" data-open-era="${a.id}">${st.level===0?T("Открыть","Open"):count+" "+T("фигур","figures")}</button></div><div class="school-grid">${gs.map(g=>{
 let open=st.level>=2||st.open.has(g.id);return `<article class="school-card" id="school-${g.id}" data-school="${g.id}" style="${eraStyle(a.id)}"><button class="school-top" data-school-click="${g.id}" aria-expanded="${open}"><span><b>${E(loc(g.name))}</b><small>${Members[g.id].length} ${T("фигур","figures")} <span class="group-count"></span></small></span><span class="expand">${open?"−":"+"}</span></button>${open?`<div class="members">${Members[g.id].map(n=>`<button class="member-btn" data-node="${n.id}"><b>${E(loc(n.name))}</b><span>${E(loc(n.date))}</span>${st.level>=3?"<p>"+E(loc(n.desc))+"</p>":""}</button>`).join("")}</div>`:""}</article>`;
 }).join("")}</div></section>`
 }).join("")}</div></div>`;
 $("timelineScroll").scrollTop=scroll;
 $("timelineScroll").addEventListener("scroll",()=>{updateEraNav();scheduleOverlay()},{passive:true});
 $("timelineScroll").addEventListener("wheel",ev=>{if(!ev.ctrlKey&&!ev.metaKey)return;ev.preventDefault();const now=Date.now();if(now-(st.lastSemantic||0)<220)return;st.lastSemantic=now;st.level=Math.max(0,Math.min(3,st.level+(ev.deltaY<0?1:-1)));renderTimeline()},{passive:false});
 root.querySelectorAll("[data-school-click]").forEach(b=>b.onclick=()=>{const id=b.dataset.schoolClick;let oldY=b.getBoundingClientRect().top;const focused=st.school===id;st.school=id;st.panel={kind:"school",id};st.edge=null;if(st.level>=2){st.level=1;st.open=new Set([id])}else if(focused&&st.open.has(id)){st.open.delete(id);st.school=null;st.panel=null}else st.open.add(id);renderTimeline();renderPanel();const newY=$("school-"+id)?.getBoundingClientRect().top;if(newY!==undefined)$("timelineScroll").scrollTop+=newY-oldY;syncURL()});
 root.querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>chooseFocus(b.dataset.node));root.querySelectorAll("[data-open-era]").forEach(b=>b.onclick=()=>{if(st.level===0)st.level=1;else {for(const g of EraGroups[b.dataset.openEra])st.open.add(g.id)}renderTimeline();jumpEra(b.dataset.openEra)});
 updateTimelineHighlight();updateEraNav();scheduleOverlay();status(`${D.eras.length} ${T("эпох","eras")} · ${D.groups.length} ${T("направлений","schools")} · ${D.nodes.length} ${T("фигур","figures")} · ${D.edges.length} ${T("связей","relationships")}`);
}
function jumpEra(id){const el=$("era-"+id);if(el){el.scrollIntoView({block:"start",behavior:"smooth"});$("left").querySelectorAll("[data-era]").forEach(b=>b.classList.toggle("active",b.dataset.era===id))}}
function jumpGroup(id){requestAnimationFrame(()=>{$("school-"+id)?.scrollIntoView({block:"center",behavior:"smooth"})})}
function updateEraNav(){let sc=$("timelineScroll");if(!sc)return;const y=sc.getBoundingClientRect().top+85;let current=D.eras[0].id;for(let a of D.eras)if($("era-"+a.id)?.getBoundingClientRect().top<=y)current=a.id;$("left").querySelectorAll("[data-era]").forEach(b=>b.classList.toggle("active",b.dataset.era===current))}
function schoolRelations(id){const result=new Map();for(const e of filtered()){const a=N[e.source].group,b=N[e.target].group;if(a===b||!(a===id||b===id))continue;const other=a===id?b:a,key=other+"|"+e.type+"|"+(e.type==="R"?"both":a===id?"out":"in");if(!result.has(key))result.set(key,{other,type:e.type,direction:e.type==="R"?"both":a===id?"out":"in",edges:[]});result.get(key).edges.push(e)}return [...result.values()].sort((a,b)=>b.edges.length-a.edges.length)}
function updateTimelineHighlight(){const related=new Map();if(st.school)for(const r of schoolRelations(st.school))related.set(r.other,(related.get(r.other)||0)+r.edges.length);$("body").querySelectorAll("[data-school]").forEach(el=>{const id=el.dataset.school;el.classList.toggle("selected",id===st.school);el.classList.toggle("related",related.has(id));el.classList.toggle("dim",!!st.school&&id!==st.school&&!related.has(id));const count=el.querySelector(".group-count");if(count)count.textContent=related.has(id)?" · "+related.get(id)+" "+T("св.","links"):""})}
let overlayFrame;
function scheduleOverlay(){if(!overlayFrame)overlayFrame=requestAnimationFrame(()=>{overlayFrame=null;drawTimelineOverlay()})}
function drawTimelineOverlay(){
 const svg=$("timelineLines"),world=$("timelineWorld"),sc=$("timelineScroll");if(!svg||!world||!sc)return;svg.innerHTML="";if(!st.school||st.level===0)return;
 const a=$("school-"+st.school)?.querySelector(".school-top");if(!a)return;
 const wr=world.getBoundingClientRect(),ar=a.getBoundingClientRect(),sr=sc.getBoundingClientRect();const W=world.clientWidth,H=world.scrollHeight;svg.setAttribute("width",W);svg.setAttribute("height",H);
 const defs=Object.keys(types).map(k=>`<marker id="tl-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${color(k)}"/></marker>`).join("");
 svg.innerHTML="<defs>"+defs+"</defs>";
 const rlist=schoolRelations(st.school).filter(r=>{const b=$("school-"+r.other)?.querySelector(".school-top")?.getBoundingClientRect();return b&&b.bottom>=sr.top-10&&b.top<=sr.bottom+10});
 // Only lines whose target is in the viewport: long-range relationships remain in the panel.
 rlist.slice(0,18).forEach((r,i)=>{
  const b=$("school-"+r.other)?.querySelector(".school-top");if(!b)return;const br=b.getBoundingClientRect();
  const top=(q)=>({x:q.left-wr.left+q.width/2,y:q.top-wr.top});
  let s=top(ar),t=top(br);if(r.direction==="in")[s,t]=[t,s];
  if(s.y<sr.top-wr.top||s.y>sr.bottom-wr.top||t.y<sr.top-wr.top||t.y>sr.bottom-wr.top)return;
  const lane=6+(i%5)*3,sy=s.y-8-(i%3)*2,ty=t.y-8-(i%3)*2,d=`M ${s.x} ${s.y} V ${sy} H ${lane} V ${ty} H ${t.x} V ${t.y-2}`;
  svg.insertAdjacentHTML("beforeend",`<path d="${d}" stroke="${color(r.type)}" stroke-dasharray="${types[r.type].dash}" ${r.type!=="R"?'marker-end="url(#tl-'+r.type+')"':""}/>`);
 });
}
function sep(slug){return `<a class="ref" target="_blank" rel="noopener noreferrer" href="https://plato.stanford.edu/entries/${encodeURIComponent(slug)}/">SEP · ${E(slug.replace(/-/g," "))}</a>`}
function edgeRow(e,showNames=true){return `<button class="edge-item" data-edge="${e.id}" style="--c:${color(e.type)}"><small>${E(types[e.type].name)}${showNames?" · "+E(name(e.source)+(e.type==="R"?" ↔ ":" → ")+name(e.target)):""}</small><strong>${E(loc(e.title))}</strong></button>`}
function panelHeader(title,tag=""){return `<div class="panel-top"><div>${tag?'<div class="panel-tag">'+E(tag)+'</div>':""}<h2>${E(title)}</h2></div><button id="closePanel" class="close" aria-label="${T("Закрыть","Close")}">×</button></div>`}
function togglePin(id){if(!N[id])return;st.pins.has(id)?st.pins.delete(id):st.pins.add(id);if(st.view==="focus")render(true);else {st.focus=id;chooseFocus(id)}}
function expandNode(id){if(st.view!=="focus")return;st.expanded.has(id)?st.expanded.delete(id):st.expanded.add(id);render(true)}
function showEdge(id){if(!Object.hasOwn(ByE,id))return;st.edge=Number(id);st.panel={kind:"edge",id:Number(id)};renderPanel();updateHighlight();syncURL()}
function showNode(id){st.panel={kind:"node",id};st.edge=null;renderPanel();updateHighlight();syncURL()}
function renderPanel(){
 const panel=$("right");if(!st.panel){panel.classList.remove("open");panel.innerHTML="";if(st.graph)requestAnimationFrame(drawScreen);return}
 let html="",p=st.panel;
 if(p.kind==="node"&&N[p.id]){
  const n=N[p.id],es=filtered(st.view==="topic"?st.topic:st.filter).filter(e=>e.source===n.id||e.target===n.id),inc=es.filter(e=>e.target===n.id&&e.type!=="R"),out=es.filter(e=>e.source===n.id&&e.type!=="R"),par=es.filter(e=>e.type==="R");
  html=panelHeader(loc(n.name),loc(G[n.group].name))+`<div class="panel-meta">${E(loc(n.date))} · ${E(loc(A[n.era].name))}</div><p>${E(loc(n.desc))}</p><div class="actions">${button("focusThis",T("Карта философа","Philosopher map"),"primary")}${button("pinThis",st.pins.has(n.id)?T("Открепить","Unpin"):T("Закрепить","Pin"))}${st.view==="focus"?button("expandThis",st.expanded.has(n.id)?T("Свернуть соседей","Collapse neighbours"):T("Раскрыть соседей","Expand neighbours")):""}${button("fromThis",T("Найти цепочку","Trace path"))}</div><div class="notice">${es.length} ${T("связей по выбранным фильтрам","relationships matching the filters")}</div>`;
  for(const [label,list] of [[T("Источники и предметы критики","Sources and objects of critique"),inc],[T("Продолжатели и критики","Successors and critics"),out],[T("Идейные параллели","Conceptual parallels"),par]])if(list.length)html+=`<div class="section-title">${label} · ${list.length}</div>`+list.map(e=>edgeRow(e)).join("");
  const refs=[...new Set([...(n.refs||[]),...(G[n.group].refs||[])])];if(refs.length)html+=`<div class="section-title">${T("Справочные источники","Reference sources")}</div>`+refs.map(sep).join("");
 }
 if(p.kind==="school"&&G[p.id]){
  const g=G[p.id],rels=schoolRelations(g.id);html=panelHeader(loc(g.name),loc(A[g.era].name))+`<div class="panel-meta">${Members[g.id].length} ${T("фигур","figures")} · ${rels.reduce((s,r)=>s+r.edges.length,0)} ${T("межшкольных отношений","inter-school relationships")}</div><div class="section-title">${T("Участники","Members")}</div><div class="members">${Members[g.id].map(n=>`<button class="member-btn" data-node="${n.id}"><b>${E(loc(n.name))}</b><span>${E(loc(n.date))}</span></button>`).join("")}</div><div class="section-title">${T("Связи с другими направлениями","Links to other traditions")}</div><div class="notice">${T("Обобщённые линии объединяют связи отдельных участников. На карте видны линии к школам в текущей области экрана.","Bundled lines combine relationships between individual members. Lines appear for schools in the current viewport.")}</div>`;
  for(const r of rels){html+=`<div class="edge-item" style="--c:${color(r.type)}"><small>${E(types[r.type].name)} · ${r.edges.length}</small><strong><button data-school-panel="${r.other}" style="padding:0;border:0;background:none;color:var(--accent);text-align:left">${r.direction==="in"?"← ":r.direction==="out"?"→ ":"↔ "}${E(groupName(r.other))}</button></strong>${r.edges.map(e=>`<button data-edge="${e.id}" style="font-size:11px;text-align:left">${E(name(e.source)+(e.type==="R"?" ↔ ":" → ")+name(e.target))}</button>`).join("")}</div>`}
  if(g.refs?.length)html+=`<div class="section-title">${T("Справочные источники","Reference sources")}</div>`+g.refs.map(sep).join("");
 }
 if(p.kind==="edge"&&ByE[p.id]){
  const e=ByE[p.id],a=N[e.source],b=N[e.target];
  html=panelHeader(loc(e.title),types[e.type].name)+`<div class="edge-item" style="--c:${color(e.type)}"><button data-node="${a.id}">${E(name(a.id))}</button><span style="text-align:center;color:${color(e.type)};font-size:22px">${e.type==="R"?"↕":"↓"}</span><button data-node="${b.id}">${E(name(b.id))}</button></div><p class="edge-desc">${E(loc(e.desc))}</p><div class="notice">${E(types[e.type].desc)}</div><div class="actions">${button("openSource",T("Карта источника","Source map"))}${button("openTarget",T("Карта реципиента","Recipient map"))}</div><div class="section-title">${T("Темы","Topics")}</div><div class="actions">${e.topics.map(k=>`<button data-edge-topic="${k}">${E(topicName(k))}</button>`).join("")}</div><div class="section-title">${T("Статус проверки","Verification status")}</div><div class="notice">${T("Рабочая аннотация. Проверка по конкретному месту первоисточника не отмечена; тематические теги приблизительны.","Working annotation. Verification against a specific primary-source passage is not recorded; topic tags are approximate.")}</div>`;
  const further=D.further[e.source+":"+e.target]||[];if(further.length)html+=`<div class="section-title">${T("Исследования и материалы","Further research and reading")}</div>`+further.map(r=>`<a class="ref" target="_blank" rel="noopener noreferrer" href="${E(r[1])}">${E(r[0])}</a>`).join("");
  const refs=[...new Set([...(a.refs||[]),...(b.refs||[]),...(G[a.group].refs||[]),...(G[b.group].refs||[])])];if(refs.length)html+=`<div class="section-title">${T("Общие справочные источники","General reference sources")}</div>`+refs.map(sep).join("");
 }
 panel.innerHTML=html;panel.classList.toggle("open",!!html);panel.scrollTop=0;bindBtn("closePanel",()=>{st.panel=null;st.edge=null;renderPanel();updateHighlight();syncURL()});
 panel.querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>chooseFocus(b.dataset.node));panel.querySelectorAll("[data-edge]").forEach(b=>b.onclick=()=>showEdge(Number(b.dataset.edge)));
 panel.querySelectorAll("[data-school-panel]").forEach(b=>b.onclick=()=>{let id=b.dataset.schoolPanel;st.view="timeline";st.school=id;st.open.add(id);st.panel={kind:"school",id};st.edge=null;render(true);jumpGroup(id)});
 panel.querySelectorAll("[data-edge-topic]").forEach(b=>b.onclick=()=>{st.topic=b.dataset.edgeTopic;st.topicFocus=null;st.topicPage=0;setView("topic")});
 if(p.kind==="node"){bindBtn("focusThis",()=>chooseFocus(p.id));bindBtn("pinThis",()=>togglePin(p.id));bindBtn("expandThis",()=>expandNode(p.id));bindBtn("fromThis",()=>{st.a=p.id;st.research="path";setView("research")})}
 if(p.kind==="edge"){bindBtn("openSource",()=>chooseFocus(ByE[p.id].source));bindBtn("openTarget",()=>chooseFocus(ByE[p.id].target))}
 if(st.graph)requestAnimationFrame(drawScreen);else if(st.view==="timeline")scheduleOverlay();
}
function focusData(){
 const es=filtered(),roots=new Set([st.focus,...st.pins]),expanded=new Set([...roots,...st.expanded]),rels=es.filter(e=>expanded.has(e.source)||expanded.has(e.target)),ids=new Set([...roots,...rels.flatMap(e=>[e.source,e.target])]);
 return {ids:[...ids],edges:rels,roots:[st.focus,...[...st.pins].filter(id=>id!==st.focus)],primary:st.focus}
}
function renderFocus(){
 const data=focusData();
 toolbar(`<span class="heading">${E(name(st.focus))}</span><div class="group">${button("backFocus","←", "", !st.back.length)}${button("forwardFocus","→","",!st.forward.length)}${button("pinFocus",st.pins.has(st.focus)?T("Открепить","Unpin"):T("Закрепить","Pin"))}</div><span class="total">${data.ids.length} ${T("узлов","nodes")} · ${data.edges.length} ${T("связей","relationships")}</span><span class="spacer"></span>${button("toggleDetails",T("Карточка","Profile"))}${button("clearBtn",T("Снять выделение","Clear selection"))}${button("listToggle",st.resultView==="list"?T("Граф","Graph"):T("Список","List"))}${button("share",T("Ссылка","Copy link"))}`);
 bindBtn("backFocus",()=>navFocus(-1));bindBtn("forwardFocus",()=>navFocus(1));bindBtn("pinFocus",()=>togglePin(st.focus));bindBtn("toggleDetails",()=>showNode(st.focus));bindBtn("clearBtn",clearSelection);bindBtn("share",copyLink);bindBtn("listToggle",()=>{st.resultView=st.resultView==="list"?"graph":"list";render(true)});
 if(st.resultView==="list")renderTable(data.edges);else makeGraph(data,layoutFocus(data));
 status(T("Выделенный философ и его связи. Нажмите + на соседнем узле, чтобы раскрыть следующий уровень.","Selected philosopher and relationships. Click + on a neighbouring node to reveal another layer."));
}
function renderTopic(){
 const all=filtered(st.topic),es=st.topicFocus?all.filter(e=>e.source===st.topicFocus||e.target===st.topicFocus):all;
 const ordered=[...es].sort((a,b)=>Number(b.key)-Number(a.key)||a.id-b.id),pages=Math.max(1,Math.ceil(ordered.length/st.topicSize));st.topicPage=Math.min(st.topicPage,pages-1);
 const shown=ordered.slice(st.topicPage*st.topicSize,(st.topicPage+1)*st.topicSize);
 const ids=[...new Set(shown.flatMap(e=>[e.source,e.target]))];
 toolbar(`<span class="heading">${E(topicName(st.topic))}</span><span class="total">${es.length} ${T("связей","relationships")}${st.topicFocus?" · "+E(name(st.topicFocus)):""}</span><span class="spacer"></span>${st.topicFocus?button("clearTopicFocus",T("Все авторы","All thinkers")):""}${button("listToggle",st.resultView==="list"?T("Граф","Graph"):T("Список","List"))}${button("share",T("Ссылка","Copy link"))}`);
 bindBtn("clearTopicFocus",()=>{st.topicFocus=null;st.topicPage=0;render(true)});bindBtn("share",copyLink);bindBtn("listToggle",()=>{st.resultView=st.resultView==="list"?"graph":"list";render(true)});
 $("extra").innerHTML=`<div class="viewbar"><span class="muted">${T("Теги по аннотациям; не исчерпывающая классификация.","Annotation-based tags; not an exhaustive classification.")}</span><span class="spacer"></span>${st.resultView==="graph"&&es.length>st.topicSize?button("prevTopic","‹","",st.topicPage===0)+`<span class="total">${st.topicPage+1} / ${pages}</span>`+button("nextTopic","›","",st.topicPage===pages-1):""}${button("exportTopic",T("CSV всех связей","CSV of all links"))}</div>`;
 bindBtn("prevTopic",()=>{st.topicPage--;render(true)});bindBtn("nextTopic",()=>{st.topicPage++;render(true)});bindBtn("exportTopic",()=>exportCSV(es));
 if(!es.length){empty(T("Нет связей по этим фильтрам","No links match these filters"),T("Выберите другую тему или сбросьте фильтры.","Choose another topic or reset filters."))}
 else if(st.resultView==="list")renderTable(es);else makeGraph({ids,edges:shown,roots:st.topicFocus?[st.topicFocus]:[],primary:st.topicFocus},layoutByEra(ids,st.topicFocus),T("Фрагмент тематического графа: ","Topic graph subset: ")+shown.length+"/"+es.length);
 status(T("Нажмите на узел, чтобы отфильтровать тему по автору. Нажмите на стрелку, чтобы прочитать пояснение.","Click a node to focus the topic on that thinker. Click an arrow to read its explanation."));
}
function nodeOptions(selected){return Sorted.map(n=>`<option value="${n.id}" ${n.id===selected?"selected":""}>${E(loc(n.name))}</option>`).join("")}
function shortest(es,a,b,includeP){
 if(a===b)return [];const allowed=es.filter(e=>e.type==="D"||e.type==="M"||includeP&&e.type==="P"),seen=new Set([a]),q=[a],prev={};
 for(let i=0;i<q.length;i++){const v=q[i];if(v===b)break;for(const e of allowed){if(e.source!==v||seen.has(e.target))continue;seen.add(e.target);prev[e.target]=e;q.push(e.target)}}
 if(!seen.has(b))return null;const p=[];for(let v=b;v!==a;){const e=prev[v];p.unshift(e);v=e.source}return p;
}
function compare(es,a,b,shared){
 const aa=es.filter(e=>e.source===a||e.target===a),bb=es.filter(e=>e.source===b||e.target===b),na=new Set(aa.map(e=>e.source===a?e.target:e.source)),nb=new Set(bb.map(e=>e.source===b?e.target:e.source)),both=new Set([...na].filter(id=>nb.has(id)&&id!==a&&id!==b)),ids=new Set([a,b,...(shared?both:[...na,...nb])]);
 const rel=[...new Map([...aa,...bb].filter(e=>ids.has(e.source)&&ids.has(e.target)).map(e=>[e.id,e])).values()];return {ids:[...ids],edges:rel,roots:[a,b],primary:a,common:both.size}
}
function renderResearch(){
 toolbar(`<span class="heading">${st.research==="path"?T("Цепочка влияния","Path of reception"):T("Сравнение философов","Compare philosophers")}</span><span class="spacer"></span>${button("listToggle",st.resultView==="list"?T("Граф","Graph"):T("Список","List"))}${button("share",T("Ссылка","Copy link"))}`);
 bindBtn("listToggle",()=>{st.resultView=st.resultView==="list"?"graph":"list";render(true)});bindBtn("share",copyLink);
 $("extra").innerHTML=`<div class="research-filters"><label>${T("От / первый философ","From / first thinker")}<select id="researchA">${nodeOptions(st.a)}</select></label><label>${T("До / второй философ","To / second thinker")}<select id="researchB">${nodeOptions(st.b)}</select></label>${st.research==="path"?`<label class="check"><input type="checkbox" id="researchP" ${st.includeP?"checked":""}>${T("Включать полемику","Include critique")}</label>`:`<label class="check"><input type="checkbox" id="researchShared" ${st.shared?"checked":""}>${T("Только общие соседи","Common neighbours only")}</label>`}<button class="primary" id="runResearch">${T("Показать","Show")}</button></div>`;
 const run=()=>{st.a=$("researchA").value;st.b=$("researchB").value;if($("researchP"))st.includeP=$("researchP").checked;if($("researchShared"))st.shared=$("researchShared").checked;st.panel=null;st.edge=null;render(true)};
 bindBtn("runResearch",run);if($("researchP"))$("researchP").onchange=run;if($("researchShared"))$("researchShared").onchange=run;
 const es=filtered();if(st.a===st.b){empty(T("Выберите двух разных философов","Choose two different thinkers"),"");return}
 if(st.research==="path"){
  const p=shortest(es,st.a,st.b,st.includeP);if(!p){empty(T("Путь не найден","No path found"),T("В текущем корпусе и с этими фильтрами нет направленного пути. Это не доказывает отсутствие исторической связи.","No directed path in the current filtered corpus. This does not prove that there was no historical connection."));status();return}
  const ids=[st.a,...p.map(e=>e.target)],data={ids,edges:p,roots:[st.a,st.b],primary:null};
  if(st.resultView==="list")renderTable(p);else makeGraph(data,layoutPath(ids),`${p.length} ${T("переходов","steps")}`);status(T("Кратчайший путь по корпусу. Идейные параллели исключены. Это не доказательство прямого влияния между концами пути.","Shortest path in the corpus. Conceptual parallels are excluded. This does not prove direct influence between endpoints."));
 }else {
  const d=compare(es,st.a,st.b,st.shared);if(st.resultView==="list")renderTable(d.edges);else makeGraph(d,layoutCompare(d),`${d.common} ${T("общих соседей","common neighbours")} · ${d.edges.length} ${T("связей","relationships")}`);
  status(T("Общие соседи — авторы, соединённые с обоими философами любым выбранным типом связи.","Common neighbours are thinkers connected to both selected figures by any enabled relationship type."));
 }
}
function empty(title,desc){st.graph=null;$("body").innerHTML=`<div class="empty"><div class="empty-inner"><h2>${E(title)}</h2><p>${E(desc)}</p><button id="emptyReset">${T("Сбросить фильтры","Reset filters")}</button></div></div>`;bindBtn("emptyReset",()=>{st.types=new Set(Object.keys(types));st.era="all";st.filter="all";render(true)})}
function renderTable(es){
 st.graph=null;st.tableEdges=es;
 $("body").innerHTML=`<div class="tablewrap"><div class="tabletop"><span>${es.length} ${T("связей","relationships")}</span>${button("exportCSV","CSV")}</div><table><thead><tr><th>${T("Источник","Source")}</th><th>${T("Реципиент / критик","Recipient / critic")}</th><th>${T("Содержание связи","Relationship")}</th></tr></thead><tbody>${es.map(e=>`<tr><td><button data-table-node="${e.source}">${E(name(e.source))}</button></td><td><button data-table-node="${e.target}">${E(name(e.target))}</button><small class="relation" style="--c:${color(e.type)}">${e.type==="R"?"↔":"→"} ${E(types[e.type].name)}</small></td><td><button data-table-edge="${e.id}">${E(loc(e.title))}</button><small>${E(loc(e.desc))}</small></td></tr>`).join("")}</tbody></table></div>`;
 $("body").querySelectorAll("[data-table-node]").forEach(b=>b.onclick=()=>chooseFocus(b.dataset.tableNode));$("body").querySelectorAll("[data-table-edge]").forEach(b=>b.onclick=()=>showEdge(Number(b.dataset.tableEdge)));bindBtn("exportCSV",()=>exportCSV(es));
}
function download(blob,filename){const a=document.createElement("a"),url=URL.createObjectURL(blob);a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)}
function exportCSV(es){const rows=[[T("Источник","Source"),T("Реципиент","Recipient"),T("Тип","Type"),T("Тема","Title"),T("Описание","Description")],...es.map(e=>[name(e.source),name(e.target),types[e.type].name,loc(e.title),loc(e.desc)])];download(new Blob(["\ufeff"+rows.map(r=>r.map(s=>'"'+String(s).replace(/"/g,'""')+'"').join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}),"philosophical-relationships-"+L+".csv")}
const NW=210,NH=73,DX=274,DY=154;
function assign(p,id,x,y,w=NW,h=NH){p[id]={id,x,y,w,h,era:N[id].era}}
function gridRows(p,ids,cols,cy,y){
 const rows=Math.ceil(ids.length/cols);
 for(let r=0;r<rows;r++){const sub=ids.slice(r*cols,(r+1)*cols),start=cy-((sub.length-1)*DX+NW)/2;sub.forEach((id,i)=>assign(p,id,start+i*DX,y+r*DY))}
 return y+rows*DY;
}
function finishLayout(p,labels=[]){
 const vals=Object.values(p);if(!vals.length)return {pos:{},width:600,height:400,labels};
 const minX=Math.min(...vals.map(v=>v.x))-75,minY=Math.min(...vals.map(v=>v.y))-75;
 for(const v of vals){v.x-=minX;v.y-=minY}
 for(const l of labels){l.x-=minX;l.y-=minY}
 return {pos:p,width:Math.max(...vals.map(v=>v.x+v.w))+75,height:Math.max(...vals.map(v=>v.y+v.h))+75,labels};
}
function layoutFocus(d){
 const p={},root=d.primary,inc=new Set(),out=new Set(),parallel=new Set(),known=new Set([root]);
 for(const e of d.edges){if(e.source===root||e.target===root){const n=e.source===root?e.target:e.source;if(n===root)continue;if(e.type==="R")parallel.add(n);else if(e.target===root)inc.add(n);else out.add(n)}}
 const peers=new Set([...parallel].filter(id=>!inc.has(id)&&!out.has(id)));for(const id of inc)if(out.has(id))peers.add(id);
 const up=[...inc].filter(id=>!peers.has(id)).sort(byChron),down=[...out].filter(id=>!peers.has(id)).sort(byChron),side=[...peers].sort(byChron);
 for(const id of [...up,...down,...side])known.add(id);
 const extras=d.ids.filter(id=>!known.has(id)).sort(byChron),cols=Math.min(6,Math.max(2,Math.ceil(Math.sqrt(Math.max(up.length,down.length,1)*1.5)))),cy=0;
 gridRows(p,up,cols,cy,0);const rootY=Math.max(0,Math.ceil(up.length/cols)*DY)+54;assign(p,root,cy-130,rootY,260,90);
 side.forEach((id,i)=>{const sign=i%2===0?-1:1,rank=Math.floor(i/2)+1,x=sign*(rank*DX+45)-NW/2;assign(p,id,x,rootY+8)});
 const bottom=rootY+215;gridRows(p,down,cols,cy,bottom);
 const maxX=Math.max(...Object.values(p).map(v=>v.x+v.w));if(extras.length)gridRows(p,extras,Math.min(3,Math.max(1,Math.ceil(Math.sqrt(extras.length)))),maxX+((Math.min(3,Math.max(1,Math.ceil(Math.sqrt(extras.length))))-1)*DX+NW)/2+170,rootY-30);
 return finishLayout(p);
}
function layoutByEra(ids,root){const p={},years=new Map();for(const id of ids){const k=N[id].era;if(!years.has(k))years.set(k,[]);years.get(k).push(id)}let y=0;const cols=Math.min(5,Math.max(2,...[...years.values()].map(arr=>arr.length))),labels=[];for(const a of D.eras){let r=years.get(a.id);if(!r)continue;r.sort(byChron);labels.push({x:-cols*DX/2,y:y-30,text:loc(a.name)});y=gridRows(p,r,cols,0,y)+65}return finishLayout(p,labels)}
function layoutPath(ids){const p={};ids.forEach((id,i)=>assign(p,id,0,i*170,250,79));return finishLayout(p)}
function layoutCompare(d){const p={},[a,b]=d.roots;assign(p,a,-320,0,245,88);assign(p,b,75,0,245,88);const rest=d.ids.filter(id=>id!==a&&id!==b).sort(byChron);gridRows(p,rest,Math.min(5,Math.max(2,Math.ceil(Math.sqrt(rest.length||1)*1.5))),0,225);return finishLayout(p)}
const svgNS="http://www.w3.org/2000/svg";
function sv(tag,attrs={},text=null){const el=document.createElementNS(svgNS,tag);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);if(text!==null)el.textContent=text;return el}
const center=p=>({x:p.x+p.w/2,y:p.y+p.h/2});
function port(p,side,f){
 const pt={x:p.x+p.w*f,y:p.y+p.h*f},gap=18;
 if(side==="t")return [{x:pt.x,y:p.y},{x:pt.x,y:p.y-gap}];
 if(side==="b")return [{x:pt.x,y:p.y+p.h},{x:pt.x,y:p.y+p.h+gap}];
 if(side==="l")return [{x:p.x,y:pt.y},{x:p.x-gap,y:pt.y}];
 return [{x:p.x+p.w,y:pt.y},{x:p.x+p.w+gap,y:pt.y}]
}
function simplePts(arr){const r=[];for(const pt of arr){if(r.length&&Math.abs(pt.x-r.at(-1).x)+Math.abs(pt.y-r.at(-1).y)<.1)continue;if(r.length>=2){const a=r.at(-2),b=r.at(-1);if((a.x===b.x&&b.x===pt.x)||(a.y===b.y&&b.y===pt.y))r.pop()}r.push(pt)}return r}
function crossRect(a,b,r,pad=7){const x0=r.x-pad,x1=r.x+r.w+pad,y0=r.y-pad,y1=r.y+r.h+pad;if(a.x===b.x)return a.x>x0&&a.x<x1&&Math.min(a.y,b.y)<y1&&Math.max(a.y,b.y)>y0;if(a.y===b.y)return a.y>y0&&a.y<y1&&Math.min(a.x,b.x)<x1&&Math.max(a.x,b.x)>x0;return false}
function overlapSegments(a,b,c,d){if(a.x===b.x&&c.x===d.x&&Math.abs(a.x-c.x)<8)return Math.max(0,Math.min(Math.max(a.y,b.y),Math.max(c.y,d.y))-Math.max(Math.min(a.y,b.y),Math.min(c.y,d.y)));if(a.y===b.y&&c.y===d.y&&Math.abs(a.y-c.y)<8)return Math.max(0,Math.min(Math.max(a.x,b.x),Math.max(c.x,d.x))-Math.max(Math.min(a.x,b.x),Math.min(c.x,d.x)));return 0}
function orthPath(pts){
 let d="M"+pts[0].x+" "+pts[0].y;
 for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1],r=Math.min(11,Math.hypot(a.x-b.x,a.y-b.y)/2,Math.hypot(c.x-b.x,c.y-b.y)/2);if(!r)continue;const q={x:b.x+Math.sign(a.x-b.x)*r,y:b.y+Math.sign(a.y-b.y)*r},z={x:b.x+Math.sign(c.x-b.x)*r,y:b.y+Math.sign(c.y-b.y)*r};d+=" L"+q.x+" "+q.y+" Q"+b.x+" "+b.y+" "+z.x+" "+z.y}
 return d+" L"+pts.at(-1).x+" "+pts.at(-1).y;
}
function routeGraph(layout,edges){
 const P=layout.pos,rects=Object.values(P),rank={},usage=[],result={},xs=[20,layout.width-20],ys=[20,layout.height-20];
 for(const p of rects){xs.push(p.x-28,p.x+p.w+28);ys.push(p.y-30,p.y+p.h+30)}
 const unique=a=>[...new Set(a)].sort((a,b)=>a-b),X=unique(xs),Y=unique(ys);
 for(const p of rects){const incident=edges.filter(e=>e.source===p.id||e.target===p.id).sort((a,b)=>{const pa=center(P[a.source===p.id?a.target:a.source]),pb=center(P[b.source===p.id?b.target:b.source]);return pa.x-pb.x||pa.y-pb.y||a.id-b.id});incident.forEach((e,i)=>{rank[p.id+"|"+e.id]=.10+.80*(i+.5)/incident.length})}
 for(const e of edges){const a=P[e.source],b=P[e.target];if(!a||!b)continue;const ac=center(a),bc=center(b),vertical=Math.abs(bc.y-ac.y)>=Math.abs(bc.x-ac.x)*.5,first=vertical?(bc.y>=ac.y?["b","t"]:["t","b"]):(bc.x>=ac.x?["r","l"]:["l","r"]),other=vertical?(bc.x>=ac.x?["r","l"]:["l","r"]):(bc.y>=ac.y?["b","t"]:["t","b"]);
 const sides=[first,other,[first[0],other[1]],[other[0],first[1]],["l","l"],["r","r"],["t","t"],["b","b"]];let best=null,bestCost=Infinity;
 const obs=rects.filter(p=>p.id!==a.id&&p.id!==b.id),candidates=(arr,a,b)=>[...new Set([...arr].sort((x,y)=>Math.abs(x-(a+b)/2)-Math.abs(y-(a+b)/2)).slice(0,7).concat(arr[0],arr.at(-1),Math.round((a+b)/2)))];
 const test=pts=>{pts=simplePts(pts);let cost=0,collides=false;for(let i=1;i<pts.length;i++){const u=pts[i-1],v=pts[i];cost+=Math.abs(u.x-v.x)+Math.abs(u.y-v.y)+20;for(const r of obs)if(crossRect(u,v,r)){collides=true;cost+=80000}
 // never travel back through either endpoint after leaving its port.
 if(i>1&&i<pts.length-1&&(crossRect(u,v,a,1)||crossRect(u,v,b,1))){collides=true;cost+=80000}
 if(cost>bestCost)return;for(const [c,d]of usage){cost+=overlapSegments(u,v,c,d)*.13;if(cost>bestCost)return}}
 if(cost<bestCost){bestCost=cost;best=pts}};
 for(const [as,bs]of sides){const [s,u]=port(a,as,rank[a.id+"|"+e.id]||.5),[t,v]=port(b,bs,rank[b.id+"|"+e.id]||.5),xx=candidates(X,u.x,v.x),yy=candidates(Y,u.y,v.y);test([s,u,{x:u.x,y:v.y},v,t]);test([s,u,{x:v.x,y:u.y},v,t]);for(const x of xx)test([s,u,{x,y:u.y},{x,y:v.y},v,t]);for(const y of yy)test([s,u,{x:u.x,y},{x:v.x,y},v,t]);
 if(bestCost>=80000){for(const x of xx.slice(0,5))for(const y of yy.slice(0,5)){test([s,u,{x,y:u.y},{x,y},{x:v.x,y},v,t]);test([s,u,{x:u.x,y},{x,y},{x,y:v.y},v,t])}}
 }
 if(!best)best=[ac,bc];result[e.id]=orthPath(best);for(let i=1;i<best.length;i++)usage.push([best[i-1],best[i]]);
 }return result;
}
function makeGraph(data,layout,caption=""){
 st.graph=null;
 $("body").innerHTML=`<div class="graph" id="graph" tabindex="0" aria-label="${T("Интерактивная карта","Interactive map")}"><div class="graph-world" id="graphWorld"><svg id="graphSvg" class="graph-svg"></svg></div><div class="graph-labels" id="graphLabels"></div><div class="graph-hint">${T("Колесо или щипок — масштаб · фон — перемещение · стрелка — пояснение","Scroll or pinch to zoom · drag to pan · click an arrow for details")}</div>${caption?`<div class="graph-caption">${E(caption)}</div>`:""}<div class="graph-tools"><button id="minus" aria-label="${T("Уменьшить","Zoom out")}">−</button><span id="zoomRead">100%</span><button id="plus" aria-label="${T("Увеличить","Zoom in")}">+</button><button id="fit">${T("Весь граф","Fit")}</button><button id="actual">1:1</button><button id="svgExport">SVG</button><button id="printGraph" title="${T("Печать или сохранение в PDF","Print or save as PDF")}">PDF</button></div><div id="mini" class="mini" title="${T("Мини-карта — перейти к области","Minimap — navigate")}"><svg id="miniSvg" viewBox="0 0 128 87"></svg></div><div id="edgeTip" class="edge-tip"></div></div>`;
 const svg=$("graphSvg");svg.setAttribute("width",layout.width);svg.setAttribute("height",layout.height);const defs=sv("defs");for(const k of Object.keys(types)){const m=sv("marker",{id:"arr"+k,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto-start-reverse"});m.append(sv("path",{d:"M0 0 L10 5 L0 10 Z",fill:color(k)}));defs.append(m)}svg.append(defs);
 const valid=data.edges.filter(e=>layout.pos[e.source]&&layout.pos[e.target]),paths=routeGraph(layout,valid);
 const edgeElems=new Map();
 layout.labels?.forEach(l=>{svg.append(sv("text",{x:l.x,y:l.y,fill:st.theme==="dark"?"#afc3d7":"#60758a","font-size":15,"font-weight":600},l.text))});
 // Relationship paths are drawn below nodes; hit strokes remain separately interactive.
 for(const e of valid){const g=sv("g",{class:"edgeg","data-edge":e.id}),p=sv("path",{class:"visible",d:paths[e.id],stroke:color(e.type),"stroke-width":2.35,"stroke-dasharray":types[e.type].dash,opacity:.88});if(e.type!=="R")p.setAttribute("marker-end","url(#arr"+e.type+")");g.append(p);const hit=sv("path",{class:"hit",d:paths[e.id],fill:"none",stroke:"transparent","stroke-width":15,"vector-effect":"non-scaling-stroke","aria-label":loc(e.title),role:"button",tabindex:0});hit.addEventListener("pointerenter",()=>{st.hover={kind:"edge",id:e.id};updateHighlight()});hit.addEventListener("pointerleave",()=>{st.hover=null;updateHighlight();$("edgeTip").style.display="none"});hit.addEventListener("pointermove",ev=>{let tip=$("edgeTip"),rect=$("graph").getBoundingClientRect();tip.innerHTML="<b>"+E(loc(e.title))+"</b>"+E(name(e.source)+(e.type==="R"?" ↔ ":" → ")+name(e.target));tip.style.display="block";tip.style.left=Math.min(ev.clientX-rect.left+12,Math.max(4,rect.width-270))+"px";tip.style.top=Math.min(ev.clientY-rect.top+12,rect.height-65)+"px"});hit.addEventListener("click",ev=>{ev.stopPropagation();showEdge(e.id)});hit.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();showEdge(e.id)}});g.append(hit);svg.append(g);edgeElems.set(e.id,g)}
 const arrowLayer=sv("g",{"pointer-events":"none"});svg.append(arrowLayer); const rootSet=new Set(data.roots),nodeEls=new Map(),layers=$("graphLabels");
 for(const id of data.ids){const p=layout.pos[id];if(!p)continue;const n=N[id],root=rootSet.has(id),div=document.createElement("div");div.className="graph-node"+(root?" root":"")+(st.pins.has(id)?" pinned":"");div.dataset.nid=id;div.setAttribute("style",eraStyle(n.era));div.innerHTML=`<button class="node-text" data-node-name="${id}" title="${E(name(id))}" style="border:0;background:none;text-align:left;padding:0;min-width:0"><b>${E(name(id))}</b><small>${E(loc(n.date))}</small></button>${st.view==="focus"&&id!==st.focus?`<button class="node-more" title="${st.expanded.has(id)?T("Свернуть соседей","Collapse neighbours"):T("Раскрыть соседей","Expand neighbours")}" aria-label="${E(name(id))}: ${T("раскрыть или свернуть соседей","expand or collapse neighbours")}">${st.expanded.has(id)?"−":"+"}</button>`:""}`;
 div.addEventListener("pointerenter",()=>{st.hover={kind:"node",id};updateHighlight()});div.addEventListener("pointerleave",()=>{st.hover=null;updateHighlight()});
 div.querySelector("[data-node-name]").onclick=()=>{if(st.view==="focus"){if(id===st.focus)showNode(id);else chooseFocus(id)}else if(st.view==="topic"){st.topicFocus=id;st.topicPage=0;st.panel={kind:"node",id};st.edge=null;render(true)}else showNode(id)};
 let more=div.querySelector(".node-more");if(more)more.onclick=ev=>{ev.stopPropagation();expandNode(id)};
 const dot=document.createElement("span");dot.className="node-dot";dot.setAttribute("style",eraStyle(n.era));layers.append(dot,div);nodeEls.set(id,{div,dot,p,root})
 }
 st.graph={data:{...data,edges:valid},layout,edgeElems,nodeEls,paths,arrowLayer,camera:{z:1,x:0,y:0},pointers:new Map(),drag:null,rootSet};st.hover=null;
 bindGraphInput();
 bindBtn("minus",()=>zoomGraph(.8));bindBtn("plus",()=>zoomGraph(1.25));bindBtn("fit",fitGraph);bindBtn("actual",()=>zoomGraph(1/st.graph.camera.z));
 bindBtn("svgExport",()=>download(new Blob([exportSVG()],{type:"image/svg+xml;charset=utf-8"}),"philosophical-atlas-"+L+".svg"));bindBtn("printGraph",printGraph);
 updateHighlight();
}
function updateHighlight(){
 const g=st.graph;if(!g)return;const focus=st.hover?.kind==="node"?st.hover.id:null,edge=st.hover?.kind==="edge"?st.hover.id:st.edge,active=new Set(),incident=new Set();
 if(focus){active.add(focus);for(const e of g.data.edges)if(e.source===focus||e.target===focus){incident.add(e.id);active.add(e.source);active.add(e.target)}}
 else if(edge!==null&&edge!==undefined&&ByE[edge]){active.add(ByE[edge].source);active.add(ByE[edge].target);incident.add(Number(edge))}
 const has=active.size>0;
 for(const [id,el]of g.edgeElems){el.classList.toggle("dim",has&&!incident.has(id));el.classList.toggle("hover",incident.has(id));el.classList.toggle("selected",id===st.edge)}
 for(const [id,o]of g.nodeEls)o.div.classList.toggle("dim",has&&!active.has(id)&&!o.root);for(const el of g.arrowLayer.children)el.setAttribute("opacity",has&&!incident.has(Number(el.dataset.edge))?".12":"1");
}
function fitGraph(){
 const g=st.graph,el=$("graph");if(!g||!el)return;let w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
 const pad=52,z=Math.min(1.14,Math.max(.06,Math.min((w-pad*2)/g.layout.width,(h-pad*2)/g.layout.height)));
 g.camera={z,x:(w-g.layout.width*z)/2,y:(h-g.layout.height*z)/2};drawScreen();
}
function initialGraph(){
 const g=st.graph,el=$("graph");if(!g||!el)return;fitGraph();
 if(st.view==="focus"&&g.camera.z<.72&&g.layout.pos[st.focus]){
  const z=.72,p=center(g.layout.pos[st.focus]);g.camera={z,x:el.clientWidth/2-p.x*z,y:el.clientHeight/2-p.y*z};drawScreen();
 }
}
function zoomGraph(factor,x,y){
 const g=st.graph,el=$("graph");if(!g||!el)return;const c=g.camera;let z=Math.max(.045,Math.min(3.2,c.z*factor));x=x??el.clientWidth/2;y=y??el.clientHeight/2;g.camera={z,x:x-(x-c.x)*z/c.z,y:y-(y-c.y)*z/c.z};drawScreen();
}
function overlap(a,b,p=3){return a.x<b.x+b.w+p&&a.x+a.w+p>b.x&&a.y<b.y+b.h+p&&a.y+a.h+p>b.y}
let drawFrame=null;
function queueDraw(){if(drawFrame===null)drawFrame=requestAnimationFrame(()=>{drawFrame=null;drawScreen()})}
function drawScreen(){
 const g=st.graph,el=$("graph");if(!g||!el)return;const {z,x,y}=g.camera,W=el.clientWidth,H=el.clientHeight;$("graphWorld").style.transform=`translate(${x}px,${y}px) scale(${z})`;$("zoomRead").textContent=Math.round(z*100)+"%";
 const placed=[],visibleRects=new Map(),entries=[...g.nodeEls.entries()].sort((a,b)=>Number(b[1].root)-Number(a[1].root)||Number(st.pins.has(b[0]))-Number(st.pins.has(a[0]))||Math.hypot(center(a[1].p).x*z+x-W/2,center(a[1].p).y*z+y-H/2)-Math.hypot(center(b[1].p).x*z+x-W/2,center(b[1].p).y*z+y-H/2));
 for(const [id,o]of entries){const p=o.p,cx=(p.x+p.w/2)*z+x,cy=(p.y+p.h/2)*z+y,full=z>=.78,displayW=Math.max(o.root?164:145,Math.min(330,p.w*z)),displayH=Math.max(o.root?52:43,Math.min(130,p.h*z)),r={x:cx-displayW/2,y:cy-displayH/2,w:displayW,h:displayH};
 const inView=r.x+r.w>=0&&r.x<=W&&r.y+r.h>=0&&r.y<=H,show=inView&&!placed.some(q=>overlap(q,r));o.div.style.display=show?"flex":"none";o.dot.style.display=!show&&cx>=0&&cx<=W&&cy>=0&&cy<=H?"block":"none";o.dot.style.left=(cx-3)+"px";o.dot.style.top=(cy-3)+"px";if(show){placed.push(r);visibleRects.set(id,r);Object.assign(o.div.style,{left:r.x+"px",top:r.y+"px",width:r.w+"px",height:r.h+"px"});o.div.classList.toggle("compact",!full)}}
 drawArrowheads(visibleRects);drawMini();
}
function drawArrowheads(rects){
 const g=st.graph;if(!g)return;const {z,x,y}=g.camera;
 g.arrowLayer.replaceChildren();
 for(const e of g.data.edges){if(e.type==="R")continue;const el=g.edgeElems.get(e.id),path=el?.querySelector(".visible");if(!path)continue;
  if(z>=.72){path.setAttribute("marker-end","url(#arr"+e.type+")");continue}
  path.removeAttribute("marker-end");const target=rects.get(e.target);let len=path.getTotalLength(),at=len;
  if(target){const inside=p=>p.x*z+x>target.x-1&&p.x*z+x<target.x+target.w+1&&p.y*z+y>target.y-1&&p.y*z+y<target.y+target.h+1;
   while(at>0&&inside(path.getPointAtLength(at)))at=Math.max(0,at-3/z);
  }
  if(at<.01)continue;const p=path.getPointAtLength(at),q=path.getPointAtLength(Math.max(0,at-8/z)),a=Math.atan2(p.y-q.y,p.x-q.x),length=8/z,width=4/z,bx=p.x-Math.cos(a)*length,by=p.y-Math.sin(a)*length;
  const triangle=sv("path",{d:`M${p.x} ${p.y} L${bx+Math.sin(a)*width} ${by-Math.cos(a)*width} L${bx-Math.sin(a)*width} ${by+Math.cos(a)*width} Z`,fill:color(e.type),opacity:el.classList.contains("dim")?.12:1});triangle.dataset.edge=e.id;g.arrowLayer.append(triangle);
 }
}
function drawMini(){
 const g=st.graph,svg=$("miniSvg"),el=$("graph");if(!g||!svg||mobileLayout())return;const w=128,h=87,s=Math.min((w-8)/g.layout.width,(h-8)/g.layout.height),ox=(w-g.layout.width*s)/2,oy=(h-g.layout.height*s)/2;g.mini={s,ox,oy};
 const {x,y,z}=g.camera;svg.innerHTML="";for(const p of Object.values(g.layout.pos)){const col=palette[EraIndex[p.era]][1];svg.append(sv("rect",{x:ox+p.x*s,y:oy+p.y*s,width:Math.max(1,p.w*s),height:Math.max(1,p.h*s),rx:1,fill:col,opacity:.8}))}
 svg.append(sv("rect",{x:ox-x/z*s,y:oy-y/z*s,width:el.clientWidth/z*s,height:el.clientHeight/z*s,fill:"none",stroke:st.theme==="dark"?"#f7faff":"#244f79","stroke-width":1.1,rx:1}));
}
function bindGraphInput(){
 const el=$("graph"),g=st.graph;
 el.addEventListener("wheel",ev=>{ev.preventDefault();const r=el.getBoundingClientRect();zoomGraph(Math.exp(-Math.max(-400,Math.min(400,ev.deltaY*(ev.deltaMode===1?16:1)))*.0019),ev.clientX-r.left,ev.clientY-r.top)},{passive:false});
 el.addEventListener("pointerdown",ev=>{if(ev.button!==0&&ev.button!==1)return;if(ev.target.closest(".graph-node,.graph-tools,.mini,.edgeg"))return;g.pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});el.setPointerCapture(ev.pointerId);el.classList.add("dragging")});
 el.addEventListener("pointermove",ev=>{if(!g.pointers.has(ev.pointerId))return;const old=g.pointers.get(ev.pointerId),other=[...g.pointers].find(([id])=>id!==ev.pointerId)?.[1];g.pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});if(other){const a=Math.hypot(old.x-other.x,old.y-other.y),b=Math.hypot(ev.clientX-other.x,ev.clientY-other.y),r=el.getBoundingClientRect();if(a>5&&b>5)zoomGraph(b/a,(ev.clientX+other.x)/2-r.left,(ev.clientY+other.y)/2-r.top)}else{g.camera.x+=ev.clientX-old.x;g.camera.y+=ev.clientY-old.y;queueDraw()}});
 for(const type of ["pointerup","pointercancel"])el.addEventListener(type,ev=>{g.pointers.delete(ev.pointerId);if(el.hasPointerCapture(ev.pointerId))el.releasePointerCapture(ev.pointerId);if(!g.pointers.size)el.classList.remove("dragging")});
 el.addEventListener("keydown",ev=>{if(ev.target!==el)return;const delta={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[ev.key];if(delta){ev.preventDefault();g.camera.x+=delta[0];g.camera.y+=delta[1];drawScreen()}else if(["+","=","-"].includes(ev.key)){ev.preventDefault();zoomGraph(ev.key==="-"?.8:1.25)}});
 $("mini").addEventListener("pointerdown",ev=>{ev.stopPropagation();if(!g.mini)return;const m=$("miniSvg").getBoundingClientRect(),rx=(ev.clientX-m.left)*128/m.width,ry=(ev.clientY-m.top)*87/m.height,wx=(rx-g.mini.ox)/g.mini.s,wy=(ry-g.mini.oy)/g.mini.s;g.camera.x=el.clientWidth/2-wx*g.camera.z;g.camera.y=el.clientHeight/2-wy*g.camera.z;drawScreen()});
}
function exportSVG(){
 const g=st.graph;if(!g)return "";const {layout,data,paths}=g;const fg="#20364d",esc=E;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}"><title>${E(T("Атлас философских влияний","Atlas of Philosophical Influences"))}</title><rect width="100%" height="100%" fill="#f3f7fb"/><defs>${Object.keys(types).map(k=>`<marker id="ar${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${types[k].color[0]}"/></marker>`).join("")}</defs>`;
 for(const e of data.edges)s+=`<path d="${paths[e.id]}" fill="none" stroke="${types[e.type].color[0]}" stroke-width="2.3" stroke-dasharray="${types[e.type].dash}" ${e.type==="R"?"":'marker-end="url(#ar'+e.type+')"'}><title>${E(loc(e.title))}</title></path>`;
 for(const l of layout.labels||[])s+=`<text x="${l.x}" y="${l.y}" font-size="15" fill="#60758a" font-family="system-ui,sans-serif">${E(l.text)}</text>`;
 for(const p of Object.values(layout.pos)){const c=palette[EraIndex[p.era]],root=data.roots.includes(p.id),txt=name(p.id),max=Math.max(15,Math.floor((p.w-16)/8)),lines=[];let line="";for(let w of txt.split(" ")){if(line&&line.length+w.length+1>max){lines.push(line);line=w}else line+=(line?" ":"")+w}if(line)lines.push(line);const y=p.y+p.h/2-(lines.length-1)*8-3;s+=`<rect x="${p.x}" y="${p.y}" rx="7" width="${p.w}" height="${p.h}" fill="${c[0]}" stroke="${root?"#285780":c[1]}" stroke-width="${root?3:1.5}"/><text x="${p.x+p.w/2}" y="${y}" text-anchor="middle" fill="${fg}" font-family="system-ui,sans-serif" font-size="15" font-weight="600">${lines.map((l,i)=>`<tspan x="${p.x+p.w/2}" dy="${i?17:0}">${E(l)}</tspan>`).join("")}</text><text x="${p.x+p.w/2}" y="${Math.min(p.y+p.h-8,y+(lines.length-1)*17+17)}" text-anchor="middle" fill="#60758a" font-size="11" font-family="system-ui,sans-serif">${E(loc(N[p.id].date))}</text>`}
 return s+"</svg>";
}
function printGraph(){
 const svg=exportSVG();if(!svg)return;const w=window.open("","_blank");if(!w){status(T("Разрешите всплывающие окна для печати.","Allow pop-ups to print."));return}
 w.document.write(`<!doctype html><html lang="${L}"><head><title>Philosophical Atlas</title><style>body{margin:12px;font:14px system-ui}svg{display:block;width:100%;height:auto;max-height:85vh}button{padding:10px;margin-bottom:12px}@media print{button{display:none}svg{max-height:none;max-width:100%}}</style></head><body><button onclick="window.print()">${T("Печать / Сохранить как PDF","Print / Save as PDF")}</button>${svg}</body></html>`);w.document.close();
}
fetch("../atlas.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(init).catch(err=>{$("app").innerHTML=`<div class="loading"><h2>${T("Не удалось загрузить атлас","Could not load atlas")}</h2><p>${E(err.message)}</p><p><a href="../canvas/${L}/">${T("Открыть прежнее полотно","Open the original canvas")}</a></p></div>`;console.error(err)});
