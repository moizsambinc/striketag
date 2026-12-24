{
  const C = window.ST_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav */
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* reveal */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll(".rv").forEach((el) => io.observe(el));

  /* hero phone: tilt to pointer, flatten on scroll */
  const phone = $("phone"), stage = $("stage");
  let mx = 0, my = 0;
  const tilt = () => {
    const p = Math.min(1, scrollY / (innerHeight * .8));
    const ry = -18 + p * 18 + mx * 8, rx = 8 - p * 8 - my * 6, rz = 2 - p * 2;
    phone.style.transform = `rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${1 + p * .06})`;
  };
  if (!calm) {
    stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; tilt(); });
    stage.addEventListener("pointerleave", () => { mx = my = 0; tilt(); });
    addEventListener("scroll", tilt, { passive: true });
  }

  /* statement words light up as you scroll */
  const say = $("say");
  const keys = (say.dataset.k || "").split(",");
  say.innerHTML = say.textContent.trim().split(/\s+/).map((w) => `<span class="w${keys.includes(w) ? " k" : ""}">${esc(w)}</span>`).join(" ");
  const words = [...say.querySelectorAll(".w")];
  const lite = () => {
    const r = say.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
  };
  if (calm) words.forEach((w) => w.classList.add("on")); else { addEventListener("scroll", lite, { passive: true }); lite(); }

  /* qr pattern */
  const q = []; let s = 7;
  for (let i = 0; i < 49; i++) { const x = i % 7, y = (i / 7) | 0; const finder = (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4); s = (s * 9301 + 49297) % 233280; q.push(finder || s / 233280 > .5 ? "<i></i>" : '<i class="o"></i>'); }
  $("qr").innerHTML = q.join("");

  /* guns */
  const guns = [["Viper", "Pistol"], ["Hornet", "SMG"], ["Condor", "Rifle"], ["Bison", "Shotgun"], ["Longbow", "Sniper"], ["Mammoth", "Rocket launcher"]];
  $("guns").innerHTML = guns.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join("");

  /* opt in link */
  const optin = $("optin");
  if (C.playTestLink) { optin.href = C.playTestLink; optin.target = "_blank"; optin.rel = "noopener"; }

  /* contact */
  const rows = [];
  if (C.instagramGame) rows.push([`https://instagram.com/${C.instagramGame}`, "Instagram, the game", "@" + C.instagramGame]);
  if (C.instagramCompany) rows.push([`https://instagram.com/${C.instagramCompany}`, "Instagram, SAMB Inc.", "@" + C.instagramCompany]);
  if (C.instagramFounder) rows.push([`https://instagram.com/${C.instagramFounder}`, "Instagram, the founder", "@" + C.instagramFounder]);
  if (C.linkedin) rows.push([C.linkedin, "LinkedIn", "SAMB Inc."]);
  if (C.contactEmail) rows.push([`mailto:${C.contactEmail}`, "Email", C.contactEmail]);
  $("contact").innerHTML = rows.map(([h, a, b]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(a)}<span>${esc(b)} ↗</span></a>`).join("");

  /* gallery */
  const gal = $("gal");
  const step = (d) => {
    const items = [...gal.children], mid = gal.scrollLeft + gal.clientWidth / 2;
    let i = items.findIndex((it) => it.offsetLeft + it.offsetWidth / 2 >= mid - 5);
    i = Math.max(0, Math.min(items.length - 1, (i < 0 ? 0 : i) + d));
    items[i].scrollIntoView({ behavior: calm ? "auto" : "smooth", inline: "center", block: "nearest" });
  };
  $("prev").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  gal.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } if (e.key === "ArrowRight") { e.preventDefault(); step(1); } });

  /* forms, free through FormSubmit.co */
  const ig = C.instagramGame || C.instagramCompany;
  const dm = `DM <a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">@${esc(ig)}</a>`;
  const send = async (form, out, subject, check, okText) => {
    out.className = "msg"; out.textContent = "";
    const problem = check();
    if (problem) { out.className = "msg err"; out.textContent = problem; return; }
    if (form.querySelector(".hp").value) return;
    if (!C.formInbox) { out.className = "msg err"; out.innerHTML = `Forms open very soon. For now ${dm} on Instagram.`; return; }
    const data = Object.fromEntries(new FormData(form));
    delete data._honey;
    Object.assign(data, { _subject: subject, _template: "table", _captcha: "false" });
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; out.textContent = "Sending...";
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(C.formInbox)}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === "false") throw new Error(j.message || "failed");
      form.reset(); out.className = "msg ok"; out.textContent = okText;
    } catch (e) {
      out.className = "msg err"; out.innerHTML = `That didn't send. Try again, or ${dm}.`;
    } finally { btn.disabled = false; }
  };
  const mail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  $("testerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    send(e.target, $("t_msg"), "New StrikeTag AR tester", () => {
      if (!$("t_name").value.trim()) return "Add your name.";
      if (!mail($("t_email").value.trim())) return "Add the Google account email from your Play Store.";
      if (!$("t_phone").value.trim()) return "Add your phone model.";
      if (!$("t_ok").checked) return "Tick the box so we can add you to the test.";
    }, "You're on the list. Watch your email for the next step.");
  });
  $("feedbackForm").addEventListener("submit", (e) => {
    e.preventDefault();
    send(e.target, $("f_out"), "StrikeTag AR feedback", () => {
      if ($("f_msg").value.trim().length < 5) return "Tell us a bit more first.";
      const em = $("f_email").value.trim();
      if (em && !mail(em)) return "That email doesn't look right.";
    }, "Got it, thank you. GG.");
  });
}
