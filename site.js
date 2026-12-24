{
  const C = window.ST_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* weapons */
  const arms = [
    ["Viper", "Pistol"], ["Hornet", "SMG"], ["Condor", "Rifle"],
    ["Bison", "Shotgun"], ["Longbow", "Sniper"], ["Mammoth", "Rocket launcher"]
  ];
  $("arms").innerHTML = arms.map(([n, t]) => `<div class="arm"><b>${n}</b><span>${t}</span></div>`).join("");

  /* opt in link */
  const optin = $("optin");
  if (C.playTestLink) { optin.href = C.playTestLink; optin.target = "_blank"; optin.rel = "noopener"; }

  /* contact rows */
  const rows = [];
  if (C.instagramGame) rows.push([`https://instagram.com/${C.instagramGame}`, "Instagram, the game", "@" + C.instagramGame]);
  if (C.instagramCompany) rows.push([`https://instagram.com/${C.instagramCompany}`, "Instagram, SAMB Inc.", "@" + C.instagramCompany]);
  if (C.instagramFounder) rows.push([`https://instagram.com/${C.instagramFounder}`, "Instagram, founder", "@" + C.instagramFounder]);
  if (C.linkedin) rows.push([C.linkedin, "LinkedIn", "SAMB Inc."]);
  if (C.contactEmail) rows.push([`mailto:${C.contactEmail}`, "Email", C.contactEmail]);
  $("contact").innerHTML = rows.map(([h, a, b]) =>
    `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(a)}<span>${esc(b)}</span></a>`).join("");

  /* gallery */
  const gal = $("gal");
  const step = (d) => {
    const items = [...gal.children];
    const w = items[0].getBoundingClientRect().width + 16;
    const i = Math.round(gal.scrollLeft / w) + d;
    const t = items[Math.max(0, Math.min(items.length - 1, i))];
    gal.scrollTo({ left: t.offsetLeft - gal.offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  $("prev").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  gal.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });

  /* forms, sent free through FormSubmit.co */
  const igLink = C.instagramGame || C.instagramCompany;
  const send = async (form, out, subject, check) => {
    out.className = "msg"; out.textContent = "";
    const problem = check();
    if (problem) { out.className = "msg err"; out.textContent = problem; return; }
    if (form.querySelector(".hp").value) return; /* bot */
    if (!C.formInbox) {
      out.className = "msg err";
      out.innerHTML = `Forms open very soon. For now DM <a href="https://instagram.com/${esc(igLink)}" target="_blank" rel="noopener">@${esc(igLink)}</a> on Instagram.`;
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    delete data._honey;
    data._subject = subject;
    data._template = "table";
    data._captcha = "false";
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; out.textContent = "Sending...";
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(C.formInbox)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === "false") throw new Error(j.message || "failed");
      form.reset();
      out.className = "msg ok";
      out.textContent = subject.includes("tester") ? "You're on the list. Watch your email for the next step." : "Got it, thank you. GG.";
    } catch (e) {
      out.className = "msg err";
      out.innerHTML = `That didn't send. Try again, or DM <a href="https://instagram.com/${esc(igLink)}" target="_blank" rel="noopener">@${esc(igLink)}</a>.`;
    } finally { btn.disabled = false; }
  };

  const mail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  $("testerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    send(e.target, $("t_msg"), "New StrikeTag AR tester", () => {
      if (!$("t_name").value.trim()) return "Add your name.";
      if (!mail($("t_email").value.trim())) return "Add the Google account email you use on the Play Store.";
      if (!$("t_phone").value.trim()) return "Add your phone model.";
      if (!$("t_ok").checked) return "Tick the box so we can add you to the test.";
    });
  });
  $("feedbackForm").addEventListener("submit", (e) => {
    e.preventDefault();
    send(e.target, $("f_msg_out"), "StrikeTag AR feedback", () => {
      if ($("f_msg").value.trim().length < 5) return "Tell us a bit more first.";
      const em = $("f_email").value.trim();
      if (em && !mail(em)) return "That email doesn't look right.";
    });
  });
}
