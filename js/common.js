// ===== Shared by every page: Firebase config, helpers, tab menu, login guard =====
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCwwZS5xl5aRrliUZqjPhDsGzqBwbmAYg4",
  authDomain: "purchase-request-5af74.firebaseapp.com",
  projectId: "purchase-request-5af74",
  appId: "1:512122833588:web:c468fdd45ec9c086d8a5e1"
};
firebase.initializeApp(FIREBASE_CONFIG);
const auth = firebase.auth(), db = firebase.firestore();
const $ = id => document.getElementById(id);
const fmt = n => Number(n||0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});
const esc = s => String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Usernames are stored in Firebase as <username>.<random>@sysalert.example.com (never emailed).
const USER_DOMAIN = "@sysalert.example.com";
const toEmail = u => { u = String(u||"").trim().toLowerCase(); return u.includes("@") ? u : u + USER_DOMAIN; };
const uname = e => String(e||"").replace(USER_DOMAIN, "");
let me = null, unsubs = [];

const TABS = {
  guest: [["index.html","Sign in","login"]],
  user:  [["request.html","New Request","request"],["my-requests.html","My Requests","mine"],["account.html","Account","account"]],
  admin: [["admin.html","Requests","admin"],["recovery.html","Recovery","recovery"],["lists.html","Lists","lists"],["reports.html","Reports","reports"],["account.html","Account","account"]]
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

// page: "login" | "request" | "mine" | "account" | "admin" | "recovery" | "reports"
function start(page, onReady){
  auth.onAuthStateChanged(async u => {
    unsubs.forEach(f => f()); unsubs = [];
    if(!u){
      me = null; $("who").innerHTML = ""; showTabs("guest", page);
      if(page === "login") onReady(null); else location.href = "index.html";
      return;
    }
    if(window.signupWait) await window.signupWait;
    const d = (await db.doc("users/"+u.uid).get()).data() || {};
    me = {uid:u.uid, email:u.email, username:d.username, role:d.role || "user", mustChange:!!d.mustChange};
    if(me.mustChange && page !== "account"){ location.href = "account.html"; return; }  // temporary password: change it first
    if(!TABS[me.role].some(t => t[2] === page)){ location.href = HOME[me.role]; return; }
    showTabs(me.role, page);
    $("who").innerHTML = `<span>${esc(me.username || uname(me.email))} (${me.role})</span><button class="btn alt out" id="out">Sign out</button>`;
    $("out").onclick = () => auth.signOut();
    onReady(me);
  });
}