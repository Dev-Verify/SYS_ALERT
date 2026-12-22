// ===== Shared by every page: Firebase config, helpers, tab menu, login guard =====
firebase.initializeApp({
  apiKey: "AIzaSyCwwZS5xl5aRrliUZqjPhDsGzqBwbmAYg4",
  authDomain: "purchase-request-5af74.firebaseapp.com",
  projectId: "purchase-request-5af74",
  appId: "1:512122833588:web:c468fdd45ec9c086d8a5e1"
});
const auth = firebase.auth(), db = firebase.firestore();
const $ = id => document.getElementById(id);
const fmt = n => Number(n||0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});
const esc = s => String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let me = null, unsubs = [];

const TABS = {
  guest: [["index.html","Sign in","login"]],
  user:  [["request.html","New Request","request"],["my-requests.html","My Requests","mine"]],
  admin: [["admin.html","Requests","admin"],["reports.html","Reports","reports"]]
};
const HOME = {user:"request.html", admin:"admin.html"};

function showTabs(role, page){
  document.querySelectorAll(".tabs").forEach(n => n.remove());
  const nav = document.createElement("nav");
  nav.className = "tabs"; nav.setAttribute("aria-label","Main menu");
  nav.innerHTML = TABS[role].map(([href,label,key]) =>
    `<a href="${href}" ${key===page?'class="on" aria-current="page"':""}>${label}</a>`).join("");
  document.querySelector("header").after(nav);
}

function start(page, onReady){
  auth.onAuthStateChanged(async u => {
    unsubs.forEach(f => f()); unsubs = [];
    if(!u){
      me = null; $("who").innerHTML = ""; showTabs("guest", page);
      if(page === "login") onReady(null); else location.href = "index.html";
      return;
    }
    if(window.signupWait) await window.signupWait;
    const snap = await db.doc("users/"+u.uid).get();
    me = {uid:u.uid, email:u.email, role:(snap.data()||{}).role || "user"};
    const allowed = TABS[me.role].some(t => t[2] === page);
    if(!allowed){ location.href = HOME[me.role]; return; }
    showTabs(me.role, page);
    $("who").innerHTML = `<span>${esc(me.email)} (${me.role})</span><button class="btn alt out" id="out">Sign out</button>`;
    $("out").onclick = () => auth.signOut();
    onReady(me);
  });
}