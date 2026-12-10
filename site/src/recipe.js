// Recipe pages: add the recipe to the Daddolo shopping list (shared with the app through this browser) and share the page.
(() => {
  const add = document.getElementById("addList"), view = document.getElementById("viewList"), share = document.getElementById("shareIt"), msg = document.getElementById("msg");
  const say = t => { if (msg) msg.textContent = t; };
  const read = () => { try { return JSON.parse(localStorage.getItem("dado-prefs") || "{}") || {}; } catch { return {}; } };
  const entry = p => p.list && Array.isArray(p.list.recipes) ? p.list.recipes.find(x => x && x.id === add.dataset.id) : null;
  const cur = () => typeof serves === "number" ? serves : Number(add.dataset.serves) || 2;
  // ingredients ticked on the page count as "I have this already" and stay off the shopping list (saved as the recipe's "have")
  const boxes = [...document.querySelectorAll(".ing input[type=checkbox]")];
  const ticks = () => boxes.map((b, n) => b.checked ? n : -1).filter(n => n >= 0);
  const sameTicks = e => (Array.isArray(e.have) ? e.have.slice().sort((a, b) => a - b) : []).join() === ticks().join();
  const paint = () => { const e = entry(read()), same = e && Number(e.serves) === cur() && sameTicks(e);
    add.textContent = same ? "✓ In your shopping list" : e ? (Number(e.serves) !== cur() ? `Update list to ${cur()} serving${cur() === 1 ? "" : "s"}` : "Update shopping list") : "Add to shopping list";
    add.classList.toggle("done", !!same); view.hidden = !e; };
  // "Cooking for": rescale the amounts at the start of each ingredient line
  const UNI = {"½":.5,"⅓":1/3,"⅔":2/3,"¼":.25,"¾":.75,"⅛":.125};
  const parseQty = line => {
    const m = line.match(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)?\s*([½⅓⅔¼¾⅛])?(?=\s|$|[a-zA-Z])/);
    if (!m || (!m[1] && !m[2])) return null;
    let v = 0;
    if (m[1]){ const t = m[1].trim();
      if (/\s/.test(t)){ const [w, f] = t.split(/\s+/); const [a, b] = f.split("/"); v = +w + a / b; }
      else if (t.includes("/")){ const [a, b] = t.split("/"); v = a / b; }
      else v = parseFloat(t.replace(",", ".")); }
    if (m[2]) v += UNI[m[2]];
    return {value: v, rest: line.slice(m[0].length).replace(/^\s+/, "")};
  };
  const fmtQty = v => {
    const whole = Math.floor(v), frac = v - whole;
    const fr = [[0, ""], [.25, "¼"], [1/3, "⅓"], [.5, "½"], [2/3, "⅔"], [.75, "¾"], [1, ""]];
    if (v >= 20) return String(Math.round(v));
    let best = fr[0], d = 9; for (const f of fr){ const dd = Math.abs(frac - f[0]); if (dd < d){ d = dd; best = f; } }
    if (d < .04){ const w = whole + (best[0] === 1 ? 1 : 0); return (w ? w : "") + best[1] || "0"; }
    return (Math.round(v * 10) / 10).toString();
  };
  const scale = document.querySelector(".scale"), out = document.getElementById("servesOut");
  const base = scale ? Number(scale.dataset.base) || 1 : 1;
  let serves = base;
  const lines = [...document.querySelectorAll(".ing [data-line]")];
  const draw = () => {
    out.textContent = serves;
    for (const el of lines){
      const p = parseQty(el.dataset.line); el.textContent = "";
      if (!p){ el.textContent = el.dataset.line; continue; }
      const q = document.createElement("span"); q.className = "qty"; q.textContent = fmtQty(p.value * serves / base);
      el.append(q, p.rest ? " " + p.rest : "");
    }
    for (const el of document.querySelectorAll(".method .mq")) el.textContent = fmtQty(Number(el.dataset.q) * serves / base) + (el.dataset.u ? " " + el.dataset.u : "");
    if (add) paint();
  };
  if (scale){
    document.getElementById("minus").addEventListener("click", () => { if (serves > 1){ serves--; draw(); } });
    document.getElementById("plus").addEventListener("click", () => { if (serves < 99){ serves++; draw(); } });
    draw();
  }
  if (add){
    const had = entry(read()); if (had && Array.isArray(had.have)) had.have.forEach(n => { if (boxes[n]) boxes[n].checked = true; });
    boxes.forEach(b => b.addEventListener("change", paint));
    paint();
    add.addEventListener("click", () => {
      const p = read();
      p.list = p.list && typeof p.list === "object" ? p.list : {};
      for (const k of ["recipes", "extras", "checked", "hidden"]) if (!Array.isArray(p.list[k])) p.list[k] = [];
      if (!p.list.qty || typeof p.list.qty !== "object") p.list.qty = {};
      if (!p.list.sort) p.list.sort = "aisle";
      const e = entry(p);
      const it = e || { id: add.dataset.id, serves: cur() }; if (!e) p.list.recipes.push(it);
      it.serves = cur(); const h = ticks(); if (h.length) it.have = h; else delete it.have;
      // "Picked for you" on the homepage learns from what goes on the list
      try { const t = JSON.parse(localStorage.getItem("dado-taste") || "null") || { since: Date.now(), shopped: [] };
        t.shopped = [it.id, ...(Array.isArray(t.shopped) ? t.shopped : []).filter(x => x !== it.id)].slice(0, 200); if (typeof t.since !== "number") t.since = Date.now();
        localStorage.setItem("dado-taste", JSON.stringify(t)); } catch {}
      try { localStorage.setItem("dado-prefs", JSON.stringify(p)); say(h.length ? "Added. The ticked ingredients stay off the list, since you have them." : "Added. Your list merges it with your other recipes."); }
      catch { say("Couldn't save to your list in this browser."); }
      paint();
    });
  }
  // favourite heart: shares the homepage's list (dado-prefs.favs). Removals are also noted in favsRemoved,
  // so the homepage doesn't bring them back when it syncs a signed-in account.
  const fav = document.getElementById("favBtn");
  if (fav){
    const id = fav.dataset.id;
    const isFav = () => { const p = read(); return Array.isArray(p.favs) && p.favs.includes(id); };
    const paintFav = () => { const on = isFav(); fav.setAttribute("aria-pressed", on); fav.setAttribute("aria-label", (on ? "Remove from" : "Save to") + " favourites"); };
    paintFav();
    fav.addEventListener("click", () => {
      const p = read();
      const favs = new Set(Array.isArray(p.favs) ? p.favs : []), removed = new Set(Array.isArray(p.favsRemoved) ? p.favsRemoved : []);
      if (favs.has(id)){ favs.delete(id); removed.add(id); say("Removed from your favourites."); }
      else { favs.add(id); removed.delete(id); say("Saved to your favourites. Find them in the menu (☰) on the homepage."); fav.classList.remove("pop"); void fav.offsetWidth; fav.classList.add("pop"); }
      p.favs = [...favs]; p.favsRemoved = [...removed];
      try { localStorage.setItem("dado-prefs", JSON.stringify(p)); } catch { say("Couldn't save favourites in this browser."); }
      paintFav();
      document.dispatchEvent(new CustomEvent("dado:favs"));   // the menu updates, and syncs the account when signed in
    });
    addEventListener("pageshow", paintFav);
    document.addEventListener("dado:prefs", paintFav);   // after signing in, the account's favourites arrive   // coming back with the browser's Back button
  }
  if (share){
    share.addEventListener("click", async () => {
      const url = share.dataset.url, title = share.dataset.title;
      try { if (navigator.share){ await navigator.share({ title, url }); return; } } catch (e){ if (e && e.name === "AbortError") return; }
      try { await navigator.clipboard.writeText(url); say("Link copied. Paste it anywhere to share."); }
      catch { say("Copy this link: " + url); }
    });
  }
})();
