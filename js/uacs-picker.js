// Searchable UACS Object Code dropdown. Usage: const p = uacsPicker(element, row => {...}); p.get() -> [code, name] or null
(function(){
const st=document.createElement("style");
st.textContent=`
.uacs-l{display:block;font-size:12px;color:#555;margin-bottom:2px}
.uacs-combo{position:relative}
.uacs-toggle{width:100%;text-align:left;padding:7px 32px 7px 10px;border:1px solid var(--rule);background:#fff;color:var(--ink);font:inherit;cursor:pointer}
.uacs-toggle::after{content:"▾";position:absolute;right:12px}
.uacs-panel{position:absolute;left:0;right:0;top:calc(100% + 2px);background:#fff;border:1px solid var(--rule);box-shadow:0 8px 24px #0003;z-index:20}
.uacs-panel[hidden]{display:none}
.uacs-search{width:calc(100% - 16px)!important;margin:8px}
.uacs-list{list-style:none;margin:0;padding:0;max-height:260px;overflow-y:auto}
.uacs-list li{padding:5px 12px;font-size:14px}
.uacs-list li.g{font-size:12px;font-weight:bold;color:#5a6577;background:var(--soft);position:sticky;top:0}
.uacs-list li[role=option]{cursor:pointer}
.uacs-list li.on{background:#dbeafe}
.uacs-list code{color:var(--hl);margin-right:8px}
.uacs-list em,.uacs-count{color:#777;font-size:12px}
.uacs-count{padding:6px 12px;border-top:1px solid var(--rule)}
.uacs-opt{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:13px;color:var(--ink);cursor:pointer}
.uacs-opt input{width:auto;margin:0}`;
document.head.append(st);
let n=0;
window.uacsPicker=function(root,onChange){
  const id="uacs"+(++n), PLACEHOLDER="Select an account…";
  root.innerHTML=`<label class="uacs-l" for="${id}">UACS Object Code</label>
  <div class="uacs-combo"><button type="button" class="uacs-toggle" id="${id}" aria-haspopup="listbox" aria-expanded="false">${PLACEHOLDER}</button>
  <div class="uacs-panel" hidden><input type="search" class="uacs-search" placeholder="Search by name or code…" autocomplete="off" role="combobox" aria-expanded="true" aria-label="Search accounts">
  <ul class="uacs-list" role="listbox"></ul><div class="uacs-count" role="status"></div></div></div>
  <label class="uacs-opt"><input type="checkbox" class="uacs-off"> Include inactive accounts</label>`;
  const q=s=>root.querySelector(s), toggle=q(".uacs-toggle"), panel=q(".uacs-panel"), search=q(".uacs-search"), list=q(".uacs-list"), off=q(".uacs-off");
  let options=[], active=-1, picked=null;
  function render(){
    const words=search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const hits=UACS_DATA.filter(([c,nm,g,on])=>(on||off.checked)&&words.every(w=>(c+" "+nm+" "+g).toLowerCase().includes(w)));
    list.textContent=""; options=[]; let last="";
    for(const row of hits){
      const [c,nm,g,on]=row;
      if(g!==last){const h=document.createElement("li");h.className="g";h.setAttribute("role","presentation");h.textContent=last=g;list.append(h)}
      const li=document.createElement("li"); li.id=id+"o"+options.length; li.setAttribute("role","option");
      const code=document.createElement("code"); code.textContent=c; li.append(code,nm);
      if(!on){const e=document.createElement("em");e.textContent=" (Inactive)";li.append(e)}
      li.onclick=()=>pick(row); list.append(li); options.push({li,row});
    }
    q(".uacs-count").textContent=hits.length?hits.length+" accounts":"No matching account";
    highlight(options.length?0:-1);
  }
  function highlight(i){
    options[active]?.li.classList.remove("on"); active=i;
    const o=options[i];
    if(o){o.li.classList.add("on");o.li.scrollIntoView({block:"nearest"});search.setAttribute("aria-activedescendant",o.li.id)}
    else search.removeAttribute("aria-activedescendant");
  }
  function setOpen(show){
    panel.hidden=!show; toggle.setAttribute("aria-expanded",show);
    if(show){search.value="";render();search.focus()}
  }
  function pick(row){picked=row;toggle.textContent=row[0]+" - "+row[1];setOpen(false);toggle.focus();onChange&&onChange(row)}
  toggle.onclick=()=>setOpen(panel.hidden);
  search.oninput=render; off.onchange=()=>{if(!panel.hidden)render()};
  search.onkeydown=e=>{
    if(e.key==="ArrowDown"){e.preventDefault();highlight(Math.min(active+1,options.length-1))}
    else if(e.key==="ArrowUp"){e.preventDefault();highlight(Math.max(active-1,0))}
    else if(e.key==="Enter"){e.preventDefault();if(options[active])pick(options[active].row)}
    else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();setOpen(false);toggle.focus()}
    else if(e.key==="Tab")setOpen(false);
  };
  document.addEventListener("click",e=>{if(!root.contains(e.target))setOpen(false)});
  return {
    get:()=>picked,
    reset(){picked=null;toggle.textContent=PLACEHOLDER;setOpen(false);onChange&&onChange(null)}
  };
};
})();