// The ☰ menu on the website's own pages (recipe pages, all recipes, privacy, terms): same sections as the homepage
// menu (account, favourites, recent searches, contact) and the same saved data (localStorage "dado-prefs", and the
// signed-in account in Firebase). Sign-in code only loads for people who are signed in, or when the menu is opened.
(() => {
  const top = document.querySelector(".top");
  if (!top) return;
  const KEY = "dado-prefs", SIGNED = "dado-signed-in";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; } };
  const write = p => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const ICON_USER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>`;
  const ICON_G = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.6H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.2 9.1 5.4 12 5.4z"/></svg>`;

  /* ---------- the button and the panel ---------- */
  const btn = document.createElement("button");
  btn.className = "menu-btn"; btn.type = "button"; btn.setAttribute("aria-label", "Menu"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "menuPanel");
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>`;
  const panel = document.createElement("div");
  panel.className = "menu-panel"; panel.id = "menuPanel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Menu"); panel.hidden = true;
  top.append(btn, panel);

  let recipes = null;
  const loadRecipes = async () => {
    if (recipes) return recipes;
    try { recipes = await (await fetch(top.dataset.list || "/js/recipe-list.json")).json(); } catch { recipes = []; }
    return recipes;
  };

  /* ---------- Firebase sign-in (same project and data as the homepage) ---------- */
  const FB = {ready: false, user: null, err: "", busy: false, sent: ""};
  const CDN = "https://www.gstatic.com/firebasejs/10.14.1/";
  let fbAuth = null, fbStore = null, api = null, starting = null;
  const docRef = () => api.doc(fbStore, "users", fbAuth.currentUser.uid);
  const pushFavs = () => { if (fbAuth && fbAuth.currentUser) api.setDoc(docRef(), {favs: read().favs || [], updatedAt: api.serverTimestamp()}, {merge: true}).catch(() => {}); };

  async function startFirebase(){
    if (!window.DADO_FIREBASE) return;
    if (starting) return starting;
    starting = (async () => {
      try {
        const [appM, authM, fsM] = await Promise.all([import(CDN + "firebase-app.js"), import(CDN + "firebase-auth.js"), import(CDN + "firebase-firestore.js")]);
        api = {...authM, ...fsM};
        const cfg = {...window.DADO_FIREBASE};
        try { const r = await fetch("/__/auth/iframe.js", {method: "HEAD", cache: "no-store"}); if (r.ok && /javascript/.test(r.headers.get("content-type") || "")) cfg.authDomain = location.host; } catch {}
        const app = appM.initializeApp(cfg);
        fbAuth = authM.getAuth(app); fbStore = fsM.getFirestore(app);
        fbAuth.languageCode = navigator.language || "en";
        FB.ready = true; render();
        if (authM.isSignInWithEmailLink(fbAuth, location.href)){
          let email = ""; try { email = localStorage.getItem("dado-signin-email") || ""; } catch {}
          if (!email) email = prompt("To finish signing in, please confirm your email address") || "";
          if (email){
            try { await authM.signInWithEmailLink(fbAuth, email, location.href); try { localStorage.removeItem("dado-signin-email"); } catch {} }
            catch { FB.err = "That sign-in link has expired or was already used. Please ask for a new one."; }
          }
          history.replaceState(null, "", location.pathname + location.hash);
        }
        authM.getRedirectResult(fbAuth).catch(() => {});
        authM.onAuthStateChanged(fbAuth, async u => {
          FB.user = u; FB.busy = false;
          try { u ? localStorage.setItem(SIGNED, "1") : localStorage.removeItem(SIGNED); } catch {}
          if (u){
            // combine this browser's saved items with the account's, keeping hearts removed on these pages removed
            try {
              const snap = await fsM.getDoc(docRef()), remote = snap.exists() ? snap.data() : {}, local = read();
              const removed = new Set(local.favsRemoved || []);
              const favs = [...new Set([...(remote.favs || []), ...(local.favs || [])])].filter(x => !removed.has(x));
              const searches = [...new Set([...(remote.searches || []), ...(local.searches || [])])].slice(0, 8);
              const merged = {...remote, ...local, favs, searches, list: remote.list && (remote.list.recipes || []).length ? remote.list : local.list, kitchen: [...new Set([...(remote.kitchen || []), ...(local.kitchen || [])])].slice(0, 40)};
              delete merged.updatedAt; delete merged.favsRemoved;
              write(merged);
              await fsM.setDoc(docRef(), {favs, searches, ...(merged.list ? {list: merged.list} : {}), kitchen: merged.kitchen, updatedAt: fsM.serverTimestamp()}, {merge: true});
              document.dispatchEvent(new CustomEvent("dado:prefs"));
            } catch {}
          }
          render();
        });
      } catch { FB.err = "unavailable"; render(); }
    })();
    return starting;
  }

  /* ---------- drawing the menu ---------- */
  function accountHTML(){
    if (!window.DADO_FIREBASE) return `<div class="m-acct"><span class="m-avatar">${ICON_USER}</span><div><b>Your kitchen</b><small>Favourites and your shopping list are saved in this browser.</small></div></div>`;
    if (!FB.ready) return `<div class="m-acct"><span class="m-avatar">${ICON_USER}</span><div><b>Your kitchen</b><small>${FB.err ? "Sign-in isn't available right now. Your favourites are saved in this browser." : "Loading sign-in…"}</small></div></div>`;
    const u = FB.user;
    if (u) return `<div class="m-acct">${u.photoURL ? `<img src="${esc(u.photoURL)}" alt="Your profile photo" width="40" height="40" referrerpolicy="no-referrer">` : `<span class="m-avatar">${ICON_USER}</span>`}<div><b>${esc(u.displayName || "Signed in")}</b><small>${esc(u.email || "")}<br>Your favourites, shopping list and ingredients follow you to every device.</small></div></div>
      <div class="fb-row"><button class="btn" type="button" data-fb="signout">Sign out</button><button class="linkish fb-del" type="button" data-fb="delete">Delete my account</button></div>`;
    return `<div class="m-acct"><span class="m-avatar">${ICON_USER}</span><div><b>Sign in to Daddolo</b><small>Keep your favourites, shopping list and ingredients on every device. Free, no password needed.</small></div></div>
      <button class="btn fb-google" type="button" data-fb="google">${ICON_G}Continue with Google</button>
      <form class="fb-email" data-fbform><input type="email" required placeholder="Your email address" aria-label="Your email address" autocomplete="email" inputmode="email"><button class="btn primary" type="submit">Email me a link</button></form>
      ${FB.sent ? `<p class="fb-msg">Check your inbox: we sent a sign-in link to <b>${esc(FB.sent)}</b>. Open it on this device.</p>` : ""}
      ${FB.busy ? `<p class="fb-msg">One moment…</p>` : ""}
      ${FB.err && FB.err !== "unavailable" ? `<p class="fb-msg">${esc(FB.err)}</p>` : ""}
      <p class="fb-small">By signing in you agree to our <a href="/privacy/">privacy policy</a> and <a href="/terms/">terms</a>.</p>`;
  }
  async function render(){
    if (panel.hidden) return;
    const p = read(), all = await loadRecipes();
    const favs = (p.favs || []).map(id => all.find(r => r.i === id)).filter(Boolean), searches = (p.searches || []).slice(0, 8);
    panel.innerHTML = `
      <section class="m-sec"><h2 class="m-h">Account</h2>${accountHTML()}</section>
      <section class="m-sec"><div class="m-row"><h2 class="m-h">Favourites</h2><span class="m-count">${favs.length}</span></div>
        ${favs.length ? `<ul class="m-list">${favs.slice(0, 6).map(r => `<li><a href="${esc(r.u)}"><img src="/img/1x1/${esc(r.i)}.webp" alt="" width="40" height="40" loading="lazy"><span>${esc(r.t)}</span></a></li>`).join("")}</ul><a class="m-more" href="/#saved">${favs.length > 6 ? `See all ${favs.length} favourites` : "Open favourites"}</a>` : `<p class="m-empty">Tap the heart on any recipe to save it here.</p>`}
      </section>
      <section class="m-sec"><div class="m-row"><h2 class="m-h">Recent searches</h2>${searches.length ? `<button class="linkish" type="button" data-clear>Clear</button>` : ""}</div>
        ${searches.length ? `<div class="m-chips">${searches.map(s => `<a class="chip" href="/?q=${encodeURIComponent(s)}">${esc(s)}</a>`).join("")}</div>` : `<p class="m-empty">Your searches will show up here.</p>`}
      </section>
      <section class="m-sec"><a class="btn m-contact" href="/contact/">✉&nbsp; Contact us</a><a class="m-more m-about" href="/about/">About Daddolo</a></section>`;
  }
  function setMenu(open){
    panel.hidden = !open; btn.setAttribute("aria-expanded", open);
    if (open){ render().then(() => { const f = panel.querySelector("a,button"); if (f) f.focus({preventScroll: true}); }); startFirebase(); }
  }
  btn.addEventListener("click", () => setMenu(panel.hidden));
  document.addEventListener("click", e => { if (!panel.hidden && !e.composedPath().includes(panel) && !e.composedPath().includes(btn)) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden){ setMenu(false); btn.focus(); } });

  panel.addEventListener("click", async e => {
    if (e.target.closest("[data-clear]")){ const p = read(); p.searches = []; write(p); if (fbAuth && fbAuth.currentUser) api.setDoc(docRef(), {searches: []}, {merge: true}).catch(() => {}); render(); return; }
    const b = e.target.closest("[data-fb]"); if (!b || !fbAuth) return;
    const act = b.dataset.fb;
    if (act === "google"){
      const prov = new api.GoogleAuthProvider(); prov.setCustomParameters({prompt: "select_account"});
      try { await api.signInWithPopup(fbAuth, prov); }
      catch (err){ const c = err && err.code || "";
        if (c === "auth/popup-blocked" || c === "auth/operation-not-supported-in-this-environment"){ try { await api.signInWithRedirect(fbAuth, prov); } catch { FB.err = "Google sign-in didn't open. Please try again."; render(); } }
        else if (c !== "auth/popup-closed-by-user" && c !== "auth/cancelled-popup-request"){ FB.err = "Google sign-in didn't work. Please try again."; render(); } }
    } else if (act === "signout"){
      await api.signOut(fbAuth).catch(() => {});
    } else if (act === "delete"){
      if (!confirm("Delete your Daddolo account and everything saved in it? This can't be undone.")) return;
      try { await api.deleteDoc(docRef()); await api.deleteDoc(api.doc(fbStore, "profiles", fbAuth.currentUser.uid)).catch(() => {}); await api.deleteUser(fbAuth.currentUser); }
      catch (err){ FB.err = err && err.code === "auth/requires-recent-login" ? "For your security, please sign out, sign in again, then delete your account." : "Couldn't delete your account right now. Please try again."; render(); }
    }
  });
  panel.addEventListener("submit", async e => {
    const f = e.target.closest("[data-fbform]"); if (!f || !fbAuth) return;
    e.preventDefault();
    const email = f.querySelector("input").value.trim(); if (!email) return;
    FB.busy = true; FB.err = ""; render();
    try {
      await api.sendSignInLinkToEmail(fbAuth, email, {url: location.origin + location.pathname, handleCodeInApp: true});
      try { localStorage.setItem("dado-signin-email", email); } catch {}
      FB.busy = false; FB.sent = email;
    } catch (err){ FB.busy = false; FB.err = err && err.code === "auth/invalid-email" ? "That email address doesn't look right." : "Couldn't send the link right now. Please try again."; }
    render();
  });

  // the heart on recipe pages changed the favourites: update the menu and, when signed in, the account
  document.addEventListener("dado:favs", () => { pushFavs(); render(); });

  /* ---------- search bar: matches appear as you type; Enter opens the full results on the homepage ---------- */
  const form = top.querySelector(".search"), input = form && form.querySelector("input"), sugg = form && form.querySelector(".sugg");
  if (form && input && sugg){
    const remember = q => {
      q = (q || "").trim(); if (q.length < 2) return;
      const p = read(); p.searches = [q, ...(p.searches || []).filter(s => s.toLowerCase() !== q.toLowerCase())].slice(0, 8); write(p);
      if (fbAuth && fbAuth.currentUser) api.setDoc(docRef(), {searches: p.searches}, {merge: true}).catch(() => {});
    };
    let active = -1;
    const items = () => [...sugg.querySelectorAll("a")];
    const close = () => { sugg.hidden = true; active = -1; input.setAttribute("aria-expanded", "false"); };
    const show = async () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2){ close(); return; }
      const all = await loadRecipes();
      const hits = all.filter(r => (r.t + " " + (r.s || "")).toLowerCase().includes(q));
      // dishes whose name matches come first
      hits.sort((a, b) => (b.t.toLowerCase().includes(q) ? 1 : 0) - (a.t.toLowerCase().includes(q) ? 1 : 0));
      const more = `<a class="sugg-all" href="/?q=${encodeURIComponent(input.value.trim())}">${hits.length ? `See all ${hits.length} result${hits.length === 1 ? "" : "s"} for “${esc(input.value.trim())}”` : `No dishes match “${esc(input.value.trim())}”. Search on the homepage`}</a>`;
      sugg.innerHTML = hits.slice(0, 6).map(r => `<a href="${esc(r.u)}" role="option"><img src="/img/1x1/${esc(r.i)}.webp" alt="" width="36" height="36" loading="lazy"><span>${esc(r.t)}</span></a>`).join("") + more;
      sugg.hidden = false; active = -1; input.setAttribute("aria-expanded", "true");
    };
    // a search box with a suggestion list is a combobox for screen readers
    input.setAttribute("role", "combobox"); input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", "sugg"); input.setAttribute("aria-expanded", "false");
    input.addEventListener("input", show);
    input.addEventListener("focus", () => { if (input.value.trim().length >= 2) show(); });
    input.addEventListener("keydown", e => {
      const list = items(); if (sugg.hidden || !list.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp"){
        e.preventDefault(); active = (active + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
        list.forEach((a, i) => a.classList.toggle("on", i === active));
      } else if (e.key === "Enter" && active >= 0){ e.preventDefault(); remember(input.value); location.href = list[active].href; }
      else if (e.key === "Escape") close();
    });
    sugg.addEventListener("click", e => { if (e.target.closest("a")) remember(input.value); });
    form.addEventListener("submit", e => { const q = input.value.trim(); if (!q){ e.preventDefault(); return; } remember(q); });
    document.addEventListener("click", e => { if (!form.contains(e.target)) close(); });
  }

  /* ---------- a lime ↑ button appears after one screen of scrolling and brings you back to the top ---------- */
  {
    const up = document.createElement("button");
    up.className = "to-top"; up.type = "button"; up.setAttribute("aria-label", "Back to top");
    up.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>`;
    const smooth = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
    up.addEventListener("click", () => window.scrollTo({top: 0, behavior: smooth() ? "smooth" : "auto"}));
    document.body.appendChild(up);
    let ticking = false;
    const update = () => { ticking = false; up.classList.toggle("on", scrollY > innerHeight); };
    addEventListener("scroll", () => { if (!ticking){ ticking = true; requestAnimationFrame(update); } }, {passive: true});
    update();
  }

  // keep signed-in people signed in, and finish an emailed sign-in link, without loading anything for everyone else
  let signedIn = false; try { signedIn = localStorage.getItem(SIGNED) === "1"; } catch {}
  if (signedIn || /[?&](oobCode|apiKey)=/.test(location.search)) startFirebase();
})();

// hearts and share buttons on the recipe cards (related recipes, all recipes): same favourites as the homepage
(() => {
  const favBtns = [...document.querySelectorAll(".cfav[data-fav]")], shares = [...document.querySelectorAll(".cshare[data-url]")];
  if (!favBtns.length && !shares.length) return;
  let tt = 0;
  const say = t => { let el = document.getElementById("cardToast"); if (!el){ el = document.createElement("div"); el.id = "cardToast"; el.className = "card-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2600); };
  const read = () => { try { return JSON.parse(localStorage.getItem("dado-prefs") || "{}") || {}; } catch { return {}; } };
  const paint = () => { const p = read(), f = new Set(Array.isArray(p.favs) ? p.favs : []); favBtns.forEach(b => { const on = f.has(b.dataset.fav); b.setAttribute("aria-pressed", on); }); };
  paint();
  favBtns.forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.fav, p = read();
    const favs = new Set(Array.isArray(p.favs) ? p.favs : []), removed = new Set(Array.isArray(p.favsRemoved) ? p.favsRemoved : []);
    if (favs.has(id)){ favs.delete(id); removed.add(id); say("Removed from your favourites."); }
    else { favs.add(id); removed.delete(id); say("Saved to your favourites. Find them in the menu (☰)."); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
    p.favs = [...favs]; p.favsRemoved = [...removed];
    try { localStorage.setItem("dado-prefs", JSON.stringify(p)); } catch { say("Couldn't save favourites in this browser."); }
    paint();
    document.dispatchEvent(new CustomEvent("dado:favs"));   // the menu updates, and syncs the account when signed in
  }));
  addEventListener("pageshow", paint);
  document.addEventListener("dado:prefs", paint);
  shares.forEach(b => b.addEventListener("click", async () => {
    const url = b.dataset.url, title = b.dataset.title;
    try { if (navigator.share){ await navigator.share({ title, url }); return; } } catch (e){ if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); say("Link copied. Paste it anywhere to share."); }
    catch { say("Copy this link: " + url); }
  }));
})();
