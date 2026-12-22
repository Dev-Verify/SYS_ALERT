// ===== Shared by every page: Firebase config, helpers, login guard =====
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

function setHeader(active){
  const adm = me.role === "admin";
  $("who").innerHTML =
    (adm ? `<nav><a href="admin.html" class="${active==="admin"?"on":""}">Requests</a><a href="reports.html" class="${active==="reports"?"on":""}">Reports</a></nav>` : "") +
    `<span>${esc(me.email)} (${me.role})</span><button class="btn alt out" id="out">Sign out</button>`;
  $("out").onclick = () => auth.signOut();
}

// page: "home" (login + requester form), "admin", or "reports"
// onReady(me) runs once the person is signed in with the right role; onReady(null) = show login (home only)
function start(page, onReady){
  auth.onAuthStateChanged(async u => {
    unsubs.forEach(f => f()); unsubs = [];
    if(!u){
      me = null;
      if(page === "home"){ $("who").innerHTML = ""; onReady(null); } else location.href = "index.html";
      return;
    }
    const snap = await db.doc("users/"+u.uid).get();
    me = {uid:u.uid, email:u.email, role:(snap.data()||{}).role || "user"};
    if(page !== "home" && me.role !== "admin"){ location.href = "index.html"; return; }
    if(page === "home" && me.role === "admin"){ location.href = "admin.html"; return; }
    setHeader(page); onReady(me);
  });
}