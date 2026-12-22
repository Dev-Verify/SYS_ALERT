// Editable dropdown: type anything, or open the list to pick a saved option.
// Usage: makeCombo(inputElement, () => ["option 1", "option 2"])
(function(){
const st=document.createElement("style");
st.textContent=`.cb{position:relative}.cb input{padding-right:30px}
.cb-btn{position:absolute;right:1px;top:1px;bottom:1px;width:28px;border:0;background:transparent;color:var(--ink);cursor:pointer;font-size:14px}
.cb-list{position:absolute;left:0;right:0;top:100%;z-index:20;margin:2px 0 0;padding:0;list-style:none;background:#fff;border:1px solid var(--rule);box-shadow:0 8px 24px #0003;max-height:220px;overflow-y:auto}
.cb-list[hidden]{display:none}
.cb-list li{padding:6px 10px;cursor:pointer;font-size:14px}
.cb-list li.on,.cb-list li:hover{background:#dbeafe}
.cb-list li.none{color:#777;cursor:default}`;
document.head.append(st);
window.makeCombo=function(input,getOptions){
  const wrap=document.createElement("div"); wrap.className="cb";
  input.before(wrap); wrap.append(input);
  const btn=document.createElement("button"); btn.type="button"; btn.className="cb-btn"; btn.textContent="▾"; btn.tabIndex=-1; btn.setAttribute("aria-label","Show options");
  const ul=document.createElement("ul"); ul.className="cb-list"; ul.hidden=true; ul.id=input.id+"-list"; ul.setAttribute("role","listbox");
  wrap.append(btn,ul);
  input.autocomplete="off"; input.setAttribute("role","combobox"); input.setAttribute("aria-autocomplete","list");
  input.setAttribute("aria-controls",ul.id); input.setAttribute("aria-expanded","false");
  let items=[], active=-1;
  function show(filter){
    const f=(filter||"").toLowerCase();
    items=getOptions().filter(o=>!f||o.toLowerCase().includes(f));
    ul.textContent="";
    items.forEach(o=>{const li=document.createElement("li"); li.setAttribute("role","option"); li.textContent=o; li.onmousedown=e=>{e.preventDefault();choose(o)}; ul.append(li)});
    if(!items.length){const li=document.createElement("li"); li.className="none"; li.textContent="No saved match. Keep typing to use your own."; ul.append(li)}
    active=-1; ul.hidden=false; input.setAttribute("aria-expanded","true");
  }
  function hide(){ul.hidden=true; input.setAttribute("aria-expanded","false"); active=-1}
  function choose(v){input.value=v; hide(); input.focus()}
  function mark(i){[...ul.children].forEach((li,j)=>li.classList.toggle("on",j===i)); active=i; ul.children[i]?.scrollIntoView({block:"nearest"})}
  btn.onmousedown=e=>{e.preventDefault(); if(ul.hidden){input.focus(); show("")} else hide()};
  input.addEventListener("input",()=>show(input.value));
  input.addEventListener("blur",hide);
  input.addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"){e.preventDefault(); if(ul.hidden) show(""); else mark(Math.min(active+1,items.length-1))}
    else if(e.key==="ArrowUp"&&!ul.hidden){e.preventDefault(); mark(Math.max(active-1,0))}
    else if(e.key==="Enter"&&!ul.hidden&&active>=0){e.preventDefault(); choose(items[active])}
    else if(e.key==="Escape"&&!ul.hidden){e.stopPropagation(); hide()}
  });
};
})();